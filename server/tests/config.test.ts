import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hashPassword } from '../src/auth/password.js';
import { readConfig } from '../src/config.js';

const HASH = hashPassword('довгий-тестовий-пароль');

test('без змінних середовища діють типові значення', () => {
    assert.deepEqual(readConfig({}), {
        port: 3000,
        host: undefined,
        corsOrigin: null,
        isProduction: false,
        databasePath: 'data/feedback.sqlite',
        trustProxy: false,
        feedbackRateLimit: 10,
        admin: null
    });
});

test('значення беруться зі змінних середовища', () => {
    const config = readConfig({
        PORT: '8080',
        HOST: '127.0.0.1',
        CORS_ORIGIN: 'https://dreyliky.github.io',
        NODE_ENV: 'production',
        DATABASE_PATH: ':memory:',
        TRUST_PROXY: 'true',
        FEEDBACK_RATE_LIMIT: '3',
        ADMIN_USERNAME: 'admin',
        ADMIN_PASSWORD_HASH: HASH
    });

    assert.deepEqual(config, {
        port: 8080,
        host: '127.0.0.1',
        corsOrigin: 'https://dreyliky.github.io',
        isProduction: true,
        databasePath: ':memory:',
        trustProxy: true,
        feedbackRateLimit: 3,
        admin: { username: 'admin', passwordHash: HASH }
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

test('адміністратор задається обома змінними й коректним хешем', () => {
    assert.throws(() => readConfig({ ADMIN_USERNAME: 'admin' }), /ADMIN_PASSWORD_HASH/);
    assert.throws(() => readConfig({ ADMIN_PASSWORD_HASH: HASH }), /ADMIN_USERNAME/);
    assert.throws(
        () => readConfig({ ADMIN_USERNAME: 'admin', ADMIN_PASSWORD_HASH: 'пароль' }),
        /ADMIN_PASSWORD_HASH/
    );
});
