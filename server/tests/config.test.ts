import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readConfig } from '../src/config.js';

test('без змінних середовища діють типові значення', () => {
    assert.deepEqual(readConfig({}), {
        port: 3000,
        corsOrigin: null,
        isProduction: false,
        databasePath: 'data/feedback.sqlite',
        trustProxy: false,
        feedbackRateLimit: 10
    });
});

test('значення беруться зі змінних середовища', () => {
    const config = readConfig({
        PORT: '8080',
        CORS_ORIGIN: 'https://dreyliky.github.io',
        NODE_ENV: 'production',
        DATABASE_PATH: ':memory:',
        TRUST_PROXY: 'true',
        FEEDBACK_RATE_LIMIT: '3'
    });

    assert.deepEqual(config, {
        port: 8080,
        corsOrigin: 'https://dreyliky.github.io',
        isProduction: true,
        databasePath: ':memory:',
        trustProxy: true,
        feedbackRateLimit: 3
    });
});

test('хибний порт зупиняє запуск', () => {
    assert.throws(() => readConfig({ PORT: 'abc' }), /PORT/);
    assert.throws(() => readConfig({ PORT: '70000' }), /PORT/);
});

test('хибний ліміт повідомлень зупиняє запуск', () => {
    assert.throws(() => readConfig({ FEEDBACK_RATE_LIMIT: '0' }), /FEEDBACK_RATE_LIMIT/);
    assert.throws(() => readConfig({ FEEDBACK_RATE_LIMIT: 'багато' }), /FEEDBACK_RATE_LIMIT/);
});
