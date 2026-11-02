import { Link } from 'react-router';
import type { CardContent } from '../../data/cards.js';

interface CardProps {
    readonly card: CardContent;
}

export function Card({ card }: CardProps) {
    return (
        <li className="card">
            <h3 className="card__title">{card.title}</h3>
            <p className="card__text">{card.text}</p>
            {card.link !== undefined && (
                <Link className="card__link" to={card.link.to}>
                    {card.link.label}
                </Link>
            )}
        </li>
    );
}
