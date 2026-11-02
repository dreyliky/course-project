import type { Commit } from '../../types/commit.js';
import { CommitCard } from './CommitCard.js';

interface CommitListProps {
    readonly commits: readonly Commit[];
}

/* Ключ — хеш коміту: він унікальний і не змінюється між завантаженнями. */
export function CommitList({ commits }: CommitListProps) {
    return (
        <ul className="commits">
            {commits.map((commit) => (
                <CommitCard key={commit.sha} commit={commit} />
            ))}
        </ul>
    );
}
