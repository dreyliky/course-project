/* Сесії адміністратора в SQLite.

   Токен сесії — 32 випадкові байти: вгадати його неможливо. Клієнт
   отримує сам токен, база зберігає лише його хеш (див. міграцію 002). */

import { createHash, randomBytes } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';

export interface Session {
    readonly username: string;
    readonly expiresAt: string;
}

export interface SessionStore {
    /** Створює сесію й повертає токен для cookie. */
    create(username: string, ttlMs: number): { token: string; session: Session };
    /** Чинна сесія за токеном; прострочена чи невідома — undefined. */
    find(token: string): Session | undefined;
    remove(token: string): void;
}

function hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
}

export function createSqliteSessionStore(
    db: DatabaseSync,
    now: () => Date = () => new Date()
): SessionStore {
    const insert = db.prepare(
        `INSERT INTO sessions (token_hash, username, created_at, expires_at)
         VALUES (:hash, :username, :createdAt, :expiresAt)`
    );
    const select = db.prepare(
        'SELECT username, expires_at FROM sessions WHERE token_hash = :hash AND expires_at > :now'
    );
    const purge = db.prepare('DELETE FROM sessions WHERE expires_at <= :now');
    const remove = db.prepare('DELETE FROM sessions WHERE token_hash = :hash');

    return {
        create(username, ttlMs) {
            const created = now();
            const token = randomBytes(32).toString('base64url');
            const expiresAt = new Date(created.getTime() + ttlMs).toISOString();

            /* Під час кожного входу заодно прибираються прострочені сесії. */
            purge.run({ now: created.toISOString() });
            insert.run({
                hash: hashToken(token),
                username,
                createdAt: created.toISOString(),
                expiresAt
            });

            return { token, session: { username, expiresAt } };
        },

        find(token) {
            const row = select.get({ hash: hashToken(token), now: now().toISOString() });

            return row === undefined
                ? undefined
                : { username: String(row.username), expiresAt: String(row.expires_at) };
        },

        remove(token) {
            remove.run({ hash: hashToken(token) });
        }
    };
}
