import { lazy } from 'react';
import { Route, Routes } from 'react-router';
import { Layout } from './components/layout/Layout.js';
import { HomePage } from './pages/HomePage.js';

/* Головна сторінка входить в основний файл: з неї починає більшість
   відвідувачів. Решта сторінок завантажується окремими файлами лише тоді,
   коли на них переходять: форма, список комітів і керування
   повідомленнями не потрібні, щоб показати головну.

   lazy() чекає модуль з експортом за замовчуванням, а сторінки
   експортуються за назвою, тож назва перекладається в default. */
const AboutPage = lazy(() =>
    import('./pages/AboutPage.js').then((module) => ({ default: module.AboutPage }))
);
const ActivityPage = lazy(() =>
    import('./pages/ActivityPage.js').then((module) => ({ default: module.ActivityPage }))
);
const ContactPage = lazy(() =>
    import('./pages/ContactPage.js').then((module) => ({ default: module.ContactPage }))
);
const MessagesPage = lazy(() =>
    import('./pages/MessagesPage.js').then((module) => ({ default: module.MessagesPage }))
);
const NotFoundPage = lazy(() =>
    import('./pages/NotFoundPage.js').then((module) => ({ default: module.NotFoundPage }))
);

/* Карта маршрутів. Усі сторінки вкладені в Layout, тому шапка й підвал
   спільні; «*» ловить будь-яку адресу, для якої сторінки немає. */
export function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="about" element={<AboutPage />} />
                <Route path="activity" element={<ActivityPage />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="messages" element={<MessagesPage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}
