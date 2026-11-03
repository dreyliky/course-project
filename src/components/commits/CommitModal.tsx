import { useEffect, useRef } from 'react';
import type { Commit } from '../../types/commit.js';
import { formatDate } from '../../utils/format.js';

interface CommitModalProps {
    /** Коміт, подробиці якого показано; null — вікно закрите. */
    readonly commit: Commit | null;
    readonly onClose: () => void;
}

/* Використано тег dialog: браузер сам замикає фокус усередині вікна,
   закриває його клавішею Esc і повертає фокус на кнопку, з якої вікно
   відкрили. Відкрити його модально можна лише методом showModal(), тому
   ref і ефект синхронізують стан React із самим елементом. */
export function CommitModal({ commit, onClose }: CommitModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (dialog === null) {
            return;
        }

        if (commit !== null && !dialog.open) {
            dialog.showModal();
        } else if (commit === null && dialog.open) {
            dialog.close();
        }
    }, [commit]);

    return (
        <dialog
            ref={dialogRef}
            className="modal"
            aria-labelledby="modal-title"
            /* Подія close приходить за будь-якого способу закриття, зокрема
               клавішею Esc, тому стан сторінки оновлюється саме тут. */
            onClose={onClose}
            /* Клік по тлу: сам dialog займає всю область разом із підкладкою,
               тому натискання поза вмістом приходить саме на нього. */
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    event.currentTarget.close();
                }
            }}
        >
            {commit !== null && (
                <>
                    <h2 className="modal__title" id="modal-title">
                        {commit.title}
                    </h2>

                    <p className="modal__body">{commit.body || 'Розгорнутого опису немає.'}</p>

                    <dl className="modal__facts">
                        <dt>Автор</dt>
                        <dd>{commit.author}</dd>

                        <dt>Дата</dt>
                        <dd>
                            <time dateTime={commit.date}>{formatDate(commit.date)}</time>
                        </dd>

                        <dt>Хеш</dt>
                        <dd>
                            <code>{commit.shortSha}</code>
                        </dd>
                    </dl>

                    <p className="modal__actions">
                        <a className="modal__link" href={commit.url}>
                            Відкрити на GitHub
                        </a>
                        <button className="button" type="button" onClick={onClose}>
                            Закрити
                        </button>
                    </p>
                </>
            )}
        </dialog>
    );
}
