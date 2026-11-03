import type { CommitFilter } from '../../types/commit.js';
import { ALL_COMMITS } from '../../types/commit.js';

interface CommitFiltersProps {
    readonly filters: readonly CommitFilter[];
    readonly active: CommitFilter;
    readonly onSelect: (filter: CommitFilter) => void;
}

/* Компонент не зберігає обраний фільтр сам: значення й обробник приходять
   від сторінки, бо від фільтра залежить і список, який рендериться поруч.
   Обраний фільтр позначено не лише кольором — aria-pressed озвучує
   зчитувач екрана. */
export function CommitFilters({ filters, active, onSelect }: CommitFiltersProps) {
    return (
        <div className="filters" role="group" aria-label="Фільтр за типом зміни">
            {filters.map((filter) => (
                <button
                    key={filter}
                    className="filter"
                    type="button"
                    aria-pressed={filter === active}
                    onClick={() => {
                        onSelect(filter);
                    }}
                >
                    {filter === ALL_COMMITS ? 'усі' : filter}
                </button>
            ))}
        </div>
    );
}
