import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, test } from 'node:test';
import { hashPassword, verifyPassword } from '../src/auth/password.js';
import { createSqliteSessionStore } from '../src/auth/sessionStore.js';
import { IN_MEMORY, openDatabase } from '../src/db/database.js';
import type { ErrorBody, TestServer } from './helpers.js';
import { startServer, TEST_ADMIN, VALID_INPUT } from './helpers.js';

let server: TestServer;

beforeEach(async () => {
    server = await startServer();
});

afterEach(async () => {
    await server.close();
});

async function expectError(response: Response, status: number, code: string): Promise<void> {
    assert.equal(response.status, status);
    assert.equal(((await response.json()) as ErrorBody).error.code, code);
}

describe('пароль', () => {
    test('хеш перевіряється лише тим самим паролем', () => {
        const hash = hashPassword('правильний-пароль');

        assert.ok(verifyPassword('правильний-пароль', hash));
        assert.ok(!verifyPassword('неправильний-пароль', hash));
    });

    test('однакові паролі дають різні хеші завдяки солі', () => {
        assert.notEqual(hashPassword('той-самий-пароль'), hashPassword('той-самий-пароль'));
    });
});

describe('сесії', () => {
    test('у базі зберігається хеш, а не сам токен', () => {
        const db = openDatabase(IN_MEMORY);
        const { token } = createSqliteSessionStore(db).create('admin', 60_000);
        const row = db.prepare('SELECT token_hash FROM sessions').get();

        assert.notEqual(row?.token_hash, token);
        assert.equal(String(row?.token_hash).length, 64);
    });

    test('прострочена сесія не діє', () => {
        let now = new Date('2026-11-24T10:00:00Z');
        const sessions = createSqliteSessionStore(openDatabase(IN_MEMORY), () => now);
        const { token } = sessions.create('admin', 60_000);

        assert.equal(sessions.find(token)?.username, 'admin');

        now = new Date('2026-11-24T10:01:00Z');
        assert.equal(sessions.find(token), undefined);
    });
});

describe('керування повідомленнями без входу', () => {
    test('надіслати повідомлення може будь-хто', async () => {
        const response = await server.request('POST', '/api/feedback', VALID_INPUT);

        assert.equal(response.status, 201);
    });

    test('список, зміна й видалення: 401', async () => {
        const id = '00000000-0000-4000-8000-000000000000';

        await expectError(await server.request('GET', '/api/feedback'), 401, 'UNAUTHORIZED');
        await expectError(await server.request('GET', `/api/feedback/${id}`), 401, 'UNAUTHORIZED');
        await expectError(
            await server.request('PATCH', `/api/feedback/${id}`, { status: 'resolved' }),
            401,
            'UNAUTHORIZED'
        );
        await expectError(
            await server.request('DELETE', `/api/feedback/${id}`),
            401,
            'UNAUTHORIZED'
        );
    });
});

describe('POST /api/auth/login', () => {
    test('правильний пароль: cookie з HttpOnly і SameSite=Strict', async () => {
        const response = await server.request('POST', '/api/auth/login', TEST_ADMIN);
        const cookie = response.headers.get('set-cookie') ?? '';

        assert.equal(response.status, 200);
        assert.match(cookie, /^session=[\w-]{43};/);
        assert.match(cookie, /HttpOnly/);
        assert.match(cookie, /SameSite=Strict/);
        assert.match(cookie, /Path=\/api/);
    });

    test('хибне імʼя й хибний пароль дають однакову відповідь', async () => {
        const wrongName = await server.request('POST', '/api/auth/login', {
            ...TEST_ADMIN,
            username: 'root'
        });
        const wrongPassword = await server.request('POST', '/api/auth/login', {
            ...TEST_ADMIN,
            password: 'не-той-пароль'
        });

        assert.equal(wrongName.status, 401);
        assert.equal(wrongPassword.status, 401);
        assert.deepEqual(await wrongName.json(), await wrongPassword.json());
        assert.equal(wrongPassword.headers.get('set-cookie'), null);
    });

    test('тіло без полів: 400', async () => {
        await expectError(
            await server.request('POST', '/api/auth/login', { username: 'admin' }),
            400,
            'INVALID_BODY'
        );
    });

    test('після пʼяти спроб з однієї адреси: 429 і Retry-After', async () => {
        for (let attempt = 0; attempt < 5; attempt += 1) {
            const response = await server.request('POST', '/api/auth/login', {
                ...TEST_ADMIN,
                password: 'перебір'
            });

            assert.equal(response.status, 401);
        }

        const blocked = await server.request('POST', '/api/auth/login', TEST_ADMIN);

        await expectError(blocked, 429, 'TOO_MANY_REQUESTS');
        assert.ok(Number(blocked.headers.get('retry-after')) > 0);
    });

    test('вхід вимкнено, якщо адміністратора не задано', async () => {
        const closed = await startServer(undefined, { admin: null });

        try {
            await expectError(
                await closed.request('POST', '/api/auth/login', TEST_ADMIN),
                401,
                'INVALID_CREDENTIALS'
            );
        } finally {
            await closed.close();
        }
    });
});

describe('сесія після входу', () => {
    test('дає доступ до списку й повертає імʼя', async () => {
        await server.login();

        const session = await server.request('GET', '/api/auth/session');

        assert.equal(session.status, 200);
        assert.deepEqual(await session.json(), { username: TEST_ADMIN.username });
        assert.equal((await server.request('GET', '/api/feedback')).status, 200);
    });

    test('після виходу токен більше не діє', async () => {
        await server.login();

        /* Тіло {} потрібне: усі POST приймаються лише як JSON. */
        assert.equal((await server.request('POST', '/api/auth/logout', {})).status, 204);
        await expectError(await server.request('GET', '/api/feedback'), 401, 'UNAUTHORIZED');
    });
});

describe('захист відповідей', () => {
    test('заголовки безпеки є навіть у відповіді з помилкою', async () => {
        const response = await server.request('GET', '/api/missing');

        assert.equal(response.status, 404);
        assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
        assert.equal(response.headers.get('x-frame-options'), 'DENY');
        assert.equal(response.headers.get('cache-control'), 'no-store');
        assert.match(response.headers.get('content-security-policy') ?? '', /default-src 'none'/);
    });

    test('ліміт повідомлень з однієї адреси', async () => {
        const limited = await startServer(undefined, { feedbackRateLimit: 2 });

        try {
            for (let count = 0; count < 2; count += 1) {
                assert.equal(
                    (await limited.request('POST', '/api/feedback', VALID_INPUT)).status,
                    201
                );
            }

            await expectError(
                await limited.request('POST', '/api/feedback', VALID_INPUT),
                429,
                'TOO_MANY_REQUESTS'
            );
        } finally {
            await limited.close();
        }
    });
});
