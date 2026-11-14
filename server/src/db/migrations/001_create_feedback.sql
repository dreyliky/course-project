-- Початкова схема: довідник тем і повідомлення зворотного звʼязку.
--
-- Таблиці оголошено як STRICT: без цього SQLite мовчки зберіг би рядок
-- у числовій колонці. Обмеження NOT NULL і CHECK дублюють перевірку на
-- сервері свідомо: база — останній рубіж, і вона не повинна прийняти
-- некоректний запис, навіть якщо його вставили в обхід API.

-- Довідник тем. Тема — окрема сутність із власним підписом, тому вона
-- винесена в таблицю, а повідомлення посилається на неї зовнішнім ключем.
CREATE TABLE topics (
    id TEXT PRIMARY KEY,
    label TEXT NOT NULL UNIQUE
) STRICT;

-- Значення збігаються з FEEDBACK_TOPICS у shared/feedback.ts; тест
-- перевіряє, що вони не розійшлися.
INSERT INTO topics (id, label) VALUES
    ('question', 'Запитання щодо проєкту'),
    ('issue', 'Повідомити про помилку'),
    ('offer', 'Пропозиція'),
    ('other', 'Інше');

CREATE TABLE feedback (
    -- UUID видає сервер: ідентифікатор не розкриває, скільки записів у базі,
    -- і його неможливо вгадати перебором.
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 60),
    email TEXT NOT NULL CHECK (length(email) BETWEEN 3 AND 254),
    -- Порожній рядок замість NULL: «телефон не вказано» — одне значення,
    -- а не два різні способи сказати те саме.
    phone TEXT NOT NULL DEFAULT '',
    -- RESTRICT не дасть видалити тему, на яку ще посилаються повідомлення.
    topic_id TEXT NOT NULL REFERENCES topics (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    message TEXT NOT NULL CHECK (length(message) BETWEEN 10 AND 500),
    -- Стан — короткий фіксований список, з яким працює код, а не довідник
    -- для людей, тому CHECK, а не окрема таблиця.
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in-progress', 'resolved')),
    -- У SQLite немає окремого типу дати. Рядок ISO 8601 в UTC правильно
    -- сортується як текст і без втрат перетворюється в Date.
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
) STRICT;

-- Індекси під запити, які робить API: фільтри за станом і темою та
-- сортування за датою створення.
CREATE INDEX feedback_status_idx ON feedback (status);
CREATE INDEX feedback_topic_idx ON feedback (topic_id);
CREATE INDEX feedback_created_at_idx ON feedback (created_at);
