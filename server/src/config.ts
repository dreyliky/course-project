/* Налаштування сервера зі змінних середовища.

   Значення, які відрізняються між машинами (порт, адреса клієнта), не
   записуються в код: їх задає файл .env локально або середовище на
   сервері. Зразок усіх змінних лежить у .env.example. */

export interface Config {
    readonly port: number;
    /** Адреса клієнта, якому дозволено звертатися до API з браузера; null — нікому. */
    readonly corsOrigin: string | null;
    readonly isProduction: boolean;
    /** Файл бази SQLite; «:memory:» — база в памʼяті, без файлу. */
    readonly databasePath: string;
}

const DEFAULT_PORT = 3000;
const DEFAULT_DATABASE_PATH = 'data/feedback.sqlite';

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

export function readConfig(env: NodeJS.ProcessEnv = process.env): Config {
    const corsOrigin = env.CORS_ORIGIN?.trim() ?? '';
    const databasePath = env.DATABASE_PATH?.trim() ?? '';

    return {
        port: readPort(env.PORT),
        corsOrigin: corsOrigin === '' ? null : corsOrigin,
        isProduction: env.NODE_ENV === 'production',
        databasePath: databasePath === '' ? DEFAULT_DATABASE_PATH : databasePath
    };
}
