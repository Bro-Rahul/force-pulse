/** Messages for form fields, keyed by field name. */
export type FieldErrors = Record<string, string>;

export type ActionFailure = { ok: false; code: string; message: string; errors?: FieldErrors };

/** What every Server Action returns. `ActionResult<{ id: number }>` also carries an id on success. */
export type ActionResult<T = unknown> = ({ ok: true } & T) | ActionFailure;
