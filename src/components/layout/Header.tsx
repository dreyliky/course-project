import { Link, NavLink } from 'react-router';
import { NAV_ITEMS } from '../../data/navigation.js';
import { ThemeToggle } from './ThemeToggle.js';

export function Header() {
    return (
        <header className="header">
            <Link className="header__name" to="/">
                Курсовий проєкт
            </Link>

            {/* NavLink сам ставить aria-current="page" на посилання поточної
                сторінки, тому підсвічування в CSS працює як і раніше.
                end потрібен головній: інакше шлях «/» збігався б з усіма. */}
            <nav className="nav" aria-label="Основна навігація">
                {NAV_ITEMS.map((item) => (
                    <NavLink key={item.path} to={item.path} end={item.path === '/'}>
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <ThemeToggle />
        </header>
    );
}
