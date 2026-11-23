/* Маршрути ресурсу /api/feedback.

   | Метод  | Шлях              | Успіх | Що робить                      |
   | GET    | /api/feedback     | 200   | список; ?status ?topic ?sort   |
   | POST   | /api/feedback     | 201   | створює повідомлення           |
   | GET    | /api/feedback/:id | 200   | одне повідомлення              |
   | PUT    | /api/feedback/:id | 200   | замінює всі змінювані поля     |
   | PATCH  | /api/feedback/:id | 200   | змінює лише передані поля      |
   | DELETE | /api/feedback/:id | 204   | видаляє повідомлення           |

   Надіслати повідомлення може будь-хто, усе інше — лише адміністратор
   після входу: у повідомленнях є імена, адреси й телефони людей.

   Помилки маршрути не надсилають самі, а кидають: формат відповіді
   визначає обробник помилок. */

import type { RequestHandler } from 'express';
import { Router } from 'express';
import type { Feedback } from '../../../shared/feedback.js';
import { HttpError } from '../errors.js';
import { methodNotAllowed } from '../middleware/methodNotAllowed.js';
import type { FeedbackStore } from '../storage/feedbackStore.js';
import {
    parseCreate,
    parseListQuery,
    parseReplace,
    parseUpdate,
    unwrap
} from '../validation/feedback.js';

function notFound(): HttpError {
    return new HttpError(404, 'NOT_FOUND', 'Повідомлення з таким ідентифікатором не існує.');
}

export interface FeedbackGuards {
    /** Пропускає лише адміністратора з чинною сесією. */
    readonly requireAuth: RequestHandler;
    /** Обмеження частоти для надсилання нових повідомлень. */
    readonly submitLimit: RequestHandler;
}

export function createFeedbackRouter(store: FeedbackStore, guards: FeedbackGuards): Router {
    const router = Router();

    function requireRecord(id: string): Feedback {
        const record = store.get(id);

        if (record === undefined) {
            throw notFound();
        }

        return record;
    }

    router
        .route('/')
        .get(guards.requireAuth, (request, response) => {
            const items = store.list(unwrap(parseListQuery(request.query)));

            response.json({ items, total: items.length });
        })
        .post(guards.submitLimit, (request, response) => {
            const record = store.create(unwrap(parseCreate(request.body)));

            /* 201 і адреса нового ресурсу в Location: клієнт знає, де його
               шукати, не будуючи адресу сам. */
            response.status(201).location(`${request.baseUrl}/${record.id}`).json(record);
        })
        .all(methodNotAllowed(['GET', 'POST']));

    /* Спершу перевіряється, чи існує запис, а тоді — дані: на неіснуючий
       ресурс відповідь 404 незалежно від того, що надіслали. */
    router
        .route('/:id')
        .all(guards.requireAuth)
        .get((request, response) => {
            response.json(requireRecord(request.params.id));
        })
        .put((request, response) => {
            const current = requireRecord(request.params.id);

            response.json(store.update(current.id, unwrap(parseReplace(request.body))));
        })
        .patch((request, response) => {
            const current = requireRecord(request.params.id);

            response.json(store.update(current.id, unwrap(parseUpdate(request.body, current))));
        })
        .delete((request, response) => {
            if (!store.remove(request.params.id)) {
                throw notFound();
            }

            /* 204: видалено, а повертати більше нічого. */
            response.sendStatus(204);
        })
        .all(methodNotAllowed(['GET', 'PUT', 'PATCH', 'DELETE']));

    return router;
}
