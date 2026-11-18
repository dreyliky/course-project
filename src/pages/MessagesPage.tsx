import { useSearchParams } from 'react-router';
import type { Feedback } from '../../shared/feedback.js';
import { isFeedbackSort, isFeedbackStatus, isFeedbackTopic } from '../../shared/feedback.js';
import type { FeedbackQuery } from '../api/feedback.js';
import { LinksPanel } from '../components/layout/LinksPanel.js';
import { Page } from '../components/layout/Page.js';
import { Panel } from '../components/layout/Panel.js';
import { MessageCard } from '../components/messages/MessageCard.js';
import { MessageFilters } from '../components/messages/MessageFilters.js';
import { useFeedbackList } from '../hooks/useFeedbackList.js';

/* Фільтри зберігаються в адресі сторінки (?status=new&topic=issue), а не
   в useState. Так вибір переживає оновлення сторінки, ним можна
   поділитися посиланням, а кнопка «Назад» повертає попередній фільтр.
   Адресу може змінити будь-хто, тому значення з неї перевіряються. */
function readQuery(params: URLSearchParams): FeedbackQuery {
    const status = params.get('status');
    const topic = params.get('topic');
    const sort = params.get('sort');

    return {
        status: isFeedbackStatus(status) ? status : undefined,
        topic: isFeedbackTopic(topic) ? topic : undefined,
        sort: isFeedbackSort(sort) ? sort : 'newest'
    };
}

function writeQuery({ status, topic, sort }: FeedbackQuery): URLSearchParams {
    const params = new URLSearchParams();

    if (status !== undefined) {
        params.set('status', status);
    }

    if (topic !== undefined) {
        params.set('topic', topic);
    }

    if (sort !== 'newest') {
        params.set('sort', sort);
    }

    return params;
}

export function MessagesPage() {
    const [params, setParams] = useSearchParams();
    const query = readQuery(params);
    const { state, reload, replace, remove } = useFeedbackList(query);

    /* Запис, який після зміни стану більше не підходить під фільтр,
       прибирається зі списку, щоб список відповідав обраному фільтру. */
    function handleUpdated(record: Feedback): void {
        if (query.status !== undefined && record.status !== query.status) {
            remove(record.id);
        } else {
            replace(record);
        }
    }

    return (
        <Page
            title="Повідомлення"
            sidebar={
                <>
                    <Panel title="Звідки дані">
                        <p className="panel__text">
                            Список читається з бази даних через власний API. Зміна стану й видалення
                            одразу записуються в базу. Під час розробки сервер API запускає команда
                            npm run server:dev.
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

            <MessageFilters
                query={query}
                onChange={(next) => {
                    setParams(writeQuery(next));
                }}
            />

            {state.status === 'loading' && <p className="state">Завантаження повідомлень…</p>}

            {state.status === 'error' && (
                <p className="state state--error">
                    <span>{state.message}</span>
                    <button className="button" type="button" onClick={reload}>
                        Спробувати ще раз
                    </button>
                </p>
            )}

            {state.status === 'ready' && state.items.length === 0 && (
                <p className="state">За обраними фільтрами повідомлень немає.</p>
            )}

            {state.status === 'ready' && state.items.length > 0 && (
                <>
                    <p className="state" role="status">
                        Знайдено: {state.items.length}
                    </p>
                    <ul className="messages">
                        {state.items.map((record) => (
                            <MessageCard
                                key={record.id}
                                record={record}
                                onUpdated={handleUpdated}
                                onDeleted={remove}
                            />
                        ))}
                    </ul>
                </>
            )}
        </Page>
    );
}
