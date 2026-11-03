import { useState } from 'react';
import { CommitFilters } from '../components/commits/CommitFilters.js';
import { CommitList } from '../components/commits/CommitList.js';
import { CommitModal } from '../components/commits/CommitModal.js';
import { LinksPanel } from '../components/layout/LinksPanel.js';
import { Page } from '../components/layout/Page.js';
import { Panel } from '../components/layout/Panel.js';
import { useCommits } from '../hooks/useCommits.js';
import type { Commit, CommitFilter } from '../types/commit.js';
import { ALL_COMMITS } from '../types/commit.js';

/* Стан піднято на рівень сторінки: обраний фільтр потрібен і кнопкам
   фільтра, і списку, а обраний коміт — і картці, і модальному вікну.
   Дочірні компоненти лише показують значення й повідомляють про дії. */
export function ActivityPage() {
    const { state, reload } = useCommits();
    const [activeFilter, setActiveFilter] = useState<CommitFilter>(ALL_COMMITS);
    const [selected, setSelected] = useState<Commit | null>(null);

    /* Набір фільтрів і видимий список обчислюються з даних під час рендеру,
       а не зберігаються окремим станом: так вони не можуть розійтися
       з самим списком. Кнопки будуються лише для типів, що є в даних. */
    const commits = state.status === 'ready' ? state.commits : [];
    const filters: CommitFilter[] = [ALL_COMMITS, ...new Set(commits.map((commit) => commit.type))];
    const visible =
        activeFilter === ALL_COMMITS
            ? commits
            : commits.filter((commit) => commit.type === activeFilter);

    function retry(): void {
        setActiveFilter(ALL_COMMITS);
        reload();
    }

    return (
        <Page
            title="Активність"
            sidebar={
                <>
                    <Panel title="Звідки дані">
                        <p className="panel__text">
                            Запит іде до публічного GitHub API без авторизації. Ліміт — шістдесят
                            запитів на годину з однієї адреси; при його перевищенні сторінка покаже
                            відповідне повідомлення.
                        </p>
                    </Panel>
                    <LinksPanel />
                </>
            }
        >
            <h1>Активність</h1>
            <p>
                Останні тридцять комітів репозиторію. Дані завантажуються під час відкриття сторінки
                з публічного GitHub API, тому список завжди показує поточний стан роботи.
            </p>

            {/* Один стан — один вигляд. Перевірка status звужує тип, тому
                message доступне лише в гілці помилки, а commits — у гілці
                готових даних. */}
            {state.status === 'loading' && <p className="state">Завантаження списку комітів…</p>}

            {state.status === 'error' && (
                <p className="state state--error">
                    <span>{state.message}</span>
                    <button className="button" type="button" onClick={retry}>
                        Спробувати ще раз
                    </button>
                </p>
            )}

            {state.status === 'ready' && (
                <>
                    <CommitFilters
                        filters={filters}
                        active={activeFilter}
                        onSelect={setActiveFilter}
                    />
                    <CommitList commits={visible} onOpen={setSelected} />
                </>
            )}

            <CommitModal
                commit={selected}
                onClose={() => {
                    setSelected(null);
                }}
            />
        </Page>
    );
}
