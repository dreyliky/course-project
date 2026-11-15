/* Перевірка вхідних даних ресурсу /api/feedback.

   Дані з мережі мають тип unknown: компілятор нічого не знає про те, що
   надіслав клієнт. Перевірка йде у два кроки:
   1. форма — тіло є обʼєктом, у ньому немає зайвих полів, поля мають
      потрібний тип;
   2. зміст — ті самі правила, що й у формі на клієнті (shared/feedback.ts).
   Помилки збираються всі разом, а не до першої: клієнт виправить усе
   за один раз. */

import type { FeedbackData, FeedbackInput } from '../../../shared/feedback.js';
import {
    FEEDBACK_INPUT_FIELDS,
    FEEDBACK_SORTS,
    FEEDBACK_STATUSES,
    FEEDBACK_TOPICS,
    isFeedbackSort,
    isFeedbackStatus,
    isFeedbackTopic,
    trimFeedbackInput,
    validateFeedbackInput
} from '../../../shared/feedback.js';
import type { Details } from '../errors.js';
import type { FeedbackQuery } from '../storage/feedbackStore.js';
import { HttpError } from '../errors.js';

export type Validation<T> =
    | { readonly ok: true; readonly value: T }
    | {
          readonly ok: false;
          readonly status: 400 | 422;
          readonly code: string;
          readonly message: string;
          readonly details?: Details;
      };

/* Функції перевірки лише повертають результат і нічого не кидають: їх
   зручно перевіряти окремо. Маршрут розгортає результат цією функцією,
   і невдача стає HttpError, який обробить спільний обробник помилок. */
export function unwrap<T>(result: Validation<T>): T {
    if (result.ok) {
        return result.value;
    }

    throw new HttpError(result.status, result.code, result.message, result.details);
}

const ALLOWED_FIELDS: readonly string[] = [...FEEDBACK_INPUT_FIELDS, 'status'];
const STATUS_HINT = `Стан — один із: ${FEEDBACK_STATUSES.join(', ')}.`;
const SORT_HINT = `Порядок — один із: ${FEEDBACK_SORTS.join(', ')}.`;
const TOPIC_HINT = `Тема — одна з: ${FEEDBACK_TOPICS.map((topic) => topic.value).join(', ')}.`;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function notAnObject<T>(): Validation<T> {
    return {
        ok: false,
        status: 400,
        code: 'INVALID_BODY',
        message: 'Тіло запиту має бути JSON-обʼєктом.'
    };
}

function invalid<T>(details: Details): Validation<T> {
    return {
        ok: false,
        status: 422,
        code: 'VALIDATION_ERROR',
        message: 'Дані не пройшли перевірку.',
        details
    };
}

/* Крок 1: форма. Зайве поле — помилка, а не мовчазне ігнорування: інакше
   клієнт із помилкою в назві поля («mesage») вважав би, що все збережено. */
function checkShape(
    body: Record<string, unknown>,
    allowed: readonly string[],
    required: readonly string[]
): Details {
    const details: Details = {};

    for (const key of Object.keys(body)) {
        if (!allowed.includes(key)) {
            details[key] = 'Невідоме поле.';
        }
    }

    for (const field of allowed) {
        const value = body[field];

        if (value === undefined) {
            if (required.includes(field)) {
                details[field] = 'Обовʼязкове поле.';
            }
        } else if (typeof value !== 'string') {
            details[field] = 'Значення має бути рядком.';
        }
    }

    return details;
}

/* Крок 2: зміст. На вхід іде вже повний набір полів. */
function checkContent(data: FeedbackInput, status?: unknown): Details {
    const details: Details = { ...validateFeedbackInput(data) };

    if (status !== undefined && !isFeedbackStatus(status)) {
        details.status = STATUS_HINT;
    }

    return details;
}

function readString(body: Record<string, unknown>, field: string, fallback: string): string {
    const value = body[field];

    return typeof value === 'string' ? value : fallback;
}

function readInput(body: Record<string, unknown>, base: FeedbackInput): FeedbackInput {
    return {
        name: readString(body, 'name', base.name),
        email: readString(body, 'email', base.email),
        phone: readString(body, 'phone', base.phone),
        topic: readString(body, 'topic', base.topic),
        message: readString(body, 'message', base.message)
    };
}

/* Помилки обох кроків обʼєднуються. Для поля, що не пройшло перевірку
   форми, лишається саме її повідомлення: «обовʼязкове поле» точніше, ніж
   «замало символів» для поля, якого немає. */
function merge(shape: Details, content: Details): Details {
    return { ...content, ...shape };
}

const EMPTY_INPUT: FeedbackInput = { name: '', email: '', phone: '', topic: '', message: '' };
const REQUIRED_INPUT = ['name', 'email', 'topic', 'message'];

/** POST: нове повідомлення. Стан задає сервер, клієнт його не передає. */
export function parseCreate(body: unknown): Validation<FeedbackInput> {
    if (!isRecord(body)) {
        return notAnObject();
    }

    const input = readInput(body, EMPTY_INPUT);
    const details = merge(
        checkShape(body, FEEDBACK_INPUT_FIELDS, REQUIRED_INPUT),
        checkContent(input)
    );

    return Object.keys(details).length > 0
        ? invalid(details)
        : { ok: true, value: trimFeedbackInput(input) };
}

/** PUT: повна заміна — потрібні всі обовʼязкові поля й стан. */
export function parseReplace(body: unknown): Validation<FeedbackData> {
    if (!isRecord(body)) {
        return notAnObject();
    }

    const input = readInput(body, EMPTY_INPUT);
    const details = merge(
        checkShape(body, ALLOWED_FIELDS, [...REQUIRED_INPUT, 'status']),
        checkContent(input, body.status)
    );

    return Object.keys(details).length > 0 || !isFeedbackStatus(body.status)
        ? invalid(details)
        : { ok: true, value: { ...trimFeedbackInput(input), status: body.status } };
}

/* PATCH: передані поля накладаються на поточний запис, і перевіряється
   результат. Так правила, що стосуються кількох полів одразу, працюють
   однаково для PUT і PATCH. */
export function parseUpdate(body: unknown, current: FeedbackData): Validation<FeedbackData> {
    if (!isRecord(body)) {
        return notAnObject();
    }

    if (Object.keys(body).length === 0) {
        return {
            ok: false,
            status: 422,
            code: 'VALIDATION_ERROR',
            message: 'Запит не містить жодного поля для зміни.'
        };
    }

    const input = readInput(body, current);
    const status = body.status ?? current.status;
    const details = merge(checkShape(body, ALLOWED_FIELDS, []), checkContent(input, status));

    return Object.keys(details).length > 0 || !isFeedbackStatus(status)
        ? invalid(details)
        : { ok: true, value: { ...trimFeedbackInput(input), status } };
}

/* Параметри рядка запиту: ?status=new&topic=issue&sort=oldest.
   Невідоме значення — помилка 400, а не порожній список: порожній список
   виглядав би так, ніби повідомлень справді немає. Дозволені значення —
   закритий перелік, тому далі вони безпечні й для побудови запиту до бази. */
export function parseListQuery(query: Record<string, unknown>): Validation<FeedbackQuery> {
    const details: Details = {};
    const { status, topic, sort = 'newest' } = query;
    let filter: FeedbackQuery = { sort: 'newest' };

    if (isFeedbackSort(sort)) {
        filter = { ...filter, sort };
    } else {
        details.sort = SORT_HINT;
    }

    if (status !== undefined) {
        if (isFeedbackStatus(status)) {
            filter = { ...filter, status };
        } else {
            details.status = STATUS_HINT;
        }
    }

    if (topic !== undefined) {
        if (isFeedbackTopic(topic)) {
            filter = { ...filter, topic };
        } else {
            details.topic = TOPIC_HINT;
        }
    }

    if (Object.keys(details).length > 0) {
        return {
            ok: false,
            status: 400,
            code: 'INVALID_QUERY',
            message: 'Некоректні параметри запиту.',
            details
        };
    }

    return { ok: true, value: filter };
}
