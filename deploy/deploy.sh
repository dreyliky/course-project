#!/usr/bin/env bash
# Розгортання клієнта й API на сервер, налаштований deploy/setup.sh.
# Запускається з кореня репозиторію на своєму компʼютері:
#
#   SSH_KEY=~/.ssh/course_project_do deploy/deploy.sh <адреса>
#
# Скрипт перевіряє код, збирає клієнт для кореня сайту, копіює файли на
# сервер, ставить залежності, оновлює nginx і перезапускає API.

set -euo pipefail

ADDRESS="${1:?Вкажіть IP-адресу сервера першим аргументом}"
SSH_KEY="${SSH_KEY:-$HOME/.ssh/id_ed25519}"
REMOTE="root@$ADDRESS"
SSH=(ssh -i "$SSH_KEY" "$REMOTE")
APP_DIR=/srv/course-project/app

cd "$(dirname "$0")/.."

echo '→ Перевірки й тести'
npm run typecheck
npm run lint
npm test

echo '→ Збирання клієнта для кореня сайту'
BASE_PATH=/ npx vite build

# Хеш вбудованого скрипта з index.html для політики CSP у nginx.
INLINE_HASH=$(node -e '
const html = require("fs").readFileSync("dist/index.html", "utf8");
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
console.log(require("crypto").createHash("sha256").update(script).digest("base64"));
')

echo '→ Копіювання файлів'
# --delete прибирає на сервері файли, яких більше немає в проєкті. Базу,
# залежності й локальні налаштування не копіюємо.
rsync -az --delete -e "ssh -i $SSH_KEY" \
    --exclude .git --exclude node_modules --exclude data --exclude .env --exclude .claude \
    ./ "$REMOTE:$APP_DIR/"

sed -e "s|__SERVER_ADDRESS__|$ADDRESS|g" -e "s|__INLINE_SCRIPT_HASH__|$INLINE_HASH|g" \
    deploy/nginx.conf | "${SSH[@]}" 'cat > /etc/nginx/sites-available/course-project'

echo '→ Залежності, служба й nginx'
"${SSH[@]}" bash -s <<REMOTE_SCRIPT
set -euo pipefail
chown -R app:app $APP_DIR
cd $APP_DIR
# Лише залежності для запуску: компілятор, Vite і лінтери серверу не потрібні.
sudo -u app npm ci --omit=dev --no-audit --no-fund
install -m 644 deploy/course-project.service /etc/systemd/system/course-project.service
install -m 644 deploy/course-project-db.service /etc/systemd/system/course-project-db.service
systemctl daemon-reload
systemctl enable course-project course-project-db > /dev/null
systemctl restart course-project course-project-db
nginx -t
systemctl reload nginx
REMOTE_SCRIPT

echo '→ Перевірка'
sleep 2
curl --fail --silent "https://$ADDRESS/api/health"
echo
echo "Готово: https://$ADDRESS/"
