/* Точка входу застосунку. */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './App.js';

const container = document.getElementById('root');

if (container === null) {
    throw new Error('Не знайдено елемент #root для монтування застосунку');
}

/* basename — підкаталог, у якому опубліковано сайт. Vite підставляє його
   з параметра base, тож адреса задана лише в vite.config.ts.
   StrictMode у режимі розробки навмисно запускає ефекти двічі, щоб
   вчасно показати ті, що не прибирають за собою. */
createRoot(container).render(
    <StrictMode>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
            <App />
        </BrowserRouter>
    </StrictMode>
);
