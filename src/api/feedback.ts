/* Запити до API повідомлень. Спільна частина запитів — у http.ts. */

import type {
    Feedback,
    FeedbackInput,
    FeedbackSort,
    FeedbackStatus,
    FeedbackTopic
} from '../../shared/feedback.js';
import { isFeedback } from '../../shared/feedback.js';
import { ApiError, jsonBody, request } from './http.js';

function expectFeedback(value: unknown): Feedback {
    if (!isFeedback(value)) {
        throw new ApiError(0, 'BAD_RESPONSE', 'Сервер повернув відповідь несподіваного вигляду.');
    }

    return value;
}

export async function createFeedback(input: FeedbackInput): Promise<Feedback> {
    return expectFeedback(await request('/feedback', { method: 'POST', ...jsonBody(input) }));
}

export interface FeedbackQuery {
    readonly status?: FeedbackStatus | undefined;
    readonly topic?: FeedbackTopic | undefined;
    readonly sort: FeedbackSort;
}

/* Параметри збирає URLSearchParams: він сам екранує значення, тож вони
   не зламають адресу, навіть якщо міститимуть & чи =. */
export async function listFeedback(
    { status, topic, sort }: FeedbackQuery,
    signal?: AbortSignal
): Promise<Feedback[]> {
    const params = new URLSearchParams({ sort });

    if (status !== undefined) {
        params.set('status', status);
    }

    if (topic !== undefined) {
        params.set('topic', topic);
    }

    const body = await request(`/feedback?${params.toString()}`, { signal: signal ?? null });

    if (
        typeof body !== 'object' ||
        body === null ||
        !('items' in body) ||
        !Array.isArray(body.items) ||
        !body.items.every(isFeedback)
    ) {
        throw new ApiError(0, 'BAD_RESPONSE', 'Сервер повернув відповідь несподіваного вигляду.');
    }

    return body.items;
}

export async function updateFeedbackStatus(id: string, status: FeedbackStatus): Promise<Feedback> {
    /* encodeURIComponent: ідентифікатор стає частиною шляху, і будь-який
       символ у ньому має лишитися лише символом. */
    return expectFeedback(
        await request(`/feedback/${encodeURIComponent(id)}`, {
            method: 'PATCH',
            ...jsonBody({ status })
        })
    );
}

export async function deleteFeedback(id: string): Promise<void> {
    await request(`/feedback/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
