import type { ReactNode } from 'react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

interface PageProps {
    /** Назва сторінки для вкладки браузера; порожній рядок — головна. */
    readonly title: string;
    readonly sidebar: ReactNode;
    readonly children: ReactNode;
}

/* Спільна будова всіх сторінок: основний вміст і бічна панель. Раніше ця
   розмітка повторювалася в кожному HTML-файлі. */
export function Page({ title, sidebar, children }: PageProps) {
    useDocumentTitle(title);

    return (
        <>
            <main className="content" id="main">
                {children}
            </main>

            <aside className="sidebar" aria-label="Додаткова інформація">
                {sidebar}
            </aside>
        </>
    );
}
