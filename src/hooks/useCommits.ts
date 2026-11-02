/* Завантаження списку комітів зі станами очікування й помилки. */

import { useCallback, useEffect, useState } from 'react';
import { fetchCommits } from '../api/github.js';
import type { CommitListState } from '../types/state.js';

export function useCommits(): { readonly state: CommitListState; readonly reload: () => void } {
    const [state, setState] = useState<CommitListState>({ status: 'loading' });

    /* Лічильник спроб — залежність ефекту: збільшення запускає запит
       повторно, і окремої функції «завантажити» поза ефектом не потрібно. */
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        fetchCommits(controller.signal).then(
            (commits) => {
                setState({ status: 'ready', commits });
            },
            (error: unknown) => {
                /* Запит скасовано прибиранням ефекту — компонент уже не
                   показує цей список, оновлювати нічого. */
                if (controller.signal.aborted) {
                    return;
                }

                setState({
                    status: 'error',
                    message: error instanceof Error ? error.message : 'Невідома помилка запиту.'
                });
            }
        );

        /* Прибирання: при виході зі сторінки або новій спробі попередній
           запит скасовується, і його відповідь не перезапише стан. */
        return () => {
            controller.abort();
        };
    }, [attempt]);

    const reload = useCallback(() => {
        setState({ status: 'loading' });
        setAttempt((value) => value + 1);
    }, []);

    return { state, reload };
}
