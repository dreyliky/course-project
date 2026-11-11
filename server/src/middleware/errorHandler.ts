import type { ErrorRequestHandler } from 'express';
import { HttpError, toErrorResponse } from '../errors.js';

/** Помилки, які кидає express.json() під час розбору тіла. */
interface BodyParserError {
    readonly type: string;
    readonly status: number;
}

function isBodyParserError(error: unknown): error is BodyParserError {
    return (
        typeof error === 'object' &&
        error !== null &&
        typeof (error as Partial<BodyParserError>).type === 'string' &&
        typeof (error as Partial<BodyParserError>).status === 'number'
    );
}

/* Будь-що кинуте перетворюється на HttpError. Помилки розбору тіла мають
   власні коди, а все невідоме — це 500: деталі такої помилки
   стосуються сервера, а не клієнта. */
function toHttpError(error: unknown, isProduction: boolean): HttpError {
    if (error instanceof HttpError) {
        return error;
    }

    if (isBodyParserError(error)) {
        if (error.type === 'entity.parse.failed') {
            return new HttpError(400, 'INVALID_JSON', 'Тіло запиту не є коректним JSON.');
        }

        if (error.type === 'entity.too.large') {
            return new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Тіло запиту завелике.');
        }

        return new HttpError(error.status, 'BAD_REQUEST', 'Тіло запиту не вдалося прочитати.');
    }

    /* У виробничому режимі причину не показуємо: текст внутрішньої помилки
       може розкрити будову сервера. Під час розробки вона потрібна. */
    const reason = error instanceof Error ? error.message : String(error);

    return new HttpError(
        500,
        'INTERNAL_ERROR',
        isProduction ? 'Внутрішня помилка сервера.' : `Внутрішня помилка сервера: ${reason}`
    );
}

/* Обробник помилок Express відрізняється від звичайного middleware
   кількістю параметрів — їх має бути чотири, навіть якщо next не
   використовується. Express 5 передає сюди й помилки з асинхронних
   обробників, окремо ловити їх не треба. */
export function errorHandler(isProduction: boolean): ErrorRequestHandler {
    return (error: unknown, _request, response, next) => {
        /* Якщо відповідь уже почала надсилатися, змінити її статус не
           можна: Express сам закриє зʼєднання. */
        if (response.headersSent) {
            next(error);

            return;
        }

        const httpError = toHttpError(error, isProduction);

        if (httpError.status >= 500) {
            console.error(error);
        }

        response.status(httpError.status).json(toErrorResponse(httpError));
    };
}
