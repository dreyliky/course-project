-- Сесії адміністратора.
--
-- Після входу браузер отримує випадковий токен у cookie, а в базі
-- зберігається лише його хеш SHA-256. Якщо базу хтось прочитає, з хешу
-- не можна відновити токен і увійти від імені адміністратора.
CREATE TABLE sessions (
    token_hash TEXT PRIMARY KEY CHECK (length(token_hash) = 64),
    username TEXT NOT NULL,
    created_at TEXT NOT NULL,
    -- Сесія має строк дії: викрадений токен не працює вічно.
    expires_at TEXT NOT NULL CHECK (expires_at > created_at)
) STRICT;

-- Прострочені сесії видаляються запитом за expires_at.
CREATE INDEX sessions_expires_at ON sessions (expires_at);
