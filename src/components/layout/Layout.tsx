import { Suspense } from 'react';
import { Outlet } from 'react-router';
import { Footer } from './Footer.js';
import { Header } from './Header.js';

/* Каркас, спільний для всіх маршрутів. Outlet — місце, куди маршрутизатор
   підставляє компонент поточної сторінки; шапка й підвал при переході
   не перемальовуються.

   Suspense показує запасний вміст, поки завантажується файл сторінки
   (див. App.tsx). Він стоїть усередині каркаса, тож шапка лишається на
   місці, а замість сторінки на мить зʼявляється рядок стану. */
export function Layout() {
    return (
        <>
            <a className="skip-link" href="#main">
                Перейти до основного вмісту
            </a>

            <Header />

            <div className="layout">
                <Suspense
                    fallback={<p className="state layout__loading">Завантаження сторінки…</p>}
                >
                    <Outlet />
                </Suspense>
            </div>

            <Footer />
        </>
    );
}
