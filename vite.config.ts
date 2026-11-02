import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/* Проєкт розгортається за адресою вигляду https://<user>.github.io/course-project/,
   тому посилання на ресурси мають починатися з цього префікса. */
const BASE_PATH = '/course-project/';

export default defineConfig({
    base: BASE_PATH,
    /* Плагін перетворює JSX і вмикає швидке оновлення компонентів
       без втрати їхнього стану під час розробки. */
    plugins: [react()],
    build: {
        /* Застосунок односторінковий: є одна точка входу index.html, а
           сторінки перемикає маршрутизатор у браузері. */
        outDir: 'dist'
    }
});
