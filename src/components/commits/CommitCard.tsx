import type { Commit } from '../../types/commit.js';
import { formatDate } from '../../utils/format.js';

interface CommitCardProps {
    readonly commit: Commit;
    readonly onOpen: (commit: Commit) => void;
}

/* Дані приходять ззовні, але вставляти їх як текст безпечно: React
   екранує все, що потрапляє в JSX, і чуже повідомлення коміту не стане
   розміткою. Раніше для цього доводилося стежити за textContent вручну. */
export function CommitCard({ commit, onOpen }: CommitCardProps) {
    return (
        <li className="commit">
            <span className="commit__type">{commit.type}</span>
            <h2 className="commit__title">{commit.title}</h2>
            <p className="commit__meta">
                <time dateTime={commit.date}>{formatDate(commit.date)}</time>
                <code>{commit.shortSha}</code>
            </p>
            <button
                className="commit__details"
                type="button"
                aria-label={`Подробиці коміту: ${commit.title}`}
                onClick={() => {
                    onOpen(commit);
                }}
            >
                Подробиці
            </button>
        </li>
    );
}
