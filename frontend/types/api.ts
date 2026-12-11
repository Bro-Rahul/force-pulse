/** Error body returned by the backend (`com.force.pulse.dto.common.ErrorResponse`). */
export type ApiErrorResponse = {
  timestamp: string;
  status: number;
  error: string;
  code: string;
  message: string;
  path: string;
  /** Field name -> validation message. Only present for validation errors. */
  errors?: Record<string, string>;
};
