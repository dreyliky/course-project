import type { CardContent } from '../../data/cards.js';
import { Card } from './Card.js';

interface CardGridProps {
    readonly cards: readonly CardContent[];
}

/* Ключ — стабільний ідентифікатор із даних, а не номер у масиві: за ключем
   React зіставляє елементи між рендерами, і при зміні порядку індекс
   приписав би стан однієї картки іншій. */
export function CardGrid({ cards }: CardGridProps) {
    return (
        <ul className="cards">
            {cards.map((card) => (
                <Card key={card.id} card={card} />
            ))}
        </ul>
    );
}
