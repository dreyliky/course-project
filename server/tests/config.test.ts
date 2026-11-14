import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readConfig } from '../src/config.js';

test('без змінних середовища діють типові значення', () => {
    assert.deepEqual(readConfig({}), {
        port: 3000,
        corsOrigin: null,
        isProduction: false,
        databasePath: 'data/feedback.sqlite'
    });
});

test('значення беруться зі змінних середовища', () => {
    const config = readConfig({
        PORT: '8080',
        CORS_ORIGIN: 'https://dreyliky.github.io',
        NODE_ENV: 'production',
        DATABASE_PATH: ':memory:'
    });

    assert.deepEqual(config, {
        port: 8080,
        corsOrigin: 'https://dreyliky.github.io',
        isProduction: true,
        databasePath: ':memory:'
    });
});

test('хибний порт зупиняє запуск', () => {
    assert.throws(() => readConfig({ PORT: 'abc' }), /PORT/);
    assert.throws(() => readConfig({ PORT: '70000' }), /PORT/);
});
