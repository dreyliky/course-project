/* Початкові дані для розробки.

   Порожній список нічого не показує: ні фільтрів, ні станів, ні порядку.
   Набір нижче покриває всі теми й усі стани, а дати рознесено в часі.
   Ідентифікатори фіксовані, тож після повторного заповнення посилання на
   запис лишаються тими самими.

   Довідник тем сюди не входить: він частина схеми й заповнюється
   міграцією, бо без нього база не працює взагалі. */

import type { DatabaseSync } from 'node:sqlite';
import type { Feedback } from '../../../shared/feedback.js';

export const SEED_FEEDBACK: readonly Feedback[] = [
    {
        id: 'd42e74db-14a7-4c54-af66-776a4ae44108',
        name: 'Ірина Коваль',
        email: 'iryna.koval@example.com',
        phone: '+380 44 123 4567',
        topic: 'question',
        message: 'Чи буде темна тема і на мобільній версії сторінок?',
        status: 'resolved',
        createdAt: '2026-11-02T09:15:00.000Z',
        updatedAt: '2026-11-03T12:40:00.000Z'
    },
    {
        id: '66a672c3-b5ef-4344-bff9-baee2faa6bb5',
        name: 'Олег Бондар',
        email: 'oleh.bondar@example.com',
        phone: '',
        topic: 'issue',
        message: 'На сторінці активності фільтр не скидається після повторного завантаження.',
        status: 'in-progress',
        createdAt: '2026-11-04T16:02:00.000Z',
        updatedAt: '2026-11-05T08:10:00.000Z'
    },
    {
        id: '9518d244-842e-4663-9d92-45c161b0560a',
        name: 'Марія Шевчук',
        email: 'maria.shevchuk@example.com',
        phone: '',
        topic: 'offer',
        message: 'Було б зручно бачити на головній кількість комітів за тиждень.',
        status: 'new',
        createdAt: '2026-11-06T11:30:00.000Z',
        updatedAt: '2026-11-06T11:30:00.000Z'
    },
    {
        id: '742edb33-949f-495a-988b-4ccffad49895',
        name: 'Андрій Мельник',
        email: 'andrii.melnyk@example.com',
        phone: '+380 67 555 1212',
        topic: 'issue',
        message: 'Посилання з листа на сторінку «Про проєкт» відкривало помилку 404.',
        status: 'resolved',
        createdAt: '2026-11-07T07:45:00.000Z',
        updatedAt: '2026-11-07T19:20:00.000Z'
    },
    {
        id: '85fb7057-efba-4104-8b98-32caafae7bb0',
        name: 'Софія Ткаченко',
        email: 'sofia.tkachenko@example.com',
        phone: '',
        topic: 'question',
        message: 'Яку базу даних планується використати для повідомлень?',
        status: 'new',
        createdAt: '2026-11-09T13:05:00.000Z',
        updatedAt: '2026-11-09T13:05:00.000Z'
    },
    {
        id: 'a5bd2429-478d-4b05-bf38-e6b4ea3ee48d',
        name: 'Денис Литвин',
        email: 'denys.lytvyn@example.com',
        phone: '',
        topic: 'other',
        message: 'Дякую за відкритий репозиторій, звіти дуже допомагають розібратися.',
        status: 'resolved',
        createdAt: '2026-11-10T18:25:00.000Z',
        updatedAt: '2026-11-11T09:00:00.000Z'
    },
    {
        id: '7234647f-ea50-418b-9a15-ff7bc6d449ff',
        name: 'Катерина Поліщук',
        email: 'kateryna.polishchuk@example.com',
        phone: '+380 50 777 8899',
        topic: 'offer',
        message: 'Додайте, будь ласка, сортування повідомлень за датою.',
        status: 'in-progress',
        createdAt: '2026-11-12T10:50:00.000Z',
        updatedAt: '2026-11-13T15:35:00.000Z'
    },
    {
        id: 'c07de9d8-ea22-4682-8cb6-1373e60ba61e',
        name: 'Тарас Гнатюк',
        email: 'taras.hnatiuk@example.com',
        phone: '',
        topic: 'question',
        message: 'Чи можна запустити сервер API без встановлення окремої бази?',
        status: 'new',
        createdAt: '2026-11-13T17:10:00.000Z',
        updatedAt: '2026-11-13T17:10:00.000Z'
    }
];

/** Заповнює таблицю повідомлень; reset спершу видаляє наявні записи. */
export function seed(db: DatabaseSync, { reset = false } = {}): number {
    const insert = db.prepare(`
        INSERT INTO feedback
            (id, name, email, phone, topic_id, message, status, created_at, updated_at)
        VALUES
            (:id, :name, :email, :phone, :topic, :message, :status, :createdAt, :updatedAt)
    `);

    /* Усе в одній транзакції: або записано весь набір, або нічого. */
    db.exec('BEGIN');

    try {
        if (reset) {
            db.exec('DELETE FROM feedback');
        }

        const { count } = db.prepare('SELECT count(*) AS count FROM feedback').get() ?? {};

        /* Наявні дані не перезаписуються без явного прохання. */
        if (count !== 0) {
            db.exec('ROLLBACK');

            return 0;
        }

        for (const record of SEED_FEEDBACK) {
            insert.run({ ...record });
        }

        db.exec('COMMIT');
    } catch (error) {
        db.exec('ROLLBACK');
        throw error;
    }

    return SEED_FEEDBACK.length;
}
