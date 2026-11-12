import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFeedbackStore } from '../src/storage/feedbackStore.js';
import type { ErrorBody } from './helpers.js';
import { startServer } from './helpers.js';

/* Сховище, яке ламається: так перевіряється відповідь на помилку, якої
   маршрут не очікував. */
function brokenStore() {
    return {
        ...createFeedbackStore(),
        list: () => {
            throw new Error('диск недоступний');
        }
    };
}

test('несподівана помилка: 500 з причиною під час розробки', async (t) => {
    const server = await startServer(brokenStore(), { isProduction: false });
    t.after(() => server.close());
    t.mock.method(console, 'error', () => undefined);

    const response = await server.request('GET', '/api/feedback');
    const body = (await response.json()) as ErrorBody;

    assert.equal(response.status, 500);
    assert.equal(body.error.code, 'INTERNAL_ERROR');
    assert.match(body.error.message, /диск недоступний/);
});

test('несподівана помилка: у виробничому режимі причина прихована', async (t) => {
    const server = await startServer(brokenStore(), { isProduction: true });
    t.after(() => server.close());
    t.mock.method(console, 'error', () => undefined);

    const body = (await (await server.request('GET', '/api/feedback')).json()) as ErrorBody;

    assert.equal(body.error.message, 'Внутрішня помилка сервера.');
});
