/* Запити до власного API повідомлень (server/).

   Під час розробки Vite пересилає /api на сервер API (див. vite.config.ts),
   тож для браузера це та сама адреса, і CORS не потрібен. */

import type {
    Feedback,
    FeedbackInput,
    FeedbackSort,
    FeedbackStatus,
    FeedbackTopic
} from '../../shared/feedback.js';
import { isFeedback } from '../../shared/feedback.js';

const API_URL = import.meta.env.VITE_API_URL ?? '/api';

/** Помилка API у тому вигляді, в якому її повертає сервер. */
export class ApiError extends Error {
    readonly status: number;
    readonly code: string;
    /** Помилки окремих полів, якщо сервер їх надіслав. */
    readonly details: Readonly<Record<string, string>>;

    constructor(status: number, code: string, message: string, details = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.code = code;
        this.details = details;
    }
}

const UNAVAILABLE =
    'Сервер API недоступний. Під час розробки його запускає команда npm run server:dev.';

interface ErrorPayload {
    error: { code: string; message: string; details?: Record<string, string> };
}

function isErrorPayload(value: unknown): value is ErrorPayload {
    if (typeof value !== 'object' || value === null || !('error' in value)) {
        return false;
    }

    const { error } = value;

    return (
        typeof error === 'object' &&
        error !== null &&
        typeof (error as Record<string, unknown>).code === 'string' &&
        typeof (error as Record<string, unknown>).message === 'string'
    );
}

async function request(path: string, init: RequestInit = {}): Promise<unknown> {
    let response: Response;

    try {
        response = await fetch(`${API_URL}${path}`, init);
    } catch (error) {
        if (init.signal?.aborted === true) {
            throw error;
        }

        throw new ApiError(0, 'NETWORK_ERROR', UNAVAILABLE);
    }

    if (response.status === 204) {
        return undefined;
    }

    /* Відповідь не JSON — значить, відповів не наш сервер, а, наприклад,
       GitHub Pages, де API немає. */
    const body: unknown = await response.json().catch(() => undefined);

    if (!response.ok) {
        if (isErrorPayload(body)) {
            const { code, message, details } = body.error;

            throw new ApiError(response.status, code, message, details);
        }

        throw new ApiError(response.status, 'UNAVAILABLE', UNAVAILABLE);
    }

    return body;
}

function expectFeedback(value: unknown): Feedback {
    if (!isFeedback(value)) {
        throw new ApiError(0, 'BAD_RESPONSE', 'Сервер повернув відповідь несподіваного вигляду.');
    }

    return value;
}

function jsonBody(body: unknown): RequestInit {
    return {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    };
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
