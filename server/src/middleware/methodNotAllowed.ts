import type { RequestHandler } from 'express';
import { HttpError } from '../errors.js';

/* Шлях існує, але не для цього методу: 405 і заголовок Allow з переліком
   дозволених методів. 404 тут збивав би з пантелику — ресурс є. */
export function methodNotAllowed(allowed: readonly string[]): RequestHandler {
    return (request, response) => {
        response.setHeader('Allow', allowed.join(', '));

        throw new HttpError(
            405,
            'METHOD_NOT_ALLOWED',
            `Метод ${request.method} для цього шляху не підтримується.`
        );
    };
}
