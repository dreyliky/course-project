/* Стан входу адміністратора.

   Під час першого показу хук питає сервер, чи є чинна сесія: cookie
   HttpOnly з коду не прочитати, тож інакше про це не дізнатися. */

import { useCallback, useEffect, useState } from 'react';
import * as auth from '../api/auth.js';
import type { SessionState } from '../types/state.js';

export interface Session {
    readonly state: SessionState;
    /** Кидає ApiError, якщо вхід не вдався: помилку показує форма. */
    readonly login: (username: string, password: string) => Promise<void>;
    /** Помилку виходу не кидає, а показує станом error. */
    readonly logout: () => Promise<void>;
    /** Сервер відповів 401: сесія закінчилася, потрібно увійти знову. */
    readonly expire: () => void;
}

export function useSession(): Session {
    const [state, setState] = useState<SessionState>({ status: 'checking' });

    useEffect(() => {
        const controller = new AbortController();

        auth.getSession(controller.signal).then(
            (username) => {
                setState(username === null ? { status: 'guest' } : { status: 'admin', username });
            },
            (error: unknown) => {
                if (!controller.signal.aborted) {
                    setState({
                        status: 'error',
                        message: error instanceof Error ? error.message : 'Невідома помилка.'
                    });
                }
            }
        );

        return () => {
            controller.abort();
        };
    }, []);

    const login = useCallback(async (username: string, password: string) => {
        setState({ status: 'admin', username: await auth.login(username, password) });
    }, []);

    /* Якщо вийти не вдалося, сесія на сервері ще діє: про це треба
       сказати, а не вдавати, що вихід відбувся. */
    const logout = useCallback(async () => {
        try {
            await auth.logout();
            setState({ status: 'guest' });
        } catch (error) {
            setState({
                status: 'error',
                message: error instanceof Error ? error.message : 'Не вдалося вийти.'
            });
        }
    }, []);

    const expire = useCallback(() => {
        setState({ status: 'guest' });
    }, []);

    return { state, login, logout, expire };
}
