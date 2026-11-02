import { LinksPanel } from '../components/layout/LinksPanel.js';
import { Page } from '../components/layout/Page.js';
import { Panel } from '../components/layout/Panel.js';

export function ContactPage() {
    return (
        <Page
            title="Зворотний звʼязок"
            sidebar={
                <>
                    <Panel title="Як це працює">
                        <p className="panel__text">
                            Обробника на сервері поки немає: форма перевіряє заповнення на боці
                            браузера.
                        </p>
                    </Panel>
                    <LinksPanel />
                </>
            }
        >
            <h1>Зворотний звʼязок</h1>
            <p>
                Заповніть форму, щоб надіслати запитання або зауваження щодо проєкту. Поля,
                позначені зірочкою&nbsp;(*), обовʼязкові до заповнення — перед надсиланням браузер
                сам перевірить, чи все заповнено правильно.
            </p>

            <form className="form" action="#" method="post">
                <fieldset>
                    <legend>Контактні дані</legend>

                    <div className="form__row">
                        <p className="field">
                            <label htmlFor="name">
                                Імʼя <span className="required">*</span>
                            </label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                autoComplete="name"
                                required
                                minLength={2}
                                maxLength={60}
                                aria-describedby="name-hint"
                            />
                            <span className="hint" id="name-hint">
                                Від 2 до 60 символів.
                            </span>
                        </p>

                        <p className="field">
                            <label htmlFor="email">
                                Електронна пошта <span className="required">*</span>
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                maxLength={254}
                                aria-describedby="email-hint"
                            />
                            <span className="hint" id="email-hint">
                                Наприклад: student@example.com
                            </span>
                        </p>
                    </div>

                    <p className="field">
                        <label htmlFor="phone">Телефон</label>
                        <input
                            id="phone"
                            name="phone"
                            type="tel"
                            autoComplete="tel"
                            pattern="\+?[0-9 \-]{10,17}"
                            aria-describedby="phone-hint"
                        />
                        <span className="hint" id="phone-hint">
                            Необовʼязково. Формат: +380 44 123 4567
                        </span>
                    </p>
                </fieldset>

                <fieldset>
                    <legend>Повідомлення</legend>

                    <p className="field">
                        <label htmlFor="topic">
                            Тема <span className="required">*</span>
                        </label>
                        <select id="topic" name="topic" required>
                            <option value="">Оберіть тему зі списку</option>
                            <option value="question">Запитання щодо проєкту</option>
                            <option value="issue">Повідомити про помилку</option>
                            <option value="offer">Пропозиція</option>
                            <option value="other">Інше</option>
                        </select>
                    </p>

                    <p className="field">
                        <label htmlFor="message">
                            Текст повідомлення <span className="required">*</span>
                        </label>
                        <textarea
                            id="message"
                            name="message"
                            rows={6}
                            required
                            minLength={10}
                            maxLength={500}
                            aria-describedby="message-hint"
                        />
                        <span className="hint" id="message-hint">
                            Від 10 до 500 символів.
                        </span>
                    </p>
                </fieldset>

                <p className="field field--checkbox">
                    <input id="consent" name="consent" type="checkbox" required />
                    <label htmlFor="consent">
                        Погоджуюсь на обробку надісланих даних <span className="required">*</span>
                    </label>
                </p>

                <button className="button" type="submit">
                    Надіслати повідомлення
                </button>
            </form>
        </Page>
    );
}
