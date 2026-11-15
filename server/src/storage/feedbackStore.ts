/* Інтерфейс сховища повідомлень.

   Маршрути працюють лише з цим інтерфейсом і не знають, де лежать дані:
   у памʼяті, у SQLite чи в іншій базі. Реалізація — sqliteFeedbackStore.ts. */

import type {
    Feedback,
    FeedbackData,
    FeedbackInput,
    FeedbackSort,
    FeedbackStatus,
    FeedbackTopic
} from '../../../shared/feedback.js';

/** Умови вибірки списку. Порожні поля — без фільтра. */
export interface FeedbackQuery {
    readonly status?: FeedbackStatus;
    readonly topic?: FeedbackTopic;
    readonly sort: FeedbackSort;
}

export interface FeedbackStore {
    list(query: FeedbackQuery): Feedback[];
    get(id: string): Feedback | undefined;
    create(input: FeedbackInput): Feedback;
    /** Записує нові значення всіх змінюваних полів; undefined — запису немає. */
    update(id: string, data: FeedbackData): Feedback | undefined;
    /** true — запис видалено, false — його не було. */
    remove(id: string): boolean;
}
