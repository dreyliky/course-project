import type { ThemeMode } from '../../types/theme.js';
import { useTheme } from '../../hooks/useTheme.js';

const LABELS: Record<ThemeMode, string> = {
    system: 'як у системі',
    light: 'світла',
    dark: 'темна'
};

export function ThemeToggle() {
    const { mode, toggle } = useTheme();

    return (
        <button className="theme-toggle" type="button" onClick={toggle}>
            Тема: <span>{LABELS[mode]}</span>
        </button>
    );
}
