import { CommitList } from '../components/commits/CommitList.js';
import { LinksPanel } from '../components/layout/LinksPanel.js';
import { Page } from '../components/layout/Page.js';
import { Panel } from '../components/layout/Panel.js';
import { useCommits } from '../hooks/useCommits.js';

export function ActivityPage() {
    const { state, reload } = useCommits();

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
                    <button className="button" type="button" onClick={reload}>
                        Спробувати ще раз
                    </button>
                </p>
            )}

            {state.status === 'ready' && <CommitList commits={state.commits} />}
        </Page>
    );
}
