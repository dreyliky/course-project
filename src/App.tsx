import { Route, Routes } from 'react-router';
import { Layout } from './components/layout/Layout.js';
import { AboutPage } from './pages/AboutPage.js';
import { ActivityPage } from './pages/ActivityPage.js';
import { ContactPage } from './pages/ContactPage.js';
import { HomePage } from './pages/HomePage.js';
import { MessagesPage } from './pages/MessagesPage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';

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
