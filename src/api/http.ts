/* Спільна частина запитів до власного API (server/).

   Під час розробки Vite пересилає /api на сервер API (див. vite.config.ts),
   а на сервері ці адреси обслуговує nginx, тож клієнт і API мають одну
   адресу. VITE_API_URL потрібна, лише якщо API живе деінде. */

export const API_URL = import.meta.env.VITE_API_URL ?? '/api';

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

export async function request(path: string, init: RequestInit = {}): Promise<unknown> {
    let response: Response;

    try {
        /* credentials: 'include' — cookie сесії надсилається й тоді, коли
           API на іншій адресі (за умови, що сервер це дозволив через CORS). */
        response = await fetch(`${API_URL}${path}`, { credentials: 'include', ...init });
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

export function jsonBody(body: unknown): RequestInit {
    return {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    };
}
