import { ApiError } from '@framework/api/errors';

/**
 * Maps a normalized ApiError (including Laravel-style 422 responses)
 * into a Formik-compatible error bag: Record<field, message>.
 *
 * This can be reused across forms/modules to avoid duplicating
 * validation error parsing logic.
 */
export function mapApiValidationErrorsToFormik(error: unknown): Record<string, string> {
  const apiError = error as ApiError | undefined;
  const payload = apiError?.payload;
  const fieldErrors: Record<string, string> = {};

  if (!payload) {
    return fieldErrors;
  }

  // Case 1: payload.fields is a FieldError[] (already normalized by backend)
  if (Array.isArray(payload.fields)) {
    for (const field of payload.fields) {
      if (field.field && field.error && !fieldErrors[field.field]) {
        fieldErrors[field.field] = field.error;
      }
    }
    if (Object.keys(fieldErrors).length > 0) {
      return fieldErrors;
    }
  }

  // Case 2: Laravel-style error bag in payload.errorParams[0]
  if (Array.isArray(payload.errorParams) && payload.errorParams[0]) {
    const raw = payload.errorParams[0] as Record<string, string[] | string>;
    Object.entries(raw).forEach(([field, messages]) => {
      if (Array.isArray(messages) && messages.length > 0) {
        fieldErrors[field] = messages[0];
      } else if (typeof messages === 'string') {
        fieldErrors[field] = messages;
      }
    });
  }

  return fieldErrors;
}
