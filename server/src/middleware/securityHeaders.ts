import type { RequestHandler } from 'express';

/* Заголовки, які забороняють браузеру небезпечні дії з відповідями API.

   API повертає лише JSON, тому відповідь не має виконуватися як сторінка,
   вбудовуватися в чужий сайт чи підвантажувати будь-що. Заголовки
   статичних файлів клієнта задає вебсервер (deploy/nginx.conf). */
const HEADERS: Readonly<Record<string, string>> = {
    /* Не вгадувати тип вмісту: JSON не стане скриптом чи сторінкою. */
    'X-Content-Type-Options': 'nosniff',
    /* Відповідь не можна показати у фреймі на іншому сайті. */
    'X-Frame-Options': 'DENY',
    /* Відповідь API як документ не має права нічого завантажувати. */
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    /* Адреса запиту не передається іншим сайтам. */
    'Referrer-Policy': 'no-referrer',
    /* Дані з бази не мають осідати в проміжних кешах. */
    'Cache-Control': 'no-store'
};

export const securityHeaders: RequestHandler = (_request, response, next) => {
    response.set(HEADERS);
    next();
};
