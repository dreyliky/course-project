import type { RequestHandler } from 'express';
import { HttpError } from '../errors.js';

const METHODS_WITH_BODY = new Set(['POST', 'PUT', 'PATCH']);

/* express.json() мовчки пропускає тіло з іншим Content-Type, і маршрут
   отримав би undefined. Явна відповідь 415 одразу каже клієнтові, що
   саме не так: дані надіслано не в тому форматі. */
export const requireJson: RequestHandler = (request, _response, next) => {
    if (
        METHODS_WITH_BODY.has(request.method) &&
        request.is('application/json') !== 'application/json'
    ) {
        throw new HttpError(
            415,
            'UNSUPPORTED_MEDIA_TYPE',
            'Тіло запиту має бути у форматі JSON із заголовком Content-Type: application/json.'
        );
    }

    next();
};
