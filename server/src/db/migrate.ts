/* Міграції схеми.

   Схема змінюється лише новими файлами в migrations/ з номером на
   початку назви. Застосовані міграції записуються в таблицю migrations,
   тому кожна виконується рівно один раз, а база на будь-якій машині
   доходить до того самого стану. Уже застосований файл не редагують —
   для змін пишуть наступний. */

import { readdirSync, readFileSync } from 'node:fs';
import type { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const MIGRATIONS_DIR = fileURLToPath(new URL('./migrations/', import.meta.url));

/** Застосовує нові міграції й повертає їхні назви. */
export function migrate(db: DatabaseSync): string[] {
    db.exec(`
        CREATE TABLE IF NOT EXISTS migrations (
            name TEXT PRIMARY KEY,
            applied_at TEXT NOT NULL
        ) STRICT
    `);

    const applied = new Set(
        db
            .prepare('SELECT name FROM migrations')
            .all()
            .map((row) => String(row.name))
    );
    const pending = readdirSync(MIGRATIONS_DIR)
        .filter((file) => file.endsWith('.sql') && !applied.has(file))
        .sort();
    const record = db.prepare('INSERT INTO migrations (name, applied_at) VALUES (?, ?)');

    for (const file of pending) {
        /* Міграція виконується в транзакції: якщо впаде посередині,
           база лишиться в попередньому стані, а не наполовину зміненою. */
        db.exec('BEGIN');

        try {
            db.exec(readFileSync(`${MIGRATIONS_DIR}${file}`, 'utf8'));
            record.run(file, new Date().toISOString());
            db.exec('COMMIT');
        } catch (error) {
            db.exec('ROLLBACK');
            throw new Error(`Міграція ${file} не застосувалася`, { cause: error });
        }
    }

    return pending;
}
