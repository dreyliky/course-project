/* Повідомлення зворотного звʼязку: типи й правила перевірки.

   Код спільний для клієнта й сервера. Форма перевіряє поля, щоб людина
   одразу побачила помилку, а сервер — тому, що запит можна надіслати й
   в обхід форми. Правила записані один раз, тож перевірки не можуть
   розійтися. Тут немає нічого, що залежало б від браузера чи Node.js. */

export const FEEDBACK_TOPICS = [
    { value: 'question', label: 'Запитання щодо проєкту' },
    { value: 'issue', label: 'Повідомити про помилку' },
    { value: 'offer', label: 'Пропозиція' },
    { value: 'other', label: 'Інше' }
] as const;

export type FeedbackTopic = (typeof FEEDBACK_TOPICS)[number]['value'];

/** Підпис теми для людей; невідома тема показується як є. */
export function topicLabel(value: string): string {
    return FEEDBACK_TOPICS.find((topic) => topic.value === value)?.label ?? value;
}

export function isFeedbackTopic(value: unknown): value is FeedbackTopic {
    return FEEDBACK_TOPICS.some((topic) => topic.value === value);
}

/** Поля, які заповнює автор повідомлення. */
export interface FeedbackInput {
    readonly name: string;
    readonly email: string;
    /** Необовʼязковий; порожній рядок — телефон не вказано. */
    readonly phone: string;
    /** Порожній рядок — тему ще не обрано. */
    readonly topic: string;
    readonly message: string;
}

export type FeedbackInputField = keyof FeedbackInput;

export const FEEDBACK_INPUT_FIELDS: readonly FeedbackInputField[] = [
    'name',
    'email',
    'phone',
    'topic',
    'message'
];

/** Текст помилки для кожного поля, що не пройшло перевірку. */
export type FeedbackInputErrors = Partial<Record<FeedbackInputField, string>>;

export const NAME_LENGTH = { min: 2, max: 60 } as const;
export const MESSAGE_LENGTH = { min: 10, max: 500 } as const;
export const EMAIL_MAX_LENGTH = 254;

/* Свідомо простий шаблон: повну адресу перевіряє лише лист із
   підтвердженням, тут досить відсіяти очевидні помилки набору. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9 -]{10,17}$/;

/** Ті самі значення без пробілів на краях — у такому вигляді їх зберігають. */
export function trimFeedbackInput(input: FeedbackInput): FeedbackInput {
    return {
        name: input.name.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        topic: input.topic.trim(),
        message: input.message.trim()
    };
}

/* Чиста функція: отримує значення, повертає помилки й нічого не змінює.
   Верхні межі довжини перевіряються теж: у формі їх тримає атрибут
   maxLength, але запит в обхід форми цього атрибута не має. */
export function validateFeedbackInput(input: FeedbackInput): FeedbackInputErrors {
    const errors: FeedbackInputErrors = {};
    const { name, email, phone, topic, message } = trimFeedbackInput(input);

    if (name.length < NAME_LENGTH.min) {
        errors.name = `Імʼя має містити щонайменше ${String(NAME_LENGTH.min)} символи.`;
    } else if (name.length > NAME_LENGTH.max) {
        errors.name = `Імʼя має містити не більше ${String(NAME_LENGTH.max)} символів.`;
    }

    if (email === '') {
        errors.email = 'Вкажіть електронну пошту.';
    } else if (email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email)) {
        errors.email = 'Адреса має вигляд name@example.com.';
    }

    /* Телефон необовʼязковий: перевіряється лише тоді, коли його ввели. */
    if (phone !== '' && !PHONE_PATTERN.test(phone)) {
        errors.phone = 'Телефон — від 10 до 17 цифр, пробілів чи дефісів, можна з + на початку.';
    }

    if (!isFeedbackTopic(topic)) {
        errors.topic = 'Оберіть тему зі списку.';
    }

    if (message.length < MESSAGE_LENGTH.min) {
        errors.message = `Повідомлення має містити щонайменше ${String(MESSAGE_LENGTH.min)} символів.`;
    } else if (message.length > MESSAGE_LENGTH.max) {
        errors.message = `Повідомлення має містити не більше ${String(MESSAGE_LENGTH.max)} символів.`;
    }

    return errors;
}

/* Повідомлення в тому вигляді, в якому його зберігає й віддає API. */

export const FEEDBACK_STATUSES = ['new', 'in-progress', 'resolved'] as const;

export type FeedbackStatus = (typeof FEEDBACK_STATUSES)[number];

/** Підписи станів для людей. */
export const FEEDBACK_STATUS_LABELS: Record<FeedbackStatus, string> = {
    new: 'нове',
    'in-progress': 'в роботі',
    resolved: 'вирішено'
};

export function isFeedbackStatus(value: unknown): value is FeedbackStatus {
    return (FEEDBACK_STATUSES as readonly unknown[]).includes(value);
}

/** Усе, що можна змінити запитом: поля автора й стан опрацювання. */
export interface FeedbackData extends FeedbackInput {
    readonly status: FeedbackStatus;
}

export interface Feedback extends FeedbackData {
    readonly id: string;
    /** Дата створення у форматі ISO 8601. */
    readonly createdAt: string;
    readonly updatedAt: string;
}

/** Порядок списку: спершу нові або спершу старі. */
export const FEEDBACK_SORTS = ['newest', 'oldest'] as const;

export type FeedbackSort = (typeof FEEDBACK_SORTS)[number];

export function isFeedbackSort(value: unknown): value is FeedbackSort {
    return (FEEDBACK_SORTS as readonly unknown[]).includes(value);
}

/* Відповідь сервера теж приходить як unknown: клієнт перевіряє її так
   само, як сервер перевіряє запит. */
export function isFeedback(value: unknown): value is Feedback {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const record = value as Record<string, unknown>;
    const textFields = [
        'id',
        'name',
        'email',
        'phone',
        'topic',
        'message',
        'createdAt',
        'updatedAt'
    ];

    return (
        textFields.every((field) => typeof record[field] === 'string') &&
        isFeedbackStatus(record.status)
    );
}
