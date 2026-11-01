import type { ReactNode } from 'react';

interface PanelProps {
    readonly title: string;
    readonly children: ReactNode;
}

/** Блок бічної панелі із заголовком. */
export function Panel({ title, children }: PanelProps) {
    return (
        <section className="panel">
            <h2 className="panel__title">{title}</h2>
            {children}
        </section>
    );
}
