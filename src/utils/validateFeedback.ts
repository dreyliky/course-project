/* Перевірка форми зворотного звʼязку: спільні правила повідомлення плюс
   згода, яка існує лише у формі. */

import { validateFeedbackInput } from '../../shared/feedback.js';
import type { FeedbackErrors, FeedbackValues } from '../types/feedback.js';

export function validateFeedback(values: FeedbackValues): FeedbackErrors {
    const errors: FeedbackErrors = validateFeedbackInput(values);

    if (!values.consent) {
        return { ...errors, consent: 'Без згоди на обробку даних повідомлення не надіслати.' };
    }

    return errors;
}
