/* Обмеження частоти запитів.

   Без обмеження будь-хто може надіслати тисячі повідомлень через форму
   або перебирати паролі на сторінці входу з тією швидкістю, яку витримує
   сервер. Тут рахуються запити з однієї IP-адреси за вікно часу; після
   ліміту сервер відповідає 429, доки вікно не закінчиться.

   Лічильники живуть у памʼяті процесу: для одного сервера цього досить.
   Якщо серверів кілька, лічильники мають бути спільними, наприклад у Redis. */

import type { RequestHandler } from 'express';
import { HttpError } from '../errors.js';

export interface RateLimitOptions {
    /** Скільки запитів дозволено за вікно. */
    readonly limit: number;
    /** Тривалість вікна в мілісекундах. */
    readonly windowMs: number;
    /** Пояснення для відповіді 429. */
    readonly message: string;
    /** Джерело часу; тести підставляють власне. */
    readonly now?: () => number;
}

interface Window {
    count: number;
    resetAt: number;
}

export function rateLimit({
    limit,
    windowMs,
    message,
    now = Date.now
}: RateLimitOptions): RequestHandler {
    const windows = new Map<string, Window>();

    return (request, response, next) => {
        const time = now();

        /* Застарілі вікна прибираються, щоб памʼять не росла з кожною
           новою адресою. */
        for (const [key, window] of windows) {
            if (window.resetAt <= time) {
                windows.delete(key);
            }
        }

        /* request.ip — адреса клієнта. За nginx це адреса з заголовка
           X-Forwarded-For, якщо ввімкнено trust proxy (див. app.ts). */
        const key = request.ip ?? 'unknown';
        const window = windows.get(key) ?? { count: 0, resetAt: time + windowMs };

        window.count += 1;
        windows.set(key, window);

        const remaining = Math.max(limit - window.count, 0);
        const retryAfter = Math.ceil((window.resetAt - time) / 1000);

        response.set('RateLimit-Limit', String(limit));
        response.set('RateLimit-Remaining', String(remaining));

        if (window.count > limit) {
            response.set('Retry-After', String(retryAfter));
            throw new HttpError(429, 'TOO_MANY_REQUESTS', message);
        }

        next();
    };
}
