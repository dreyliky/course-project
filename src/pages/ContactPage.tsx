import { FeedbackForm } from '../components/feedback/FeedbackForm.js';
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
                            Повідомлення надсилається на сервер API і зберігається в базі даних.
                            Сервер перевіряє ті самі правила, що й форма. Переглянути повідомлення
                            може лише адміністратор на сторінці «Повідомлення».
                        </p>
                    </Panel>
                    <LinksPanel />
                </>
            }
        >
            <h1>Зворотний звʼязок</h1>
            <p>
                Заповніть форму, щоб надіслати запитання або зауваження щодо проєкту. Поля,
                позначені зірочкою&nbsp;(*), обовʼязкові до заповнення. Помилку в полі видно одразу,
                щойно з нього перейти до наступного.
            </p>

            <FeedbackForm />
        </Page>
    );
}
