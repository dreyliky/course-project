/* Помилки API в одному форматі.

   Кожна відповідь з помилкою має вигляд
   { "error": { "code": "...", "message": "...", "details": { ... } } }:
   - code — стабільний машинний код, за яким клієнт вирішує, що робити;
   - message — пояснення для людини, його можна змінювати;
   - details — необовʼязкові подробиці, наприклад помилки окремих полів.

   Маршрути не формують відповідь самі, а кидають HttpError. Відповідь
   збирає один обробник у middleware/errorHandler.ts, тож формат не може
   розійтися між маршрутами. */

export type Details = Record<string, string>;

export class HttpError extends Error {
    readonly status: number;
    readonly code: string;
    readonly details: Details | undefined;

    constructor(status: number, code: string, message: string, details?: Details) {
        super(message);
        this.name = 'HttpError';
        this.status = status;
        this.code = code;
        this.details = details;
    }
}

/** Тіло відповіді з помилкою. */
export interface ErrorResponse {
    readonly error: {
        readonly code: string;
        readonly message: string;
        readonly details?: Details;
    };
}

export function toErrorResponse(error: HttpError): ErrorResponse {
    return {
        error: {
            code: error.code,
            message: error.message,
            ...(error.details === undefined ? {} : { details: error.details })
        }
    };
}
