import { Link } from 'react-router';
import { CardGrid } from '../components/common/CardGrid.js';
import { LinksPanel } from '../components/layout/LinksPanel.js';
import { Page } from '../components/layout/Page.js';
import { ProgressPanel } from '../components/layout/ProgressPanel.js';
import { STATUS_CARDS } from '../data/cards.js';

export function HomePage() {
    return (
        <Page
            title=""
            sidebar={
                <>
                    <ProgressPanel />
                    <LinksPanel />
                </>
            }
        >
            <section className="hero">
                <h1>Курсовий проєкт з вебтехнологій</h1>
                <p>
                    Репозиторій, у якому крок за кроком збирається навчальний вебпроєкт. Кожна
                    лабораторна робота додає до нього нову частину, не переписуючи того, що вже
                    зроблено.
                </p>
                <Link className="button" to="/about">
                    Детальніше про проєкт
                </Link>
            </section>

            <section>
                <h2>Поточний стан</h2>
                <p>З чого складається проєкт на цьому етапі:</p>
                <CardGrid cards={STATUS_CARDS} />
            </section>

            <section>
                <h2>Маєте запитання?</h2>
                <p>
                    Зауваження чи пропозиції щодо проєкту можна надіслати{' '}
                    <Link to="/contact">через форму зворотного звʼязку</Link>.
                </p>
            </section>
        </Page>
    );
}
