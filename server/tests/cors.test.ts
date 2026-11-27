import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startServer } from './helpers.js';

const ORIGIN = 'https://178.62.35.87';

test('дозволена адреса отримує дозвіл і на cookie', async (t) => {
    const server = await startServer(undefined, { corsOrigin: ORIGIN });
    t.after(() => server.close());

    const response = await server.request('OPTIONS', '/api/feedback');

    assert.equal(response.status, 204);
    assert.equal(response.headers.get('access-control-allow-origin'), ORIGIN);
    assert.equal(response.headers.get('access-control-allow-credentials'), 'true');
});

test('без CORS_ORIGIN жодна інша адреса дозволу не отримує', async (t) => {
    const server = await startServer();
    t.after(() => server.close());

    const response = await server.request('GET', '/api/health');

    assert.equal(response.headers.get('access-control-allow-origin'), null);
    assert.equal(response.headers.get('access-control-allow-credentials'), null);
});
