import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
    { ignores: ['dist/**', 'node_modules/**'] },
    js.configs.recommended,
    /* Набір правил, які спираються на типи: вони ловлять те, чого не видно
       з самого тексту, наприклад забутий await або порівняння непорівнюваних
       значень. */
    tseslint.configs.recommendedTypeChecked,
    tseslint.configs.stylisticTypeChecked,
    /* Правила хуків: виклик лише на верхньому рівні компонента і повний
       список залежностей у useEffect. Порушення першого ламає порядок
       стану між рендерами, другого — дає застарілі значення. */
    reactHooks.configs.flat['recommended-latest'],
    {
        languageOptions: {
            globals: globals.browser,
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname
            }
        }
    },
    /* Сервер виконується в Node.js: там інший набір глобальних змінних,
       ніж у браузері. */
    {
        files: ['server/**/*.ts'],
        languageOptions: { globals: globals.node }
    },
    /* test і describe з node:test повертають проміс, але чекати на нього
       не треба: за ним стежить сам виконавець тестів. Правило лишається
       ввімкненим для всього іншого. */
    {
        files: ['server/tests/**/*.ts'],
        rules: {
            '@typescript-eslint/no-floating-promises': [
                'error',
                {
                    allowForKnownSafeCalls: [
                        { from: 'package', package: 'node:test', name: ['test', 'describe'] }
                    ]
                }
            ]
        }
    },
    /* Конфігураційні файли на JavaScript не входять у tsconfig, тому
       правила, що спираються на типи, до них не застосовуються. */
    {
        files: ['**/*.js'],
        extends: [tseslint.configs.disableTypeChecked]
    },
    /* Prettier має лишатися єдиним, хто вирішує питання форматування,
       тому конфліктні правила ESLint вимикаються останніми. */
    prettier
);
