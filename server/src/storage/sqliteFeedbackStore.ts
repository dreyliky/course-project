/* Сховище повідомлень у SQLite.

   Захист від SQL-ін'єкцій. Жодне значення від клієнта не потрапляє в
   текст запиту. Текст SQL складається лише з рядків, записаних у цьому
   файлі, а значення передаються окремо як параметри (:name, ?). База
   отримує їх уже після розбору запиту, тому рядок «'; DROP TABLE
   feedback; --» буде збережено як звичайний текст, а не виконано.

   Назви колонок і напрямок сортування параметрами передати не можна —
   параметр підставляє лише значення. Тому порядок вибирається зі
   словника ORDER_BY за ключем, який уже перевірила валідація, а сам
   ключ у SQL не потрапляє. */

import { randomUUID } from 'node:crypto';
import type { DatabaseSync, SQLInputValue, SQLOutputValue } from 'node:sqlite';
import type { Feedback, FeedbackData, FeedbackSort } from '../../../shared/feedback.js';
import { isFeedbackStatus } from '../../../shared/feedback.js';
import type { FeedbackStore } from './feedbackStore.js';

const COLUMNS = 'id, name, email, phone, topic_id, message, status, created_at, updated_at';

/* rowid — внутрішній номер рядка в SQLite. Він вирішує порядок записів,
   створених в одну й ту саму мілісекунду. */
const ORDER_BY: Record<FeedbackSort, string> = {
    newest: 'created_at DESC, rowid DESC',
    oldest: 'created_at ASC, rowid ASC'
};

type Row = Record<string, SQLOutputValue>;

function readText(row: Row, column: string): string {
    const value = row[column];

    if (typeof value !== 'string') {
        throw new Error(`Колонка ${column} містить не рядок`);
    }

    return value;
}

/* Рядок таблиці перетворюється на обʼєкт API: назви колонок у базі
   (topic_id, created_at) і полів у JSON (topic, createdAt) різні, бо
   кожна сторона дотримується своїх угод про іменування. */
function toFeedback(row: Row): Feedback {
    const status = readText(row, 'status');

    if (!isFeedbackStatus(status)) {
        throw new Error(`Невідомий стан у базі: ${status}`);
    }

    return {
        id: readText(row, 'id'),
        name: readText(row, 'name'),
        email: readText(row, 'email'),
        phone: readText(row, 'phone'),
        topic: readText(row, 'topic_id'),
        message: readText(row, 'message'),
        status,
        createdAt: readText(row, 'created_at'),
        updatedAt: readText(row, 'updated_at')
    };
}

/* Поля передаються поіменно: якби в даних опинилися id чи createdAt,
   вони не потрапили б у запит. */
function dataParams(data: FeedbackData): Record<string, SQLInputValue> {
    return {
        name: data.name,
        email: data.email,
        phone: data.phone,
        topic: data.topic,
        message: data.message,
        status: data.status
    };
}

export function createSqliteFeedbackStore(db: DatabaseSync): FeedbackStore {
    /* Запити готуються один раз під час створення сховища, а не на кожен
       виклик: база розбирає SQL лише раз. */
    const selectOne = db.prepare(`SELECT ${COLUMNS} FROM feedback WHERE id = :id`);
    const insert = db.prepare(`
        INSERT INTO feedback (${COLUMNS})
        VALUES (:id, :name, :email, :phone, :topic, :message, :status, :now, :now)
    `);
    const updateOne = db.prepare(`
        UPDATE feedback
        SET name = :name, email = :email, phone = :phone, topic_id = :topic,
            message = :message, status = :status, updated_at = :now
        WHERE id = :id
    `);
    const deleteOne = db.prepare('DELETE FROM feedback WHERE id = :id');

    function get(id: string): Feedback | undefined {
        const row = selectOne.get({ id });

        return row === undefined ? undefined : toFeedback(row);
    }

    return {
        list: ({ status, topic, sort }) => {
            /* Умови WHERE складаються з готових фрагментів цього файлу;
               значення фільтрів ідуть окремим масивом параметрів. */
            const conditions: string[] = [];
            const params: SQLInputValue[] = [];

            if (status !== undefined) {
                conditions.push('status = ?');
                params.push(status);
            }

            if (topic !== undefined) {
                conditions.push('topic_id = ?');
                params.push(topic);
            }

            const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

            return db
                .prepare(`SELECT ${COLUMNS} FROM feedback ${where} ORDER BY ${ORDER_BY[sort]}`)
                .all(...params)
                .map(toFeedback);
        },

        get,

        create: (input) => {
            const id = randomUUID();

            insert.run({
                ...dataParams({ ...input, status: 'new' }),
                id,
                now: new Date().toISOString()
            });

            /* Запис читається назад із бази: так відповідь показує саме те,
               що збережено, включно зі значеннями за замовчуванням. */
            const record = get(id);

            if (record === undefined) {
                throw new Error('Щойно створений запис не знайдено');
            }

            return record;
        },

        update: (id, data) => {
            const { changes } = updateOne.run({
                ...dataParams(data),
                id,
                now: new Date().toISOString()
            });

            return changes === 0 ? undefined : get(id);
        },

        remove: (id) => deleteOne.run({ id }).changes > 0
    };
}
