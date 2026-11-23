/* Хешування пароля адміністратора.

   Пароль не зберігається ні в коді, ні в змінних середовища: там лежить
   лише хеш, отриманий командою npm run auth:hash. Використано scrypt з
   node:crypto — повільну функцію, яка вимагає багато памʼяті, тож перебір
   паролів за викраденим хешем коштує дорого. Випадкова сіль робить хеші
   однакових паролів різними. */

import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const PREFIX = 'scrypt';
const SALT_BYTES = 16;
const KEY_BYTES = 64;

/** Хеш у вигляді scrypt:<сіль hex>:<ключ hex>. */
export function hashPassword(password: string): string {
    const salt = randomBytes(SALT_BYTES);
    const key = scryptSync(password, salt, KEY_BYTES);

    return [PREFIX, salt.toString('hex'), key.toString('hex')].join(':');
}

export function isPasswordHash(value: string): boolean {
    return /^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$/.test(value);
}

/* timingSafeEqual порівнює за однаковий час незалежно від того, на
   якому байті значення розходяться. Звичайне === повертається на першій
   відмінності, і за часом відповіді можна підбирати значення по байту. */
export function verifyPassword(password: string, hash: string): boolean {
    const [prefix, salt, key] = hash.split(':');

    if (prefix !== PREFIX || salt === undefined || key === undefined) {
        return false;
    }

    const expected = Buffer.from(key, 'hex');
    const actual = scryptSync(password, Buffer.from(salt, 'hex'), expected.length);

    return timingSafeEqual(actual, expected);
}
