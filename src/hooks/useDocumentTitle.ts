import { useEffect } from 'react';

const SITE_TITLE = 'Курсовий проєкт';

/* Під час переходу між сторінками документ не перезавантажується, тому
   заголовок вкладки треба оновлювати самим. Без цього в історії браузера
   й у зчитувача екрана всі сторінки мали б однакову назву. */
export function useDocumentTitle(title: string): void {
    useEffect(() => {
        document.title = title === '' ? SITE_TITLE : `${title} — ${SITE_TITLE}`;
    }, [title]);
}
