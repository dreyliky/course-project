/* Команда заповнення бази: npm run db:seed (порожня база) або
   npm run db:reset (видалити все й заповнити знову). */

import { readConfig } from '../config.js';
import { openDatabase } from './database.js';
import { seed } from './seed.js';

const reset = process.argv.includes('--reset');
const { databasePath } = readConfig();
const db = openDatabase(databasePath);
const inserted = seed(db, { reset });

db.close();

console.log(
    inserted > 0
        ? `Додано початкових повідомлень: ${String(inserted)} (${databasePath}).`
        : `У базі вже є повідомлення, нічого не змінено. Щоб заповнити заново: npm run db:reset.`
);
