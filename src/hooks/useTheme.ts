/* Тема оформлення: системна → світла → темна.

   Обраний режим — це стан, а атрибут на html і запис у сховищі — його
   наслідки. Тому вони оновлюються в ефекті після зміни стану, а не
   вручну в обробнику кліку. */

import { useEffect, useState } from 'react';
import type { ThemeMode } from '../types/theme.js';
import { isThemeMode, THEME_MODES } from '../types/theme.js';

export const THEME_STORAGE_KEY = 'course-project-theme';

/* Сховище може бути недоступним: приватний режим, заборонені дані сайту.
   У такому разі перемикач працює, просто вибір не переживе перезавантаження. */
function readMode(): ThemeMode {
    try {
        const saved: unknown = localStorage.getItem(THEME_STORAGE_KEY);

        return isThemeMode(saved) ? saved : 'system';
    } catch {
        return 'system';
    }
}

function saveMode(mode: ThemeMode): void {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
        /* мовчки: незбережений вибір не ламає сторінку */
    }
}

/* Системна тема — це відсутність атрибута: далі вирішує медіазапит у CSS. */
function applyMode(mode: ThemeMode): void {
    if (mode === 'system') {
        document.documentElement.removeAttribute('data-theme');
    } else {
        document.documentElement.dataset.theme = mode;
    }
}

function nextMode(mode: ThemeMode): ThemeMode {
    return THEME_MODES[(THEME_MODES.indexOf(mode) + 1) % THEME_MODES.length] ?? 'system';
}

export function useTheme(): { readonly mode: ThemeMode; readonly toggle: () => void } {
    /* Функція замість значення: сховище читається лише під час першого
       рендеру, а не на кожному. */
    const [mode, setMode] = useState<ThemeMode>(readMode);

    useEffect(() => {
        applyMode(mode);
        saveMode(mode);
    }, [mode]);

    return {
        mode,
        toggle: () => {
            setMode(nextMode);
        }
    };
}
