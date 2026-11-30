/* Етапи курсу. З цього списку будуються і план на сторінці «Про проєкт»,
   і панель «Стан робіт», тому статус змінюється в одному місці. */

export interface Stage {
    readonly id: string;
    readonly title: string;
    readonly done: boolean;
}

export const STAGES: readonly Stage[] = [
    { id: 'environment', title: 'Середовище і перша сторінка', done: true },
    { id: 'semantics', title: 'Семантика і форми', done: true },
    { id: 'layout', title: 'Flexbox і Grid', done: true },
    { id: 'design-system', title: 'Адаптивність і дизайн-система', done: true },
    { id: 'dom', title: 'JavaScript і DOM', done: true },
    { id: 'typescript', title: 'TypeScript і Vite', done: true },
    { id: 'react', title: 'Компонентний інтерфейс на React', done: true },
    { id: 'api', title: 'REST API на Express', done: true },
    { id: 'database', title: 'База даних і повний цикл даних', done: true },
    { id: 'deploy', title: 'Безпека, оптимізація й розгортання', done: true }
];
