/* Запуск застосунку для тестів.

   Кожен тест отримує власний сервер на вільному порту (порт 0 — його
   вибирає система) і порожнє сховище, тому тести не залежать один від
   одного й від того, чи запущено сервер розробки. */

import type { AddressInfo } from 'node:net';
import { createApp } from '../src/app.js';
import type { Config } from '../src/config.js';
import type { FeedbackStore } from '../src/storage/feedbackStore.js';
import { createFeedbackStore } from '../src/storage/feedbackStore.js';

export interface TestServer {
    request(method: string, path: string, body?: unknown, contentType?: string): Promise<Response>;
    close(): Promise<void>;
}

const TEST_CONFIG: Config = {
    port: 0,
    corsOrigin: null,
    isProduction: false,
    databasePath: ':memory:'
};

export async function startServer(
    store: FeedbackStore = createFeedbackStore(),
    config: Partial<Config> = {}
): Promise<TestServer> {
    const app = createApp({ ...TEST_CONFIG, ...config }, store);
    const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
        const listening = app.listen(0, () => {
            resolve(listening);
        });
    });
    const { port } = server.address() as AddressInfo;

    return {
        request: (method, path, body, contentType = 'application/json') => {
            /* Рядок надсилається як є: так можна перевірити й зламаний JSON. */
            const payload =
                body === undefined
                    ? undefined
                    : typeof body === 'string'
                      ? body
                      : JSON.stringify(body);

            return fetch(`http://localhost:${String(port)}${path}`, {
                method,
                headers: payload === undefined ? {} : { 'Content-Type': contentType },
                ...(payload === undefined ? {} : { body: payload })
            });
        },
        close: () =>
            new Promise((resolve, reject) => {
                server.close((error) => {
                    if (error === undefined) {
                        resolve();
                    } else {
                        reject(error);
                    }
                });
            })
    };
}

/** Коректне повідомлення; окремі поля тест може перевизначити. */
export const VALID_INPUT = {
    name: 'Ірина',
    email: 'iryna@example.com',
    phone: '+380 44 123 4567',
    topic: 'question',
    message: 'Чи буде темна тема на мобільному?'
};

/** Тіло відповіді з помилкою в спільному форматі. */
export interface ErrorBody {
    error: { code: string; message: string; details?: Record<string, string> };
}
