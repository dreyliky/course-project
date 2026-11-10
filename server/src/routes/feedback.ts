/* Маршрути ресурсу /api/feedback.

   | Метод  | Шлях              | Успіх | Що робить                      |
   | GET    | /api/feedback     | 200   | список, фільтр ?status ?topic  |
   | POST   | /api/feedback     | 201   | створює повідомлення           |
   | GET    | /api/feedback/:id | 200   | одне повідомлення              |
   | PUT    | /api/feedback/:id | 200   | замінює всі змінювані поля     |
   | PATCH  | /api/feedback/:id | 200   | змінює лише передані поля      |
   | DELETE | /api/feedback/:id | 204   | видаляє повідомлення           | */

import type { Response } from 'express';
import { Router } from 'express';
import type { FeedbackStore } from '../storage/feedbackStore.js';
import type { Details } from '../validation/feedback.js';
import { parseCreate, parseListQuery, parseReplace, parseUpdate } from '../validation/feedback.js';

interface ErrorBody {
    readonly status: number;
    readonly code: string;
    readonly message: string;
    readonly details?: Details;
}

function sendError(response: Response, { status, code, message, details }: ErrorBody): void {
    response.status(status).json({ error: { code, message, ...(details && { details }) } });
}

function sendNotFound(response: Response): void {
    sendError(response, {
        status: 404,
        code: 'NOT_FOUND',
        message: 'Повідомлення з таким ідентифікатором не існує.'
    });
}

export function createFeedbackRouter(store: FeedbackStore): Router {
    const router = Router();

    router.get('/', (request, response) => {
        const filter = parseListQuery(request.query);

        if (!filter.ok) {
            sendError(response, filter);

            return;
        }

        const { status, topic } = filter.value;
        const items = store
            .list()
            .filter(
                (record) =>
                    (status === undefined || record.status === status) &&
                    (topic === undefined || record.topic === topic)
            );

        response.json({ items, total: items.length });
    });

    router.post('/', (request, response) => {
        const input = parseCreate(request.body);

        if (!input.ok) {
            sendError(response, input);

            return;
        }

        const record = store.create(input.value);

        /* 201 і адреса нового ресурсу в Location: клієнт знає, де його
           шукати, не будуючи адресу сам. */
        response.status(201).location(`${request.baseUrl}/${record.id}`).json(record);
    });

    router.get('/:id', (request, response) => {
        const record = store.get(request.params.id);

        if (record === undefined) {
            sendNotFound(response);

            return;
        }

        response.json(record);
    });

    /* Спершу перевіряється, чи існує запис, а тоді — дані: на неіснуючий
       ресурс відповідь 404 незалежно від того, що надіслали. */
    router.put('/:id', (request, response) => {
        if (store.get(request.params.id) === undefined) {
            sendNotFound(response);

            return;
        }

        const data = parseReplace(request.body);

        if (!data.ok) {
            sendError(response, data);

            return;
        }

        response.json(store.update(request.params.id, data.value));
    });

    router.patch('/:id', (request, response) => {
        const current = store.get(request.params.id);

        if (current === undefined) {
            sendNotFound(response);

            return;
        }

        const data = parseUpdate(request.body, current);

        if (!data.ok) {
            sendError(response, data);

            return;
        }

        response.json(store.update(current.id, data.value));
    });

    router.delete('/:id', (request, response) => {
        if (!store.remove(request.params.id)) {
            sendNotFound(response);

            return;
        }

        /* 204: видалено, а повертати більше нічого. */
        response.sendStatus(204);
    });

    return router;
}
