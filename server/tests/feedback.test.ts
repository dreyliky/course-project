import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, test } from 'node:test';
import type { Feedback } from '../../shared/feedback.js';
import type { ErrorBody, TestServer } from './helpers.js';
import { startServer, VALID_INPUT } from './helpers.js';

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

async function create(input: object = VALID_INPUT): Promise<Feedback> {
    const response = await server.request('POST', '/api/feedback', input);

    assert.equal(response.status, 201);

    return (await response.json()) as Feedback;
}

async function expectError(response: Response, status: number, code: string): Promise<ErrorBody> {
    assert.equal(response.status, status);

    const body = (await response.json()) as ErrorBody;

    assert.equal(body.error.code, code);
    assert.equal(typeof body.error.message, 'string');

    return body;
}

describe('POST /api/feedback', () => {
    test('створює повідомлення: 201, Location і стан new', async () => {
        const response = await server.request('POST', '/api/feedback', {
            ...VALID_INPUT,
            name: '  Ірина  '
        });
        const record = (await response.json()) as Feedback;

        assert.equal(response.status, 201);
        assert.equal(response.headers.get('location'), `/api/feedback/${record.id}`);
        assert.equal(record.status, 'new');
        assert.equal(record.name, 'Ірина', 'пробіли на краях прибираються');
        assert.equal(record.createdAt, record.updatedAt);
    });

    test('повертає всі помилки полів разом: 422', async () => {
        const response = await server.request('POST', '/api/feedback', {
            name: 'І',
            email: 'не адреса',
            topic: 'weather',
            message: 'мало'
        });
        const body = await expectError(response, 422, 'VALIDATION_ERROR');

        assert.deepEqual(Object.keys(body.error.details ?? {}).sort(), [
            'email',
            'message',
            'name',
            'topic'
        ]);
    });

    test('не приймає невідоме поле й поле не того типу', async () => {
        const response = await server.request('POST', '/api/feedback', {
            ...VALID_INPUT,
            phone: 380441234567,
            id: 'свій-ідентифікатор'
        });
        const body = await expectError(response, 422, 'VALIDATION_ERROR');

        assert.ok(body.error.details?.id);
        assert.ok(body.error.details?.phone);
    });

    test('зламаний JSON: 400', async () => {
        await expectError(
            await server.request('POST', '/api/feedback', '{"name":'),
            400,
            'INVALID_JSON'
        );
    });

    test('тіло-масив замість обʼєкта: 400', async () => {
        await expectError(await server.request('POST', '/api/feedback', []), 400, 'INVALID_BODY');
    });

    test('тіло не у форматі JSON: 415', async () => {
        await expectError(
            await server.request('POST', '/api/feedback', 'name=Ірина', 'text/plain'),
            415,
            'UNSUPPORTED_MEDIA_TYPE'
        );
    });
});

describe('GET /api/feedback', () => {
    test('повертає список і кількість', async () => {
        await create();
        await create({ ...VALID_INPUT, topic: 'issue' });

        const response = await server.request('GET', '/api/feedback');
        const body = (await response.json()) as { items: Feedback[]; total: number };

        assert.equal(response.status, 200);
        assert.equal(body.total, 2);
        assert.equal(body.items.length, 2);
    });

    test('фільтрує за темою та станом', async () => {
        await create();
        await create({ ...VALID_INPUT, topic: 'issue' });

        const response = await server.request('GET', '/api/feedback?topic=issue&status=new');
        const body = (await response.json()) as { items: Feedback[]; total: number };

        assert.equal(body.total, 1);
        assert.equal(body.items[0]?.topic, 'issue');
    });

    test('сортує спершу нові або спершу старі', async () => {
        const first = await create();
        const second = await create({ ...VALID_INPUT, topic: 'issue' });

        const newest = (await (await server.request('GET', '/api/feedback')).json()) as {
            items: Feedback[];
        };
        const oldest = (await (
            await server.request('GET', '/api/feedback?sort=oldest')
        ).json()) as { items: Feedback[] };

        assert.deepEqual(
            newest.items.map((item) => item.id),
            [second.id, first.id]
        );
        assert.deepEqual(
            oldest.items.map((item) => item.id),
            [first.id, second.id]
        );
    });

    test('невідоме значення фільтра: 400, а не порожній список', async () => {
        await expectError(
            await server.request('GET', '/api/feedback?status=archived'),
            400,
            'INVALID_QUERY'
        );
    });
});

describe('GET /api/feedback/:id', () => {
    test('повертає повідомлення', async () => {
        const record = await create();
        const response = await server.request('GET', `/api/feedback/${record.id}`);

        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), record);
    });

    test('неіснуючий ідентифікатор: 404', async () => {
        await expectError(await server.request('GET', '/api/feedback/nope'), 404, 'NOT_FOUND');
    });
});

describe('PUT /api/feedback/:id', () => {
    test('замінює всі поля', async () => {
        const record = await create();
        const response = await server.request('PUT', `/api/feedback/${record.id}`, {
            ...VALID_INPUT,
            phone: '',
            message: 'Питання вже неактуальне, дякую.',
            status: 'resolved'
        });
        const updated = (await response.json()) as Feedback;

        assert.equal(response.status, 200);
        assert.equal(updated.id, record.id);
        assert.equal(updated.phone, '');
        assert.equal(updated.status, 'resolved');
        assert.equal(updated.createdAt, record.createdAt);
    });

    test('без обовʼязкового поля: 422', async () => {
        const record = await create();
        const body = await expectError(
            await server.request('PUT', `/api/feedback/${record.id}`, VALID_INPUT),
            422,
            'VALIDATION_ERROR'
        );

        assert.ok(body.error.details?.status);
    });

    test('неіснуючий запис: 404 ще до перевірки тіла', async () => {
        await expectError(await server.request('PUT', '/api/feedback/nope', {}), 404, 'NOT_FOUND');
    });
});

describe('PATCH /api/feedback/:id', () => {
    test('змінює лише передані поля', async () => {
        const record = await create();
        const response = await server.request('PATCH', `/api/feedback/${record.id}`, {
            status: 'in-progress'
        });
        const updated = (await response.json()) as Feedback;

        assert.equal(response.status, 200);
        assert.equal(updated.status, 'in-progress');
        assert.equal(updated.message, record.message);
    });

    test('перевіряє результат злиття за тими самими правилами', async () => {
        const record = await create();
        const body = await expectError(
            await server.request('PATCH', `/api/feedback/${record.id}`, { message: 'мало' }),
            422,
            'VALIDATION_ERROR'
        );

        assert.ok(body.error.details?.message);
    });

    test('порожнє тіло: 422', async () => {
        const record = await create();

        await expectError(
            await server.request('PATCH', `/api/feedback/${record.id}`, {}),
            422,
            'VALIDATION_ERROR'
        );
    });
});

describe('DELETE /api/feedback/:id', () => {
    test('видаляє: 204, після чого запис недоступний', async () => {
        const record = await create();
        const response = await server.request('DELETE', `/api/feedback/${record.id}`);

        assert.equal(response.status, 204);
        assert.equal(await response.text(), '');
        await expectError(
            await server.request('GET', `/api/feedback/${record.id}`),
            404,
            'NOT_FOUND'
        );
    });

    test('повторне видалення: 404', async () => {
        await expectError(await server.request('DELETE', '/api/feedback/nope'), 404, 'NOT_FOUND');
    });
});

describe('інші відповіді', () => {
    test('невідомий маршрут: 404 у форматі JSON', async () => {
        await expectError(await server.request('GET', '/api/unknown'), 404, 'ROUTE_NOT_FOUND');
    });

    test('метод, якого шлях не підтримує: 405 із заголовком Allow', async () => {
        const response = await server.request('DELETE', '/api/feedback');

        assert.equal(response.headers.get('allow'), 'GET, POST');
        await expectError(response, 405, 'METHOD_NOT_ALLOWED');
    });

    test('перевірка стану сервера', async () => {
        const response = await server.request('GET', '/api/health');

        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), { status: 'ok' });
    });
});
