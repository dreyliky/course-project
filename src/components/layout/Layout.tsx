import { Outlet } from 'react-router';
import { Footer } from './Footer.js';
import { Header } from './Header.js';

/* Каркас, спільний для всіх маршрутів. Outlet — місце, куди маршрутизатор
   підставляє компонент поточної сторінки; шапка й підвал при переході
   не перемальовуються. */
export function Layout() {
    return (
        <>
            <a className="skip-link" href="#main">
                Перейти до основного вмісту
            </a>

            <Header />

            <div className="layout">
                <Outlet />
            </div>

            <Footer />
        </>
    );
}
