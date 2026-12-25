/** The value of a select's "None" choice, because an empty value shows its placeholder. */
export const NONE = "none";

/** Spring's default multipart limit is 1 MB per file. */
export const MAX_BANNER_BYTES = 1024 * 1024;

export const BANNER_TYPES = ["image/png", "image/jpeg", "image/webp"];

/** Turns a label map into options for `SelectField`. */
export const labelOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));
