import { LinksPanel } from '../components/layout/LinksPanel.js';
import { Page } from '../components/layout/Page.js';
import { Panel } from '../components/layout/Panel.js';
import { LoginForm } from '../components/messages/LoginForm.js';
import { MessagesBoard } from '../components/messages/MessagesBoard.js';
import { useSession } from '../hooks/useSession.js';

/* У повідомленнях є імена, адреси й телефони людей, тому сторінка
   показує їх лише адміністраторові після входу. */
export function MessagesPage() {
    const { state, login, logout, expire } = useSession();

    return (
        <Page
            title="Повідомлення"
            sidebar={
                <>
                    <Panel title="Звідки дані">
                        <p className="panel__text">
                            Список читається з бази даних через власний API. Переглядати, змінювати
                            й видаляти повідомлення може лише адміністратор; сесія діє 8 годин.
                        </p>
                    </Panel>
                    <LinksPanel />
                </>
            }
        >
            <h1>Повідомлення</h1>
            <p>
                Повідомлення, надіслані через форму зворотного звʼязку. Тут можна відфільтрувати їх,
                позначити стан опрацювання або видалити.
            </p>

            {state.status === 'checking' && <p className="state">Перевірка входу…</p>}

            {state.status === 'error' && (
                <p className="state state--error" role="alert">
                    {state.message}
                </p>
            )}

            {state.status === 'guest' && <LoginForm onLogin={login} />}

            {state.status === 'admin' && (
                <>
                    <p className="session">
                        <span>
                            Ви увійшли як <strong>{state.username}</strong>.
                        </span>
                        <button
                            className="filter"
                            type="button"
                            onClick={() => {
                                void logout();
                            }}
                        >
                            Вийти
                        </button>
                    </p>
                    <MessagesBoard onUnauthorized={expire} />
                </>
            )}
        </Page>
    );
}
