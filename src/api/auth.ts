/* Вхід адміністратора.

   Токен сесії лежить у cookie з атрибутом HttpOnly: код сторінки його не
   бачить і не зберігає. Браузер сам додає cookie до запитів на /api, тож
   клієнтові досить знати, чи вхід виконано, і хто увійшов. */

import { ApiError, jsonBody, request } from './http.js';

function readUsername(value: unknown): string {
    if (
        typeof value !== 'object' ||
        value === null ||
        !('username' in value) ||
        typeof value.username !== 'string'
    ) {
        throw new ApiError(0, 'BAD_RESPONSE', 'Сервер повернув відповідь несподіваного вигляду.');
    }

    return value.username;
}

/** Імʼя адміністратора, якщо сесія чинна; null — вхід не виконано. */
export async function getSession(signal?: AbortSignal): Promise<string | null> {
    try {
        return readUsername(await request('/auth/session', { signal: signal ?? null }));
    } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
            return null;
        }

        throw error;
    }
}

export async function login(username: string, password: string): Promise<string> {
    return readUsername(
        await request('/auth/login', { method: 'POST', ...jsonBody({ username, password }) })
    );
}

export async function logout(): Promise<void> {
    /* Порожній JSON, бо сервер приймає POST лише у форматі JSON. */
    await request('/auth/logout', { method: 'POST', ...jsonBody({}) });
}
