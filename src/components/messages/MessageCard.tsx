import { useState } from 'react';
import type { Feedback, FeedbackStatus } from '../../../shared/feedback.js';
import {
    FEEDBACK_STATUS_LABELS,
    FEEDBACK_STATUSES,
    isFeedbackStatus,
    topicLabel
} from '../../../shared/feedback.js';
import { deleteFeedback, updateFeedbackStatus } from '../../api/feedback.js';
import { formatDate } from '../../utils/format.js';

interface MessageCardProps {
    readonly record: Feedback;
    readonly onUpdated: (record: Feedback) => void;
    readonly onDeleted: (id: string) => void;
}

/* Стан «запит у дорозі» й помилка належать саме цій картці: інші картки
   про них знати не повинні, тому вони не підняті вище. Сторінці картка
   повідомляє лише результат — змінений запис або видалений id. */
export function MessageCard({ record, onUpdated, onDeleted }: MessageCardProps) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function run(action: () => Promise<void>): Promise<void> {
        setBusy(true);
        setError(null);

        try {
            await action();
        } catch (failure) {
            setError(failure instanceof Error ? failure.message : 'Дію не виконано.');
        } finally {
            setBusy(false);
        }
    }

    function changeStatus(status: FeedbackStatus): void {
        void run(async () => {
            onUpdated(await updateFeedbackStatus(record.id, status));
        });
    }

    function remove(): void {
        /* Видалення незворотне, тому перед ним — підтвердження. */
        if (!window.confirm(`Видалити повідомлення від «${record.name}»?`)) {
            return;
        }

        void run(async () => {
            await deleteFeedback(record.id);
            onDeleted(record.id);
        });
    }

    const statusId = `status-${record.id}`;

    return (
        <li className="message" aria-busy={busy}>
            <p className="message__meta">
                <span className="commit__type">{topicLabel(record.topic)}</span>
                <time dateTime={record.createdAt}>{formatDate(record.createdAt)}</time>
            </p>

            <h2 className="message__author">{record.name}</h2>
            <p className="message__contacts">
                <a href={`mailto:${record.email}`}>{record.email}</a>
                {record.phone !== '' && <span>{record.phone}</span>}
            </p>

            <p className="message__text">{record.message}</p>

            <div className="message__actions">
                <label htmlFor={statusId}>Стан</label>
                <select
                    id={statusId}
                    value={record.status}
                    disabled={busy}
                    onChange={(event) => {
                        const { value } = event.target;

                        if (isFeedbackStatus(value)) {
                            changeStatus(value);
                        }
                    }}
                >
                    {FEEDBACK_STATUSES.map((status) => (
                        <option key={status} value={status}>
                            {FEEDBACK_STATUS_LABELS[status]}
                        </option>
                    ))}
                </select>

                <button className="message__delete" type="button" disabled={busy} onClick={remove}>
                    Видалити
                </button>
            </div>

            {error !== null && (
                <p className="field__error" role="alert">
                    {error}
                </p>
            )}
        </li>
    );
}
