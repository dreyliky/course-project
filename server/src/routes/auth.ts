/* Маршрути входу адміністратора.

   | Метод | Шлях              | Успіх | Що робить                         |
   | POST  | /api/auth/login   | 200   | перевіряє пароль, ставить cookie  |
   | POST  | /api/auth/logout  | 204   | завершує сесію                    |
   | GET   | /api/auth/session | 200   | хто увійшов; без сесії — 401      |

   Читати, змінювати й видаляти повідомлення може лише адміністратор.
   Надсилати нові — будь-хто, бо це форма зворотного звʼязку. */

import type { RequestHandler } from 'express';
import { Router } from 'express';
import { timingSafeEqual } from 'node:crypto';
import { clearSessionCookie, readSessionToken, setSessionCookie } from '../auth/cookies.js';
import { verifyPassword } from '../auth/password.js';
import type { SessionStore } from '../auth/sessionStore.js';
import { HttpError } from '../errors.js';
import { methodNotAllowed } from '../middleware/methodNotAllowed.js';
import { requireAuth } from '../middleware/requireAuth.js';

/** Облікові дані адміністратора з налаштувань; null — вхід вимкнено. */
export interface AdminAccount {
    readonly username: string;
    readonly passwordHash: string;
}

export interface AuthOptions {
    readonly admin: AdminAccount | null;
    readonly sessions: SessionStore;
    readonly sessionTtlMs: number;
    /** Обмеження частоти спроб входу. */
    readonly loginLimit: RequestHandler;
}

/* Хеш, з яким порівнюється пароль, коли вхід вимкнено або імʼя не
   збіглося. Перевірка все одно займає той самий час, тож за часом
   відповіді не видно, чи існує такий користувач. */
const DUMMY_HASH = `scrypt:${'0'.repeat(32)}:${'0'.repeat(128)}`;

function sameText(a: string, b: string): boolean {
    const left = Buffer.from(a);
    const right = Buffer.from(b);

    return left.length === right.length && timingSafeEqual(left, right);
}

function readCredentials(body: unknown): { username: string; password: string } {
    if (
        typeof body !== 'object' ||
        body === null ||
        !('username' in body) ||
        !('password' in body) ||
        typeof body.username !== 'string' ||
        typeof body.password !== 'string'
    ) {
        throw new HttpError(400, 'INVALID_BODY', 'Очікується обʼєкт з полями username і password.');
    }

    return { username: body.username, password: body.password };
}

export function createAuthRouter({
    admin,
    sessions,
    sessionTtlMs,
    loginLimit
}: AuthOptions): Router {
    const router = Router();

    router
        .route('/login')
        .post(loginLimit, (request, response) => {
            const { username, password } = readCredentials(request.body);
            const nameMatches = admin !== null && sameText(username, admin.username);
            const passwordMatches = verifyPassword(
                password,
                nameMatches ? admin.passwordHash : DUMMY_HASH
            );

            /* Одне повідомлення для хибного імені й хибного пароля: не
               підказуємо, яке з двох вгадано. */
            if (admin === null || !nameMatches || !passwordMatches) {
                throw new HttpError(401, 'INVALID_CREDENTIALS', 'Неправильне імʼя або пароль.');
            }

            const { token, session } = sessions.create(admin.username, sessionTtlMs);

            setSessionCookie(request, response, token, sessionTtlMs);
            response.json(session);
        })
        .all(methodNotAllowed(['POST']));

    router
        .route('/logout')
        .post((request, response) => {
            const token = readSessionToken(request);

            if (token !== undefined) {
                sessions.remove(token);
            }

            clearSessionCookie(request, response);
            response.sendStatus(204);
        })
        .all(methodNotAllowed(['POST']));

    router
        .route('/session')
        .get(requireAuth(sessions), (_request, response) => {
            response.json({ username: response.locals.username as string });
        })
        .all(methodNotAllowed(['GET']));

    return router;
}
