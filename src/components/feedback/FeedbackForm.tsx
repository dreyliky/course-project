import type { ChangeEvent, FormEvent } from 'react';
import { useState } from 'react';
import type { FeedbackField, FeedbackValues } from '../../types/feedback.js';
import { FEEDBACK_TOPICS, isFeedbackTopic } from '../../types/feedback.js';
import { MESSAGE_LENGTH, NAME_LENGTH, validateFeedback } from '../../utils/validateFeedback.js';
import { fieldAria, FormField } from './FormField.js';

const EMPTY: FeedbackValues = {
    name: '',
    email: '',
    phone: '',
    topic: '',
    message: '',
    consent: false
};

const ALL_FIELDS = Object.keys(EMPTY) as FeedbackField[];

type Touched = Partial<Record<FeedbackField, boolean>>;

/** Поля, значення яких — рядок із текстового поля. */
type TextField = 'name' | 'email' | 'phone' | 'message';

/* Контрольована форма: значення кожного поля зберігається в стані
   компонента, а поле лише показує це значення й повідомляє про зміну.
   Через це помилки, лічильник символів і очищення після надсилання
   обчислюються з одного джерела, без читання DOM. */
export function FeedbackForm() {
    const [values, setValues] = useState<FeedbackValues>(EMPTY);

    /* Помилку поля показуємо лише після того, як користувач з нього пішов:
       червоне поле до першого введення лише заважає. */
    const [touched, setTouched] = useState<Touched>({});
    const [sentTo, setSentTo] = useState<string | null>(null);

    const errors = validateFeedback(values);
    const isValid = Object.keys(errors).length === 0;

    function update<K extends FeedbackField>(field: K, value: FeedbackValues[K]): void {
        /* Нове значення будується з попереднього: React може обʼєднати
           кілька оновлень, і значення із замикання було б застарілим. */
        setValues((previous) => ({ ...previous, [field]: value }));
        setSentTo(null);
    }

    function touch(field: FeedbackField): void {
        setTouched((previous) => ({ ...previous, [field]: true }));
    }

    function errorOf(field: FeedbackField): string | undefined {
        return touched[field] === true ? errors[field] : undefined;
    }

    /* Спільні властивості текстових полів: значення зі стану, запис змін
       і позначка «торкався» при виході. Без цього кожне поле повторювало б
       ті самі чотири атрибути. */
    function bindText(field: TextField) {
        return {
            id: field,
            name: field,
            value: values[field],
            onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                update(field, event.target.value);
            },
            onBlur: () => {
                touch(field);
            },
            ...fieldAria(field, true, errorOf(field))
        };
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        if (!isValid) {
            /* Спроба надіслати незаповнену форму показує всі помилки разом. */
            setTouched(Object.fromEntries(ALL_FIELDS.map((field) => [field, true])));

            return;
        }

        /* Сервера поки немає: надсилання імітується підтвердженням. */
        setSentTo(values.name.trim());
        setValues(EMPTY);
        setTouched({});
    }

    return (
        /* noValidate вимикає вбудовані підказки браузера: перевірку робить
           код, і повідомлення однакові в усіх браузерах. */
        <form className="form" noValidate onSubmit={handleSubmit}>
            {sentTo !== null && (
                <p className="form__success" role="status">
                    Дякую, {sentTo}! Повідомлення прийнято.
                </p>
            )}

            <fieldset>
                <legend>Контактні дані</legend>

                <div className="form__row">
                    <FormField
                        id="name"
                        label="Імʼя"
                        required
                        hint={`Від ${String(NAME_LENGTH.min)} до ${String(NAME_LENGTH.max)} символів.`}
                        error={errorOf('name')}
                    >
                        <input
                            type="text"
                            autoComplete="name"
                            required
                            maxLength={NAME_LENGTH.max}
                            {...bindText('name')}
                        />
                    </FormField>

                    <FormField
                        id="email"
                        label="Електронна пошта"
                        required
                        hint="Наприклад: student@example.com"
                        error={errorOf('email')}
                    >
                        <input
                            type="email"
                            autoComplete="email"
                            required
                            maxLength={254}
                            {...bindText('email')}
                        />
                    </FormField>
                </div>

                <FormField
                    id="phone"
                    label="Телефон"
                    hint="Необовʼязково. Формат: +380 44 123 4567"
                    error={errorOf('phone')}
                >
                    <input type="tel" autoComplete="tel" {...bindText('phone')} />
                </FormField>
            </fieldset>

            <fieldset>
                <legend>Повідомлення</legend>

                <FormField id="topic" label="Тема" required error={errorOf('topic')}>
                    <select
                        id="topic"
                        name="topic"
                        required
                        value={values.topic}
                        onChange={(event) => {
                            const { value } = event.target;
                            update('topic', isFeedbackTopic(value) ? value : '');
                        }}
                        onBlur={() => {
                            touch('topic');
                        }}
                        {...fieldAria('topic', false, errorOf('topic'))}
                    >
                        <option value="">Оберіть тему зі списку</option>
                        {FEEDBACK_TOPICS.map((topic) => (
                            <option key={topic.value} value={topic.value}>
                                {topic.label}
                            </option>
                        ))}
                    </select>
                </FormField>

                <FormField
                    id="message"
                    label="Текст повідомлення"
                    required
                    hint={`${String(values.message.length)} з ${String(MESSAGE_LENGTH.max)} символів, щонайменше ${String(MESSAGE_LENGTH.min)}.`}
                    error={errorOf('message')}
                >
                    <textarea
                        rows={6}
                        required
                        maxLength={MESSAGE_LENGTH.max}
                        {...bindText('message')}
                    />
                </FormField>
            </fieldset>

            <p className="field field--checkbox">
                <input
                    id="consent"
                    name="consent"
                    type="checkbox"
                    required
                    checked={values.consent}
                    onChange={(event) => {
                        update('consent', event.target.checked);
                        touch('consent');
                    }}
                    {...fieldAria('consent', false, errorOf('consent'))}
                />
                <label htmlFor="consent">
                    Погоджуюсь на обробку надісланих даних <span className="required">*</span>
                </label>
                {errorOf('consent') !== undefined && (
                    <span className="field__error" id="consent-error">
                        {errorOf('consent')}
                    </span>
                )}
            </p>

            <button className="button" type="submit">
                Надіслати повідомлення
            </button>
        </form>
    );
}
