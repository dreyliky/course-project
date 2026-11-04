/* Перевірка форми зворотного звʼязку.

   Чиста функція: отримує значення, повертає помилки й нічого не змінює.
   Її легко перевірити окремо від інтерфейсу, а компонент просто викликає
   її на кожному рендері. */

import type { FeedbackErrors, FeedbackValues } from '../types/feedback.js';

export const NAME_LENGTH = { min: 2, max: 60 } as const;
export const MESSAGE_LENGTH = { min: 10, max: 500 } as const;

/* Свідомо простий шаблон: повну адресу перевіряє лише лист із
   підтвердженням, тут досить відсіяти очевидні помилки набору. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9 -]{10,17}$/;

export function validateFeedback(values: FeedbackValues): FeedbackErrors {
    const errors: FeedbackErrors = {};
    const name = values.name.trim();
    const email = values.email.trim();
    const phone = values.phone.trim();
    const message = values.message.trim();

    if (name.length < NAME_LENGTH.min) {
        errors.name = `Імʼя має містити щонайменше ${String(NAME_LENGTH.min)} символи.`;
    }

    if (email === '') {
        errors.email = 'Вкажіть електронну пошту.';
    } else if (!EMAIL_PATTERN.test(email)) {
        errors.email = 'Адреса має вигляд name@example.com.';
    }

    /* Телефон необовʼязковий: перевіряється лише тоді, коли його ввели. */
    if (phone !== '' && !PHONE_PATTERN.test(phone)) {
        errors.phone = 'Телефон — від 10 до 17 цифр, пробілів чи дефісів, можна з + на початку.';
    }

    if (values.topic === '') {
        errors.topic = 'Оберіть тему зі списку.';
    }

    if (message.length < MESSAGE_LENGTH.min) {
        errors.message = `Повідомлення має містити щонайменше ${String(MESSAGE_LENGTH.min)} символів.`;
    }

    if (!values.consent) {
        errors.consent = 'Без згоди на обробку даних повідомлення не надіслати.';
    }

    return errors;
}
