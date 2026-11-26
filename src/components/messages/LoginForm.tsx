import type { FormEvent } from 'react';
import { useState } from 'react';
import { FormField } from '../feedback/FormField.js';

interface LoginFormProps {
    readonly onLogin: (username: string, password: string) => Promise<void>;
}

/* Форма входу адміністратора. Пароль живе лише в стані цієї форми до
   надсилання: після успішного входу компонент зникає разом зі станом. */
export function LoginForm({ onLogin }: LoginFormProps) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        setPending(true);
        setError(null);

        try {
            await onLogin(username.trim(), password);
        } catch (failure) {
            setError(failure instanceof Error ? failure.message : 'Не вдалося увійти.');
            setPassword('');
            setPending(false);
        }
    }

    return (
        <form
            className="form form--login"
            aria-busy={pending}
            onSubmit={(event) => {
                void handleSubmit(event);
            }}
        >
            {error !== null && (
                <p className="state state--error" role="alert">
                    {error}
                </p>
            )}

            <fieldset>
                <legend>Вхід адміністратора</legend>

                <FormField id="login-username" label="Імʼя користувача" required>
                    <input
                        id="login-username"
                        type="text"
                        autoComplete="username"
                        required
                        value={username}
                        onChange={(event) => {
                            setUsername(event.target.value);
                        }}
                    />
                </FormField>

                <FormField id="login-password" label="Пароль" required>
                    <input
                        id="login-password"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(event) => {
                            setPassword(event.target.value);
                        }}
                    />
                </FormField>

                <button className="button" type="submit" disabled={pending}>
                    {pending ? 'Вхід…' : 'Увійти'}
                </button>
            </fieldset>
        </form>
    );
}
