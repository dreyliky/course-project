/* Список повідомлень з API зі станами очікування й помилки.

   Окрім завантаження, хук дає дві функції для локального оновлення:
   після успішної зміни чи видалення список виправляється на місці, без
   повторного запиту всього списку. */

import { useCallback, useEffect, useState } from 'react';
import type { Feedback } from '../../shared/feedback.js';
import type { FeedbackQuery } from '../api/feedback.js';
import { listFeedback } from '../api/feedback.js';
import { ApiError } from '../api/http.js';
import type { FeedbackListState } from '../types/state.js';

export interface FeedbackList {
    readonly state: FeedbackListState;
    readonly reload: () => void;
    readonly replace: (record: Feedback) => void;
    readonly remove: (id: string) => void;
}

/* onUnauthorized викликається, коли сервер відповів 401: сесія
   закінчилася, і сторінка має знову показати форму входу. */
export function useFeedbackList(
    { status, topic, sort }: FeedbackQuery,
    onUnauthorized: () => void
): FeedbackList {
    const [state, setState] = useState<FeedbackListState>({ status: 'loading' });
    const [attempt, setAttempt] = useState(0);

    /* Зміна фільтра — нова залежність ефекту: попередній запит
       скасовується, і його запізніла відповідь не перезапише новий список. */
    useEffect(() => {
        const controller = new AbortController();

        listFeedback({ status, topic, sort }, controller.signal).then(
            (items) => {
                setState({ status: 'ready', items });
            },
            (error: unknown) => {
                if (controller.signal.aborted) {
                    return;
                }

                if (error instanceof ApiError && error.status === 401) {
                    onUnauthorized();

                    return;
                }

                setState({
                    status: 'error',
                    message: error instanceof Error ? error.message : 'Невідома помилка запиту.'
                });
            }
        );

        return () => {
            controller.abort();
        };
    }, [status, topic, sort, attempt, onUnauthorized]);

    const reload = useCallback(() => {
        setState({ status: 'loading' });
        setAttempt((value) => value + 1);
    }, []);

    const replace = useCallback((record: Feedback) => {
        setState((previous) =>
            previous.status === 'ready'
                ? {
                      status: 'ready',
                      items: previous.items.map((item) => (item.id === record.id ? record : item))
                  }
                : previous
        );
    }, []);

    const remove = useCallback((id: string) => {
        setState((previous) =>
            previous.status === 'ready'
                ? { status: 'ready', items: previous.items.filter((item) => item.id !== id) }
                : previous
        );
    }, []);

    return { state, reload, replace, remove };
}
