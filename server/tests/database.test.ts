import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import type { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, test } from 'node:test';
import { FEEDBACK_TOPICS, isFeedbackStatus, validateFeedbackInput } from '../../shared/feedback.js';
import { IN_MEMORY, openDatabase } from '../src/db/database.js';
import { migrate } from '../src/db/migrate.js';
import { seed, SEED_FEEDBACK } from '../src/db/seed.js';

/** Файли міграцій: кожен має застосуватися рівно один раз. */
const MIGRATION_FILES = readdirSync(new URL('../src/db/migrations/', import.meta.url)).filter(
    (file) => file.endsWith('.sql')
);

let db: DatabaseSync;

beforeEach(() => {
    db = openDatabase(IN_MEMORY);
});

const INSERT = `
    INSERT INTO feedback
        (id, name, email, phone, topic_id, message, status, created_at, updated_at)
    VALUES
        (:id, :name, :email, '', :topic, :message, :status, :now, :now)
`;

function insertRow(overrides: Record<string, string> = {}): void {
    db.prepare(INSERT).run({
        id: 'test-id',
        name: 'Ірина',
        email: 'iryna@example.com',
        topic: 'question',
        message: 'Достатньо довге повідомлення.',
        status: 'new',
        now: '2026-11-19T10:00:00.000Z',
        ...overrides
    });
}

/* Назву таблиці параметром не передати, тому тип дозволяє лише дві
   відомі назви — те саме правило, що й для сортування в сховищі. */
const COUNT_QUERIES = {
    feedback: 'SELECT count(*) AS count FROM feedback',
    migrations: 'SELECT count(*) AS count FROM migrations'
} as const;

function count(table: keyof typeof COUNT_QUERIES): number {
    const row = db.prepare(COUNT_QUERIES[table]).get();

    return Number(row?.count);
}

describe('міграції', () => {
    test('кожна застосовується рівно один раз', () => {
        assert.deepEqual(migrate(db), [], 'повторний запуск нічого не застосовує');
        assert.equal(count('migrations'), MIGRATION_FILES.length);
    });

    test('довідник тем збігається зі спільним кодом', () => {
        const rows = db.prepare('SELECT id, label FROM topics ORDER BY id').all();
        const expected = [...FEEDBACK_TOPICS]
            .map((topic) => ({ id: topic.value, label: topic.label }))
            .sort((a, b) => a.id.localeCompare(b.id));

        assert.deepEqual(
            rows.map((row) => ({ id: row.id, label: row.label })),
            expected
        );
    });
});

describe('обмеження схеми', () => {
    test('коректний рядок приймається', () => {
        insertRow();
        assert.equal(count('feedback'), 1);
    });

    test('зовнішній ключ не пускає неіснуючу тему', () => {
        assert.throws(() => {
            insertRow({ topic: 'weather' });
        }, /FOREIGN KEY/);
    });

    test('тему, на яку посилаються, не видалити', () => {
        insertRow();
        assert.throws(() => {
            db.prepare("DELETE FROM topics WHERE id = 'question'").run();
        }, /FOREIGN KEY/);
    });

    test('CHECK не пускає невідомий стан', () => {
        assert.throws(() => {
            insertRow({ status: 'archived' });
        }, /CHECK/);
    });

    test('CHECK не пускає закоротке імʼя й повідомлення', () => {
        assert.throws(() => {
            insertRow({ name: 'І' });
        }, /CHECK/);
        assert.throws(() => {
            insertRow({ message: 'мало' });
        }, /CHECK/);
    });

    test('ідентифікатор унікальний', () => {
        insertRow();
        assert.throws(() => {
            insertRow();
        }, /UNIQUE/);
    });
});

describe('початкові дані', () => {
    test('проходять ті самі правила, що й запити до API', () => {
        for (const record of SEED_FEEDBACK) {
            assert.deepEqual(validateFeedbackInput(record), {}, record.id);
            assert.ok(isFeedbackStatus(record.status));
        }
    });

    test('заповнюють порожню базу й не чіпають наявні дані', () => {
        assert.equal(seed(db), SEED_FEEDBACK.length);
        assert.equal(seed(db), 0);
        assert.equal(count('feedback'), SEED_FEEDBACK.length);
    });

    test('reset видаляє наявні записи й заповнює заново', () => {
        insertRow();
        assert.equal(seed(db, { reset: true }), SEED_FEEDBACK.length);
        assert.equal(count('feedback'), SEED_FEEDBACK.length);
    });
});
