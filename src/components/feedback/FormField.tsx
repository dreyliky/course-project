import type { ReactNode } from 'react';

interface FormFieldProps {
    /** id елемента керування; з нього ж утворюються id підказки й помилки. */
    readonly id: string;
    readonly label: string;
    readonly required?: boolean;
    readonly hint?: string;
    /** Текст помилки; поле без помилки отримує undefined. */
    readonly error?: string | undefined;
    readonly children: ReactNode;
}

/* Підпис, підказка й помилка поля — однакові для всіх полів форми, тому
   винесені в окремий компонент. Сам елемент керування передається як
   children: компоненту неважливо, input це, select чи textarea. */
export function FormField({ id, label, required = false, hint, error, children }: FormFieldProps) {
    return (
        <p className="field">
            <label htmlFor={id}>
                {label} {required && <span className="required">*</span>}
            </label>
            {children}
            {hint !== undefined && (
                <span className="hint" id={`${id}-hint`}>
                    {hint}
                </span>
            )}
            {error !== undefined && (
                <span className="field__error" id={`${id}-error`}>
                    {error}
                </span>
            )}
        </p>
    );
}

/** Атрибути доступності для елемента керування всередині FormField. */
export function fieldAria(
    id: string,
    hasHint: boolean,
    error: string | undefined
): { 'aria-invalid': boolean; 'aria-describedby'?: string } {
    const describedBy = [hasHint ? `${id}-hint` : '', error === undefined ? '' : `${id}-error`]
        .filter(Boolean)
        .join(' ');

    return describedBy === ''
        ? { 'aria-invalid': error !== undefined }
        : { 'aria-invalid': error !== undefined, 'aria-describedby': describedBy };
}
