/* Маршрути ресурсу /api/feedback.

   | Метод  | Шлях              | Успіх | Що робить                      |
   | GET    | /api/feedback     | 200   | список, фільтр ?status ?topic  |
   | POST   | /api/feedback     | 201   | створює повідомлення           |
   | GET    | /api/feedback/:id | 200   | одне повідомлення              |
   | PUT    | /api/feedback/:id | 200   | замінює всі змінювані поля     |
   | PATCH  | /api/feedback/:id | 200   | змінює лише передані поля      |
   | DELETE | /api/feedback/:id | 204   | видаляє повідомлення           |

   Помилки маршрути не надсилають самі, а кидають: формат відповіді
   визначає обробник помилок. */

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

export function createFeedbackRouter(store: FeedbackStore): Router {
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
        .get((request, response) => {
            const { status, topic } = unwrap(parseListQuery(request.query));
            const items = store
                .list()
                .filter(
                    (record) =>
                        (status === undefined || record.status === status) &&
                        (topic === undefined || record.topic === topic)
                );

            response.json({ items, total: items.length });
        })
        .post((request, response) => {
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
