import { CardGrid } from '../components/common/CardGrid.js';
import { LinksPanel } from '../components/layout/LinksPanel.js';
import { Page } from '../components/layout/Page.js';
import { ProgressPanel } from '../components/layout/ProgressPanel.js';
import { LAYOUT_CARDS, TECHNOLOGIES } from '../data/cards.js';
import { STAGES } from '../data/progress.js';

const DONE: readonly string[] = [
    'налаштовано Git, редактор коду та репозиторій на GitHub;',
    'форма зворотного звʼязку перевіряє поля під час заповнення;',
    'розкладку сторінок побудовано на Grid і Flexbox;',
    'кольори й розміри винесено в окремий файл токенів;',
    'додано темну тему й перевірено контраст за WCAG;',
    'історія змін завантажується з GitHub API;',
    'клієнтський код написано на TypeScript, сайт збирає Vite;',
    'інтерфейс побудовано з компонентів React;',
    'для повідомлень зворотного звʼязку зроблено REST API на Express;',
    'повідомлення зберігаються в базі SQLite й керуються зі сторінки «Повідомлення»;',
    'керування повідомленнями доступне лише адміністраторові після входу;',
    'застосунок розгорнуто на власному сервері за HTTPS, сторінки завантажуються частинами.'
];

export function AboutPage() {
    return (
        <Page
            title="Про проєкт"
            sidebar={
                <>
                    <ProgressPanel />
                    <LinksPanel />
                </>
            }
        >
            <h1>Про проєкт</h1>
            <p>
                Предметна область проєкту поки не зафіксована: лабораторні роботи присвячені
                середовищу, розмітці, доступності, розкладці та інструментам, тому наповнення
                сторінок описове. Структура закладається так, щоб тему можна було додати пізніше без
                переписування коду.
            </p>

            <section>
                <h2>Що зроблено</h2>
                {/* Рядки статичні й ніколи не переставляються, тому сам текст
                    може слугувати ключем. */}
                <ul>
                    {DONE.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>
            </section>

            <section>
                <h2>План розвитку</h2>
                <p>Етапи, через які проєкт проходить протягом курсу:</p>
                <ol>
                    {STAGES.map((stage) => (
                        <li key={stage.id}>
                            {stage.title}
                            {stage.done && <span className="status">виконано</span>}
                        </li>
                    ))}
                </ol>
            </section>

            <section>
                <h2>Як побудовано розкладку</h2>
                <CardGrid cards={LAYOUT_CARDS} />
            </section>

            <section>
                <h2>Технології</h2>
                <ul className="tags">
                    {TECHNOLOGIES.map((name) => (
                        <li className="tags__item" key={name}>
                            {name}
                        </li>
                    ))}
                </ul>
            </section>
        </Page>
    );
}
