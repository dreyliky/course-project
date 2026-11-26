/* Стан списку комітів.

   Розмічене обʼєднання замість набору окремих прапорців: компілятор не
   дозволить описати неможливий стан на зразок «одночасно завантаження
   й помилка», а перевірка status звужує тип і відкриває доступ лише до
   тих полів, які в цьому стані існують. */

import type { Feedback } from '../../shared/feedback.js';
import type { Commit } from './commit.js';

export type CommitListState =
    | { readonly status: 'loading' }
    | { readonly status: 'error'; readonly message: string }
    | { readonly status: 'ready'; readonly commits: readonly Commit[] };

export type FeedbackListState =
    | { readonly status: 'loading' }
    | { readonly status: 'error'; readonly message: string }
    | { readonly status: 'ready'; readonly items: readonly Feedback[] };

/** Стан входу адміністратора на сторінці повідомлень. */
export type SessionState =
    | { readonly status: 'checking' }
    | { readonly status: 'error'; readonly message: string }
    | { readonly status: 'guest' }
    | { readonly status: 'admin'; readonly username: string };
