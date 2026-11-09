/* Збирання застосунку Express.

   Створення застосунку відокремлене від запуску: тести отримують готовий
   застосунок і самі вирішують, на якому порту його підняти. */

import express from 'express';
import type { Config } from './config.js';
import { cors } from './middleware/cors.js';
import { createFeedbackRouter } from './routes/feedback.js';
import type { FeedbackStore } from './storage/feedbackStore.js';
import { createFeedbackStore } from './storage/feedbackStore.js';

/** Межа розміру тіла запиту: повідомлення з форми вкладається з запасом. */
const BODY_LIMIT = '10kb';

/* Сховище передається ззовні: тести отримують порожнє й незалежне від
   інших тестів. */
export function createApp(
    config: Config,
    store: FeedbackStore = createFeedbackStore()
): express.Express {
    const app = express();

    /* Заголовок X-Powered-By лише підказує, на чому зроблено сервер. */
    app.disable('x-powered-by');

    app.use(cors(config.corsOrigin));
    app.use(express.json({ limit: BODY_LIMIT }));

    app.get('/api/health', (_request, response) => {
        response.json({ status: 'ok' });
    });

    app.use('/api/feedback', createFeedbackRouter(store));

    return app;
}
