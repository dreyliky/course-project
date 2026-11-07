/* Значення форми зворотного звʼязку. Поля повідомлення описані в спільному
   коді, тут додається лише те, що існує тільки у формі. */

import type { FeedbackInput } from '../../shared/feedback.js';

export interface FeedbackValues extends FeedbackInput {
    /** Згода на обробку даних: потрібна для надсилання, але не зберігається. */
    readonly consent: boolean;
}

export type FeedbackField = keyof FeedbackValues;

/** Текст помилки для кожного поля, що не пройшло перевірку. */
export type FeedbackErrors = Partial<Record<FeedbackField, string>>;
