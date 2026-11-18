import type { FeedbackSort, FeedbackStatus, FeedbackTopic } from '../../../shared/feedback.js';
import {
    FEEDBACK_STATUS_LABELS,
    FEEDBACK_STATUSES,
    FEEDBACK_TOPICS
} from '../../../shared/feedback.js';
import type { FeedbackQuery } from '../../api/feedback.js';

interface MessageFiltersProps {
    readonly query: FeedbackQuery;
    readonly onChange: (query: FeedbackQuery) => void;
}

const SORT_LABELS: Record<FeedbackSort, string> = {
    newest: 'спершу нові',
    oldest: 'спершу старі'
};

/* Порожнє значення списку — «усі»: фільтр не задано. Значення, які
   приходять зі списку, вже належать до дозволених, тож перевірка тут —
   лише перетворення типу, а не захист: захищає сервер. */
export function MessageFilters({ query, onChange }: MessageFiltersProps) {
    return (
        <div className="toolbar" role="group" aria-label="Фільтри повідомлень">
            <p className="field">
                <label htmlFor="filter-status">Стан</label>
                <select
                    id="filter-status"
                    value={query.status ?? ''}
                    onChange={(event) => {
                        const value = event.target.value as FeedbackStatus | '';
                        onChange({ ...query, status: value === '' ? undefined : value });
                    }}
                >
                    <option value="">усі</option>
                    {FEEDBACK_STATUSES.map((status) => (
                        <option key={status} value={status}>
                            {FEEDBACK_STATUS_LABELS[status]}
                        </option>
                    ))}
                </select>
            </p>

            <p className="field">
                <label htmlFor="filter-topic">Тема</label>
                <select
                    id="filter-topic"
                    value={query.topic ?? ''}
                    onChange={(event) => {
                        const value = event.target.value as FeedbackTopic | '';
                        onChange({ ...query, topic: value === '' ? undefined : value });
                    }}
                >
                    <option value="">усі</option>
                    {FEEDBACK_TOPICS.map((topic) => (
                        <option key={topic.value} value={topic.value}>
                            {topic.label}
                        </option>
                    ))}
                </select>
            </p>

            <p className="field">
                <label htmlFor="filter-sort">Порядок</label>
                <select
                    id="filter-sort"
                    value={query.sort}
                    onChange={(event) => {
                        onChange({ ...query, sort: event.target.value as FeedbackSort });
                    }}
                >
                    {(Object.keys(SORT_LABELS) as FeedbackSort[]).map((sort) => (
                        <option key={sort} value={sort}>
                            {SORT_LABELS[sort]}
                        </option>
                    ))}
                </select>
            </p>
        </div>
    );
}
