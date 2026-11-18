/* Пункти основної навігації. Шапка й панель посилань будуються з цього
   списку, тому нова сторінка додається в одному місці. */

export interface NavItem {
    readonly path: string;
    readonly label: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
    { path: '/', label: 'Головна' },
    { path: '/about', label: 'Про проєкт' },
    { path: '/activity', label: 'Активність' },
    { path: '/contact', label: 'Зворотний звʼязок' },
    { path: '/messages', label: 'Повідомлення' }
];

export const REPOSITORY_URL = 'https://github.com/dreyliky/course-project';
