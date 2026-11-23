/* Спроби SQL-ін'єкцій через усі місця, де дані клієнта доходять до бази:
   тіло запиту, параметри рядка запиту й ідентифікатор у шляху. */

import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import type { Feedback } from '../../shared/feedback.js';
import type { TestServer } from './helpers.js';
import { startServer, VALID_INPUT } from './helpers.js';

const PAYLOAD = "Robert'); DROP TABLE feedback; --";

let server: TestServer;

/* Керувати повідомленнями може лише адміністратор; доступ без входу
   перевіряє auth.test.ts. */
beforeEach(async () => {
    server = await startServer();
    await server.login();
});

afterEach(async () => {
    await server.close();
});

test('рядок із SQL у полі зберігається як звичайний текст', async () => {
    const created = await server.request('POST', '/api/feedback', {
        ...VALID_INPUT,
        name: PAYLOAD,
        message: `${PAYLOAD} ${PAYLOAD}`
    });
    const record = (await created.json()) as Feedback;

    assert.equal(created.status, 201);
    assert.equal(record.name, PAYLOAD);

    /* Таблиця на місці, і в ній рівно один запис із тим самим текстом. */
    const list = (await (await server.request('GET', '/api/feedback')).json()) as {
        items: Feedback[];
    };

    assert.equal(list.items.length, 1);
    assert.equal(list.items[0]?.name, PAYLOAD);
});

test('умова в параметрі фільтра не розширює вибірку', async () => {
    await server.request('POST', '/api/feedback', VALID_INPUT);

    const response = await server.request(
        'GET',
        `/api/feedback?status=${encodeURIComponent("new' OR '1'='1")}`
    );

    assert.equal(response.status, 400);
});

test('назва колонки в параметрі сортування не потрапляє в запит', async () => {
    const response = await server.request(
        'GET',
        `/api/feedback?sort=${encodeURIComponent('name; DROP TABLE feedback')}`
    );

    assert.equal(response.status, 400);
});

test('умова в ідентифікаторі не повертає чужий запис', async () => {
    await server.request('POST', '/api/feedback', VALID_INPUT);

    const id = encodeURIComponent("' OR '1'='1");

    assert.equal((await server.request('GET', `/api/feedback/${id}`)).status, 404);
    assert.equal((await server.request('DELETE', `/api/feedback/${id}`)).status, 404);

    const list = (await (await server.request('GET', '/api/feedback')).json()) as {
        total: number;
    };

    assert.equal(list.total, 1, 'запис не видалено');
});
