/* Збирання застосунку Express.

   Створення застосунку відокремлене від запуску: тести отримують готовий
   застосунок і самі вирішують, на якому порту його підняти. */

import express from 'express';
import type { Config } from './config.js';
import { cors } from './middleware/cors.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import { requireJson } from './middleware/requireJson.js';
import { securityHeaders } from './middleware/securityHeaders.js';
import { createFeedbackRouter } from './routes/feedback.js';
import type { FeedbackStore } from './storage/feedbackStore.js';

/** Межа розміру тіла запиту: повідомлення з форми вкладається з запасом. */
const BODY_LIMIT = '10kb';

/* Сховище передається ззовні: застосунок не відкриває базу сам, тож тести
   отримують власну порожню базу в памʼяті, незалежну від інших тестів. */
export function createApp(config: Config, store: FeedbackStore): express.Express {
    const app = express();

    /* Заголовок X-Powered-By лише підказує, на чому зроблено сервер. */
    app.disable('x-powered-by');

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

    app.use('/api/feedback', createFeedbackRouter(store));

    /* Після всіх маршрутів: спершу «маршруту немає», потім обробник, який
       перетворює будь-яку помилку на відповідь спільного формату. */
    app.use(notFound);
    app.use(errorHandler(config.isProduction));

    return app;
}
