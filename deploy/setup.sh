#!/usr/bin/env bash
# Одноразове налаштування чистого сервера Ubuntu 24.04. Запускається від
# root на самому сервері:
#
#   ssh root@<адреса> 'bash -s' < deploy/setup.sh <адреса>
#
# Повторний запуск безпечний: кожен крок перевіряє, чи його вже зроблено.

set -euo pipefail

ADDRESS="${1:?Вкажіть IP-адресу сервера першим аргументом}"
export DEBIAN_FRONTEND=noninteractive

# Дроплет на 512 МБ памʼяті: файл підкачки рятує npm ci від нестачі памʼяті.
if [ ! -f /swapfile ]; then
    fallocate -l 1G /swapfile
    chmod 600 /swapfile
    mkswap /swapfile
    swapon /swapfile
    echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

# Оновлення безпеки ставляться автоматично (unattended-upgrades уже є в образі).
apt-get update -q
apt-get install -y -q ca-certificates curl nginx ufw rsync unattended-upgrades \
    python3-venv sqlite3

# Node.js 24 LTS з репозиторію NodeSource: у ньому є вбудований node:sqlite.
if ! command -v node > /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
    apt-get install -y -q nodejs
fi

# Брандмауер: ззовні відкриті лише SSH, HTTP і HTTPS. Порт 3000 сервера
# Node.js недоступний з мережі, до нього звертається тільки nginx.
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable

# Системний користувач для застосунку, без входу в систему.
id app > /dev/null 2>&1 ||
    useradd --system --create-home --home-dir /srv/course-project --shell /usr/sbin/nologin app
mkdir -p /srv/course-project/app /srv/course-project/data /var/www/certbot
chown -R app:app /srv/course-project
# Статичні файли читає nginx, а каталог бази — лише користувач app.
chmod 755 /srv/course-project
chmod 700 /srv/course-project/data

# Змінні середовища: заготовка, яку треба заповнити (див.
# deploy/production.env.example). Права 600 — файл читає лише root,
# systemd передає значення процесу сам.
if [ ! -f /etc/course-project.env ]; then
    install -m 600 /dev/null /etc/course-project.env
fi

# Сертифікат Let's Encrypt на IP-адресу. Такий сертифікат короткостроковий
# (профіль shortlived, близько шести днів), certbot поновлює його сам за
# таймером, а nginx після поновлення перечитує файли.
snap list certbot > /dev/null 2>&1 || snap install --classic certbot
ln -sf /snap/bin/certbot /usr/bin/certbot

if [ ! -d "/etc/letsencrypt/live/$ADDRESS" ]; then
    # Тимчасова конфігурація лише для перевірки володіння адресою.
    cat > /etc/nginx/sites-available/course-project <<CONF
server {
    listen 80 default_server;
    location /.well-known/acme-challenge/ { root /var/www/certbot; }
}
CONF
    rm -f /etc/nginx/sites-enabled/default
    ln -sf /etc/nginx/sites-available/course-project /etc/nginx/sites-enabled/course-project
    systemctl reload nginx

    certbot certonly --webroot -w /var/www/certbot \
        --ip-address "$ADDRESS" --preferred-profile shortlived \
        --agree-tos --register-unsafely-without-email --non-interactive
fi

mkdir -p /etc/letsencrypt/renewal-hooks/deploy
cat > /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh <<'HOOK'
#!/bin/sh
systemctl reload nginx
HOOK
chmod 755 /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh

# Перегляд бази в браузері (sqlite-web) в окремому віртуальному середовищі
# Python, щоб не змішувати його пакети із системними. Службу ставить
# deploy.sh разом з API.
if [ ! -x /opt/sqlite-web/bin/sqlite_web ]; then
    python3 -m venv /opt/sqlite-web
    /opt/sqlite-web/bin/pip install --quiet sqlite-web
fi

# Пароль до /db/ задається окремо від пароля адміністратора сайту:
#   openssl passwd -apr1 | sed 's/^/admin:/' > /etc/nginx/course-project-db.htpasswd
# Поки файл порожній, nginx не пустить на /db/ нікого.
if [ ! -f /etc/nginx/course-project-db.htpasswd ]; then
    install -m 640 -g www-data /dev/null /etc/nginx/course-project-db.htpasswd
fi

echo "Сервер готовий. Заповніть /etc/course-project.env і пароль до /db/, потім запустіть deploy/deploy.sh."
