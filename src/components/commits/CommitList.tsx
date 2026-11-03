import type { Commit } from '../../types/commit.js';
import { CommitCard } from './CommitCard.js';

interface CommitListProps {
    readonly commits: readonly Commit[];
    readonly onOpen: (commit: Commit) => void;
}

/* Ключ — хеш коміту: він унікальний і не змінюється між завантаженнями
   чи перемиканнями фільтра. */
export function CommitList({ commits, onOpen }: CommitListProps) {
    if (commits.length === 0) {
        return <p className="state">За обраним типом комітів немає.</p>;
    }

    return (
        <ul className="commits">
            {commits.map((commit) => (
                <CommitCard key={commit.sha} commit={commit} onOpen={onOpen} />
            ))}
        </ul>
    );
}
