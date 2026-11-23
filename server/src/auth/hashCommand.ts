/* Команда npm run auth:hash: читає пароль і друкує його хеш для
   змінної ADMIN_PASSWORD_HASH.

   Пароль читається зі стандартного входу, а не з аргументів: аргументи
   команди потрапляють в історію оболонки й видно в списку процесів. */

import { createInterface } from 'node:readline/promises';
import { hashPassword } from './password.js';

const MIN_LENGTH = 12;

const input = createInterface({ input: process.stdin, output: process.stderr });
const password = await input.question('Пароль адміністратора: ');

input.close();

if (password.length < MIN_LENGTH) {
    console.error(`Пароль має містити щонайменше ${String(MIN_LENGTH)} символів.`);
    process.exit(1);
}

console.log(hashPassword(password));
