import type { RequestHandler } from 'express';
import { HttpError } from '../errors.js';

/* Стоїть після всіх маршрутів: сюди доходить лише запит, якого не
   обробив жоден із них. Без цього Express відповів би сторінкою HTML,
   а клієнт API чекає JSON. */
export const notFound: RequestHandler = (request) => {
    throw new HttpError(
        404,
        'ROUTE_NOT_FOUND',
        `Маршруту ${request.method} ${request.path} не існує.`
    );
};
