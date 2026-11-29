/* Точка входу сервера. */

import { createApp } from './app.js';
import { createSqliteSessionStore } from './auth/sessionStore.js';
import { readConfig } from './config.js';
import { openDatabase } from './db/database.js';
import { createSqliteFeedbackStore } from './storage/sqliteFeedbackStore.js';

let config;

try {
    config = readConfig();
} catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
}

const { port, host, databasePath } = config;

/* База відкривається до запуску сервера: якщо міграція не пройде, сервер
   не почне приймати запити до схеми, якої не існує. */
const db = openDatabase(databasePath);
console.log(`База даних: ${databasePath}`);

if (config.admin === null) {
    console.warn('Адміністратора не задано (ADMIN_USERNAME, ADMIN_PASSWORD_HASH): вхід вимкнено.');
}

const stores = {
    feedback: createSqliteFeedbackStore(db),
    sessions: createSqliteSessionStore(db)
};

/* HOST=127.0.0.1 на сервері: API приймає зʼєднання лише від nginx на
   тій самій машині, навіть якщо брандмауер колись відкриє порт. */
const app = createApp(config, stores);
const onListening = () => {
    console.log(`API слухає http://${host ?? 'localhost'}:${String(port)}/api`);
};

if (host === undefined) {
    app.listen(port, onListening);
} else {
    app.listen(port, host, onListening);
}
