/** Error body returned by the backend (`com.force.pulse.dto.common.ApiErrors`). */
export type ApiErrorResponse = {
  /** HttpStatus enum name, e.g. "BAD_REQUEST". */
  status: string;
  message: string;
  code: string;
  path: string;
  /** ISO local date-time. */
  timeStamp: string;
  /** Field name -> validation message. Only present for validation errors. */
  errors?: Record<string, string> | null;
};
