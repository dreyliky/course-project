/* Типи предметної області: повідомлення зворотного звʼязку. */

export const FEEDBACK_TOPICS = [
    { value: 'question', label: 'Запитання щодо проєкту' },
    { value: 'issue', label: 'Повідомити про помилку' },
    { value: 'offer', label: 'Пропозиція' },
    { value: 'other', label: 'Інше' }
] as const;

export type FeedbackTopic = (typeof FEEDBACK_TOPICS)[number]['value'];

/** Значення всіх полів форми. Порожній рядок у topic — тему ще не обрано. */
export interface FeedbackValues {
    readonly name: string;
    readonly email: string;
    readonly phone: string;
    readonly topic: FeedbackTopic | '';
    readonly message: string;
    readonly consent: boolean;
}

export type FeedbackField = keyof FeedbackValues;

/** Текст помилки для кожного поля, що не пройшло перевірку. */
export type FeedbackErrors = Partial<Record<FeedbackField, string>>;

export function isFeedbackTopic(value: string): value is FeedbackTopic {
    return FEEDBACK_TOPICS.some((topic) => topic.value === value);
}
