/* Збирання застосунку Express.

   Створення застосунку відокремлене від запуску: тести отримують готовий
   застосунок і самі вирішують, на якому порту його підняти. */

import express from 'express';
import type { Config } from './config.js';
import { cors } from './middleware/cors.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import { rateLimit } from './middleware/rateLimit.js';
import { requireJson } from './middleware/requireJson.js';
import { securityHeaders } from './middleware/securityHeaders.js';
import { createFeedbackRouter } from './routes/feedback.js';
import type { FeedbackStore } from './storage/feedbackStore.js';

/** Межа розміру тіла запиту: повідомлення з форми вкладається з запасом. */
const BODY_LIMIT = '10kb';

/** Вікно, за яке рахуються повідомлення з однієї адреси: 15 хвилин. */
const FEEDBACK_WINDOW_MS = 15 * 60 * 1000;

/* Сховище передається ззовні: застосунок не відкриває базу сам, тож тести
   отримують власну порожню базу в памʼяті, незалежну від інших тестів. */
export function createApp(config: Config, store: FeedbackStore): express.Express {
    const app = express();

    /* Заголовок X-Powered-By лише підказує, на чому зроблено сервер. */
    app.disable('x-powered-by');

    /* За nginx усі запити приходять з адреси самого nginx. Довіра до
       локального проксі дозволяє взяти справжню адресу клієнта з
       X-Forwarded-For. Без проксі заголовок підробив би будь-хто, тому
       довіра вмикається лише змінною середовища. */
    if (config.trustProxy) {
        app.set('trust proxy', 'loopback');
    }

    /* Порядок має значення: middleware виконуються в тому порядку, в
       якому їх додано. Заголовки безпеки — першими, щоб їх мала будь-яка
       відповідь, зокрема з помилкою. */
    app.use(securityHeaders);
    app.use(cors(config.corsOrigin));
    app.use(requireJson);
    app.use(express.json({ limit: BODY_LIMIT }));

    app.get('/api/health', (_request, response) => {
        response.json({ status: 'ok' });
    });

    app.use(
        '/api/feedback',
        createFeedbackRouter(store, {
            submitLimit: rateLimit({
                limit: config.feedbackRateLimit,
                windowMs: FEEDBACK_WINDOW_MS,
                message: 'Забагато повідомлень з цієї адреси. Спробуйте пізніше.'
            })
        })
    );

    /* Після всіх маршрутів: спершу «маршруту немає», потім обробник, який
       перетворює будь-яку помилку на відповідь спільного формату. */
    app.use(notFound);
    app.use(errorHandler(config.isProduction));

    return app;
}
