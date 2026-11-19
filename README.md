# Курсовий проєкт

Навчальний курсовий проєкт з вебтехнологій. Репозиторій розвивається від
лабораторної до лабораторної: кожна наступна тема нашаровується на вже наявний
код, тому структура закладається з розрахунку на зростання.

Проєкт складається з двох частин: клієнта на React, який публікується на
GitHub Pages, і REST API на Express, який зберігає повідомлення зворотного
звʼязку в базі SQLite. API запускається локально; правила перевірки
повідомлення спільні для обох частин і лежать у `shared/`.

**Опубліковано:** https://dreyliky.github.io/course-project/

## Сторінки

Застосунок односторінковий: є один `index.html`, а сторінки перемикає
React Router без перезавантаження документа.

| Сторінка          | Адреса      | Компонент      | Призначення                                            |
| ----------------- | ----------- | -------------- | ------------------------------------------------------ |
| Головна           | `/`         | `HomePage`     | короткий опис проєкту та його поточного стану          |
| Про проєкт        | `/about`    | `AboutPage`    | склад виконаної роботи, план розвитку, технології      |
| Активність        | `/activity` | `ActivityPage` | історія комітів із GitHub API, фільтр і модальне вікно |
| Зворотний зв'язок | `/contact`  | `ContactPage`  | форма, яка зберігає повідомлення в базі через API      |
| Повідомлення      | `/messages` | `MessagesPage` | список із бази: фільтри, зміна стану, видалення        |

Будь-яка інша адреса показує `NotFoundPage`.

## Структура

```
.
├── .github/workflows/
│   └── deploy.yml             # перевірки, тести та публікація на GitHub Pages
├── docs/                      # звіти з лабораторних робіт
├── server/                    # REST API на Express
│   ├── src/
│   │   ├── db/                # підключення, міграції, початкові дані
│   │   ├── middleware/        # CORS, JSON, 404, 405, обробник помилок
│   │   ├── routes/            # маршрути /api/feedback
│   │   ├── storage/           # сховище повідомлень у SQLite
│   │   ├── validation/        # перевірка тіла й параметрів запиту
│   │   ├── app.ts             # збирання застосунку
│   │   ├── config.ts          # змінні середовища
│   │   ├── errors.ts          # HttpError і формат помилок
│   │   └── index.ts           # точка входу сервера
│   ├── tests/                 # тести API на node:test
│   ├── requests.http          # колекція запитів
│   └── tsconfig.json
├── shared/
│   └── feedback.ts            # типи й правила повідомлення для клієнта і сервера
├── src/                       # клієнт на React
│   ├── api/                   # запити до GitHub API і до власного API
│   ├── components/            # commits, common, feedback, layout, messages
│   ├── data/                  # навігація, етапи курсу, наповнення карток
│   ├── hooks/                 # useCommits, useFeedbackList, useTheme, useDocumentTitle
│   ├── pages/                 # компоненти сторінок
│   ├── styles/                # tokens.css і style.css
│   ├── types/                 # типи клієнта
│   ├── utils/                 # форматування дати, перевірка форми
│   ├── App.tsx                # карта маршрутів
│   └── main.tsx               # точка входу
├── .env.example               # зразок змінних середовища сервера
├── index.html
├── eslint.config.js
├── tsconfig.json
└── vite.config.ts
```

## Запуск

```
npm install
npm run dev
```

Сервер розробки підніметься на http://localhost:5173/course-project/. Внутрішні
адреси на зразок `/course-project/about` можна відкривати напряму: сервер
розробки віддає на них той самий застосунок.

Сервер API запускається окремою командою в другому терміналі:

```
cp .env.example .env
npm run db:seed
npm run server:dev
```

API підніметься на http://localhost:3000/api, а база зʼявиться у файлі
`data/feedback.sqlite`. Сервер розробки клієнта пересилає `/api` на сервер
API, тож форма й сторінка «Повідомлення» працюють одразу. Без файлу `.env`
діють типові значення.

## Команди

| Команда                | Що робить                                    |
| ---------------------- | -------------------------------------------- |
| `npm run dev`          | сервер розробки з гарячим оновленням         |
| `npm run build`        | перевірка типів і продакшн-збірка у `dist/`  |
| `npm run preview`      | локальний перегляд зібраної версії           |
| `npm run server:dev`   | сервер API з перезапуском після змін         |
| `npm run server:start` | сервер API без спостереження за файлами      |
| `npm run db:seed`      | початкові дані в порожню базу                |
| `npm run db:reset`     | видалити всі повідомлення й заповнити знову  |
| `npm run typecheck`    | перевірка типів клієнта й сервера            |
| `npm test`             | тести API, схеми бази й захисту від інʼєкцій |
| `npm run lint`         | ESLint із правилами, що спираються на типи   |
| `npm run format`       | форматування Prettier                        |
| `npm run format:check` | перевірка форматування без змін              |

## API

| Метод  | Шлях                | Успіх | Що робить                                 |
| ------ | ------------------- | ----- | ----------------------------------------- |
| GET    | `/api/health`       | 200   | стан сервера                              |
| GET    | `/api/feedback`     | 200   | список; `?status=`, `?topic=`, `?sort=`   |
| POST   | `/api/feedback`     | 201   | створює повідомлення, адреса в `Location` |
| GET    | `/api/feedback/:id` | 200   | одне повідомлення                         |
| PUT    | `/api/feedback/:id` | 200   | замінює всі змінювані поля                |
| PATCH  | `/api/feedback/:id` | 200   | змінює лише передані поля                 |
| DELETE | `/api/feedback/:id` | 204   | видаляє повідомлення                      |

Повідомлення:

```json
{
    "id": "0b6f9ece-085d-448d-97dd-0d2bcecc3f35",
    "name": "Ірина",
    "email": "iryna@example.com",
    "phone": "",
    "topic": "question",
    "message": "Чи буде темна тема на мобільному?",
    "status": "new",
    "createdAt": "2026-11-12T17:10:39.724Z",
    "updatedAt": "2026-11-12T17:10:39.724Z"
}
```

`topic` — одне з `question`, `issue`, `offer`, `other`; `status` — одне з
`new`, `in-progress`, `resolved`; `sort` — `newest` (типово) або `oldest`.

Кожна помилка має однаковий вигляд:

```json
{
    "error": {
        "code": "VALIDATION_ERROR",
        "message": "Дані не пройшли перевірку.",
        "details": { "email": "Адреса має вигляд name@example.com." }
    }
}
```

| Статус | Код                      | Коли                                             |
| ------ | ------------------------ | ------------------------------------------------ |
| 400    | `INVALID_JSON`           | тіло не розбирається як JSON                     |
| 400    | `INVALID_BODY`           | тіло не є обʼєктом                               |
| 400    | `INVALID_QUERY`          | невідоме значення фільтра                        |
| 404    | `NOT_FOUND`              | повідомлення з таким `id` немає                  |
| 404    | `ROUTE_NOT_FOUND`        | маршруту не існує                                |
| 405    | `METHOD_NOT_ALLOWED`     | шлях є, але не для цього методу                  |
| 413    | `PAYLOAD_TOO_LARGE`      | тіло більше за 10 кБ                             |
| 415    | `UNSUPPORTED_MEDIA_TYPE` | тіло без `Content-Type: application/json`        |
| 422    | `VALIDATION_ERROR`       | поля не пройшли перевірку, подробиці в `details` |
| 500    | `INTERNAL_ERROR`         | несподівана помилка сервера                      |

Готові запити до кожного маршруту й кожної помилки — у
[`server/requests.http`](server/requests.http).

### Змінні середовища

| Змінна          | Типово                 | Призначення                                       |
| --------------- | ---------------------- | ------------------------------------------------- |
| `PORT`          | `3000`                 | порт сервера                                      |
| `CORS_ORIGIN`   | —                      | адреса клієнта, якому дозволено звертатися до API |
| `NODE_ENV`      | `development`          | `production` приховує причини внутрішніх помилок  |
| `DATABASE_PATH` | `data/feedback.sqlite` | файл бази; `:memory:` — база без файлу            |

## База даних

SQLite з модуля `node:sqlite`, що входить у Node.js: окремий сервер бази не
потрібен. Схема описана міграціями в `server/src/db/migrations/` і
застосовується під час запуску сервера.

```mermaid
erDiagram
    topics ||--o{ feedback : "topic_id"
    topics {
        TEXT id PK
        TEXT label "NOT NULL, UNIQUE"
    }
    feedback {
        TEXT id PK "UUID"
        TEXT name "2–60 символів"
        TEXT email "3–254 символи"
        TEXT phone "порожній рядок — не вказано"
        TEXT topic_id FK
        TEXT message "10–500 символів"
        TEXT status "new, in-progress, resolved"
        TEXT created_at "ISO 8601, UTC"
        TEXT updated_at "ISO 8601, UTC"
    }
```

Значення від клієнта ніколи не потрапляють у текст SQL: вони передаються
параметрами запиту. Пояснення рішень щодо схеми — у звіті до лабораторної 9.

## Ланцюжок даних

```
форма / сторінка «Повідомлення»  →  src/api/feedback.ts  →  /api (проксі Vite)
  →  маршрути Express  →  перевірка (shared/feedback.ts)  →  сховище  →  SQLite
```

## Публікація

Кожен запис у гілку `main` запускає workflow `.github/workflows/deploy.yml`:
він перевіряє типи, запускає ESLint, Prettier і тести API, збирає клієнт і публікує
вміст `dist/` на GitHub Pages. Перед публікацією `index.html` копіюється в
`404.html`: так пряме посилання на внутрішню сторінку відкриває застосунок, а не
сторінку помилки GitHub. Джерело публікації в налаштуваннях репозиторію —
**GitHub Actions**.
