import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/* На GitHub Pages сайт живе за адресою https://<user>.github.io/course-project/,
   тому посилання на ресурси мають починатися з цього префікса. На власному
   сервері сайт відкривається з кореня, і збірка для нього задає
   BASE_PATH=/ (див. deploy/deploy.sh). */
const BASE_PATH = process.env.BASE_PATH ?? '/course-project/';

export default defineConfig({
    base: BASE_PATH,
    /* Плагін перетворює JSX і вмикає швидке оновлення компонентів
       без втрати їхнього стану під час розробки. */
    plugins: [react()],
    /* Під час розробки клієнт і API працюють на різних портах. Проксі
       пересилає /api на сервер API, тож браузер бачить одну адресу, і
       налаштовувати CORS для розробки не потрібно. */
    server: {
        proxy: {
            '/api': 'http://localhost:3000'
        }
    },
    build: {
        /* Застосунок односторінковий: є одна точка входу index.html, а
           сторінки перемикає маршрутизатор у браузері. */
        outDir: 'dist',
        rollupOptions: {
            output: {
                /* React і маршрутизатор змінюються рідше, ніж код
                   застосунку, тому лежать в окремому файлі. Після нового
                   розгортання браузер завантажує заново лише змінений код,
                   а бібліотеки бере з кешу. */
                manualChunks(id) {
                    return id.includes('node_modules') ? 'vendor' : undefined;
                }
            }
        }
    }
});
