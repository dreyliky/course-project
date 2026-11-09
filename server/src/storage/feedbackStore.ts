/* Сховище повідомлень у памʼяті процесу.

   Маршрути працюють лише з цим інтерфейсом і не знають, де лежать дані.
   Коли зʼявиться база даних, зміниться реалізація, а маршрути — ні. */

import { randomUUID } from 'node:crypto';
import type { Feedback, FeedbackData, FeedbackInput } from '../../../shared/feedback.js';

export interface FeedbackStore {
    list(): Feedback[];
    get(id: string): Feedback | undefined;
    create(input: FeedbackInput): Feedback;
    /** Записує нові значення всіх змінюваних полів; undefined — запису немає. */
    update(id: string, data: FeedbackData): Feedback | undefined;
    /** true — запис видалено, false — його не було. */
    remove(id: string): boolean;
}

/* Поля копіюються поіменно, а не розгортанням обʼєкта: якби в тілі запиту
   опинилися id чи createdAt, розгортання переписало б і їх. */
function pickData(data: FeedbackData): FeedbackData {
    return {
        name: data.name,
        email: data.email,
        phone: data.phone,
        topic: data.topic,
        message: data.message,
        status: data.status
    };
}

export function createFeedbackStore(): FeedbackStore {
    /* Map зберігає порядок додавання, тому список іде від старих до нових. */
    const records = new Map<string, Feedback>();

    return {
        list: () => [...records.values()],

        get: (id) => records.get(id),

        create: (input) => {
            const now = new Date().toISOString();
            /* Ідентифікатор видає сервер: клієнт не може ні вгадати чужий,
               ні створити два записи з однаковим. */
            const record: Feedback = {
                id: randomUUID(),
                ...pickData({ ...input, status: 'new' }),
                createdAt: now,
                updatedAt: now
            };

            records.set(record.id, record);

            return record;
        },

        update: (id, data) => {
            const current = records.get(id);

            if (current === undefined) {
                return undefined;
            }

            const record: Feedback = {
                id: current.id,
                ...pickData(data),
                createdAt: current.createdAt,
                updatedAt: new Date().toISOString()
            };

            records.set(id, record);

            return record;
        },

        remove: (id) => records.delete(id)
    };
}
