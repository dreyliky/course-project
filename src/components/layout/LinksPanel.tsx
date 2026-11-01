import { Link, useLocation } from 'react-router';
import { NAV_ITEMS, REPOSITORY_URL } from '../../data/navigation.js';
import { Panel } from './Panel.js';

/* Посилання на інші сторінки. Поточну сторінку панель визначає сама за
   адресою, тому її не треба передавати ззовні з кожної сторінки. */
export function LinksPanel() {
    const { pathname } = useLocation();
    const others = NAV_ITEMS.filter((item) => item.path !== pathname);

    return (
        <Panel title="Посилання">
            <ul className="panel__list">
                <li>
                    <a href={REPOSITORY_URL}>Репозиторій на GitHub</a>
                </li>
                {others.map((item) => (
                    <li key={item.path}>
                        <Link to={item.path}>{item.label}</Link>
                    </li>
                ))}
            </ul>
        </Panel>
    );
}
