/// <reference types="vite/client" />

/* Змінні середовища клієнта. Vite вбудовує в збірку лише ті, що
   починаються з VITE_, тому секретів тут бути не може. */
interface ImportMetaEnv {
    /** Адреса API; без неї запити йдуть на /api того самого сервера. */
    readonly VITE_API_URL?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
