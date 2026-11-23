import type { RequestHandler } from 'express';
import { readSessionToken } from '../auth/cookies.js';
import type { SessionStore } from '../auth/sessionStore.js';
import { HttpError } from '../errors.js';

/* Пропускає далі лише запити з чинною сесією адміністратора. Імʼя
   користувача кладеться в response.locals для наступних обробників. */
export function requireAuth(sessions: SessionStore): RequestHandler {
    return (request, response, next) => {
        const token = readSessionToken(request);
        const session = token === undefined ? undefined : sessions.find(token);

        if (session === undefined) {
            throw new HttpError(401, 'UNAUTHORIZED', 'Потрібно увійти як адміністратор.');
        }

        response.locals.username = session.username;
        next();
    };
}
