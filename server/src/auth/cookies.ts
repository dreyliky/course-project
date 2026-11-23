/* Cookie сесії.

   Токен лежить у cookie з такими атрибутами:
   - HttpOnly — скрипти сторінки його не бачать, тож навіть XSS не
     викраде токен;
   - SameSite=Strict — браузер не надішле cookie із запитом, який
     почався на чужому сайті, і той сайт не зможе діяти від імені
     адміністратора (CSRF);
   - Secure — лише через HTTPS, коли сервер працює за HTTPS;
   - Path=/api — cookie не надсилається разом зі статичними файлами. */

import type { Request, Response } from 'express';

export const SESSION_COOKIE = 'session';

export function readSessionToken(request: Request): string | undefined {
    const header = request.get('cookie');

    if (header === undefined) {
        return undefined;
    }

    for (const part of header.split(';')) {
        const [name, ...value] = part.trim().split('=');

        if (name === SESSION_COOKIE) {
            return value.join('=');
        }
    }

    return undefined;
}

export function setSessionCookie(
    request: Request,
    response: Response,
    token: string,
    ttlMs: number
): void {
    response.cookie(SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: 'strict',
        secure: request.secure,
        path: '/api',
        maxAge: ttlMs
    });
}

export function clearSessionCookie(request: Request, response: Response): void {
    response.clearCookie(SESSION_COOKIE, {
        httpOnly: true,
        sameSite: 'strict',
        secure: request.secure,
        path: '/api'
    });
}
