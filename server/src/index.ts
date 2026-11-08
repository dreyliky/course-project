/* Точка входу сервера. */

import { createApp } from './app.js';
import { readConfig } from './config.js';

let config;

try {
    config = readConfig();
} catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
}

const { port } = config;

createApp(config).listen(port, () => {
    console.log(`API слухає http://localhost:${String(port)}/api`);
});
