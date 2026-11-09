/* Маршрути ресурсу /api/feedback.

   | Метод  | Шлях              | Успіх | Що робить                      |
   | GET    | /api/feedback     | 200   | список повідомлень             |
   | POST   | /api/feedback     | 201   | створює повідомлення           |
   | GET    | /api/feedback/:id | 200   | одне повідомлення              |
   | PUT    | /api/feedback/:id | 200   | замінює всі змінювані поля     |
   | PATCH  | /api/feedback/:id | 200   | змінює лише передані поля      |
   | DELETE | /api/feedback/:id | 204   | видаляє повідомлення           | */

import type { Response } from 'express';
import { Router } from 'express';
import type { FeedbackData, FeedbackInput } from '../../../shared/feedback.js';
import { FEEDBACK_INPUT_FIELDS, isFeedbackStatus } from '../../../shared/feedback.js';
import type { FeedbackStore } from '../storage/feedbackStore.js';

function sendError(response: Response, status: number, code: string, message: string): void {
    response.status(status).json({ error: { code, message } });
}

function sendNotFound(response: Response): void {
    sendError(response, 404, 'NOT_FOUND', 'Повідомлення з таким ідентифікатором не існує.');
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/* Поки що перевіряється лише форма тіла: усі поля є і всі вони рядки. */
function isFeedbackInput(body: unknown): body is FeedbackInput {
    return (
        isRecord(body) && FEEDBACK_INPUT_FIELDS.every((field) => typeof body[field] === 'string')
    );
}

function isFeedbackData(body: unknown): body is FeedbackData {
    return isRecord(body) && isFeedbackStatus(body.status) && isFeedbackInput(body);
}

export function createFeedbackRouter(store: FeedbackStore): Router {
    const router = Router();

    router.get('/', (_request, response) => {
        const items = store.list();

        response.json({ items, total: items.length });
    });

    router.post('/', (request, response) => {
        const body: unknown = request.body;

        if (!isFeedbackInput(body)) {
            sendError(response, 400, 'INVALID_BODY', 'Тіло запиту не є повідомленням.');

            return;
        }

        const record = store.create(body);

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

    router.put('/:id', (request, response) => {
        const body: unknown = request.body;

        if (!isFeedbackData(body)) {
            sendError(response, 400, 'INVALID_BODY', 'Тіло запиту не є повідомленням.');

            return;
        }

        const record = store.update(request.params.id, body);

        if (record === undefined) {
            sendNotFound(response);

            return;
        }

        response.json(record);
    });

    router.patch('/:id', (request, response) => {
        const current = store.get(request.params.id);

        if (current === undefined) {
            sendNotFound(response);

            return;
        }

        /* Передані поля накладаються на поточні, і перевіряється вже
           результат — так само, як для PUT. */
        const body: unknown = request.body;
        const merged: unknown = isRecord(body) ? { ...current, ...body } : body;

        if (!isFeedbackData(merged)) {
            sendError(response, 400, 'INVALID_BODY', 'Тіло запиту не є повідомленням.');

            return;
        }

        response.json(store.update(current.id, merged));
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
