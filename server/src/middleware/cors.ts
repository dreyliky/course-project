import type { RequestHandler } from 'express';

/* Браузер не дасть сторінці з іншої адреси прочитати відповідь API, якщо
   сервер явно цього не дозволив. Дозвіл видається лише одній адресі
   клієнта з налаштувань, а не всім підряд через «*». */
export function cors(origin: string | null): RequestHandler {
    return (request, response, next) => {
        if (origin !== null) {
            response.setHeader('Access-Control-Allow-Origin', origin);
            response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE');
            response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
            response.setHeader('Vary', 'Origin');
        }

        /* Попередній запит браузера перед POST чи PATCH: відповіді досить
           заголовків, тіло не потрібне. */
        if (request.method === 'OPTIONS') {
            response.sendStatus(204);

            return;
        }

        next();
    };
}
