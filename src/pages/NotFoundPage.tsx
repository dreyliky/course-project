import { Link } from 'react-router';
import { LinksPanel } from '../components/layout/LinksPanel.js';
import { Page } from '../components/layout/Page.js';

export function NotFoundPage() {
    return (
        <Page title="Сторінку не знайдено" sidebar={<LinksPanel />}>
            <h1>Сторінку не знайдено</h1>
            <p>За цією адресою нічого немає. Можливо, посилання застаріло або в ньому помилка.</p>
            <Link className="button" to="/">
                На головну
            </Link>
        </Page>
    );
}
