/* Підключення до бази SQLite.

   SQLite — це файл, а не окремий сервер: базу не треба встановлювати й
   запускати, а модуль node:sqlite входить у сам Node.js. Для навчального
   проєкту це знімає цілий шар налаштувань, а мова запитів — той самий SQL. */

import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { migrate } from './migrate.js';

/** Шлях, за яким SQLite створює базу лише в памʼяті — для тестів. */
export const IN_MEMORY = ':memory:';

export function openDatabase(path: string): DatabaseSync {
    if (path !== IN_MEMORY) {
        mkdirSync(dirname(path), { recursive: true });
    }

    const db = new DatabaseSync(path);

    /* SQLite з міркувань сумісності не перевіряє зовнішні ключі, доки їх
       не ввімкнути. Налаштування діє на одне зʼєднання, тому вмикається
       щоразу під час відкриття. */
    db.exec('PRAGMA foreign_keys = ON');

    /* Журнал із попереднім записом: читання не блокуються записом. */
    if (path !== IN_MEMORY) {
        db.exec('PRAGMA journal_mode = WAL');
    }

    migrate(db);

    return db;
}
