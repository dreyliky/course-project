/* Точка входу сервера. */

import { createApp } from './app.js';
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

const { port, databasePath } = config;

/* База відкривається до запуску сервера: якщо міграція не пройде, сервер
   не почне приймати запити до схеми, якої не існує. */
const db = openDatabase(databasePath);
console.log(`База даних: ${databasePath}`);

createApp(config, createSqliteFeedbackStore(db)).listen(port, () => {
    console.log(`API слухає http://localhost:${String(port)}/api`);
});
