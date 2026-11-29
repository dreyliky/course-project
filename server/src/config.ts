/* Налаштування сервера зі змінних середовища.

   Значення, які відрізняються між машинами (порт, адреса клієнта), не
   записуються в код: їх задає файл .env локально або середовище на
   сервері. Зразок усіх змінних лежить у .env.example. */

import { isPasswordHash } from './auth/password.js';
import type { AdminAccount } from './routes/auth.js';

export interface Config {
    readonly port: number;
    /** Адреса інтерфейсу, на якому слухає сервер; undefined — усі інтерфейси. */
    readonly host: string | undefined;
    /** Адреса клієнта, якому дозволено звертатися до API з браузера; null — нікому. */
    readonly corsOrigin: string | null;
    readonly isProduction: boolean;
    /** Файл бази SQLite; «:memory:» — база в памʼяті, без файлу. */
    readonly databasePath: string;
    /** Чи стоїть сервер за проксі (nginx), який передає адресу клієнта. */
    readonly trustProxy: boolean;
    /** Скільки повідомлень з однієї адреси приймається за вікно обмеження. */
    readonly feedbackRateLimit: number;
    /** Обліковий запис адміністратора; null — вхід вимкнено. */
    readonly admin: AdminAccount | null;
}

const DEFAULT_PORT = 3000;
const DEFAULT_DATABASE_PATH = 'data/feedback.sqlite';
const DEFAULT_FEEDBACK_RATE_LIMIT = 10;

/* Хибне значення зупиняє запуск одразу з поясненням, що не так. Інакше
   сервер, наприклад, тихо слухав би не той порт. */
function readPort(value: string | undefined): number {
    if (value === undefined || value === '') {
        return DEFAULT_PORT;
    }

    const port = Number(value);

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error(`PORT має бути цілим числом від 1 до 65535, отримано «${value}».`);
    }

    return port;
}

function readPositiveInteger(name: string, value: string | undefined, fallback: number): number {
    if (value === undefined || value === '') {
        return fallback;
    }

    const number = Number(value);

    if (!Number.isInteger(number) || number < 1) {
        throw new Error(`${name} має бути цілим числом, більшим за нуль, отримано «${value}».`);
    }

    return number;
}

/* Адміністратор задається парою змінних. Якщо змінних немає, вхід
   вимкнено, і керувати повідомленнями не може ніхто: безпечніше, ніж
   типовий пароль, який забудуть змінити. */
function readAdmin(env: NodeJS.ProcessEnv): AdminAccount | null {
    const username = env.ADMIN_USERNAME?.trim() ?? '';
    const passwordHash = env.ADMIN_PASSWORD_HASH?.trim() ?? '';

    if (username === '' && passwordHash === '') {
        return null;
    }

    if (username === '' || !isPasswordHash(passwordHash)) {
        throw new Error(
            'ADMIN_USERNAME і ADMIN_PASSWORD_HASH задаються разом; хеш створює команда npm run auth:hash.'
        );
    }

    return { username, passwordHash };
}

export function readConfig(env: NodeJS.ProcessEnv = process.env): Config {
    const corsOrigin = env.CORS_ORIGIN?.trim() ?? '';
    const databasePath = env.DATABASE_PATH?.trim() ?? '';

    return {
        port: readPort(env.PORT),
        host: env.HOST?.trim() === '' ? undefined : env.HOST?.trim(),
        corsOrigin: corsOrigin === '' ? null : corsOrigin,
        isProduction: env.NODE_ENV === 'production',
        databasePath: databasePath === '' ? DEFAULT_DATABASE_PATH : databasePath,
        trustProxy: env.TRUST_PROXY === 'true',
        feedbackRateLimit: readPositiveInteger(
            'FEEDBACK_RATE_LIMIT',
            env.FEEDBACK_RATE_LIMIT,
            DEFAULT_FEEDBACK_RATE_LIMIT
        ),
        admin: readAdmin(env)
    };
}
