// Grabbed from Fabstracta

export interface ApiError extends Error {
  humanReadableMessage?: string;
  httpResponseCode?: number;
  code?: string | number | Error;
  controlled?: boolean;
  payload?: ApiErrorPayload;
  level?: LogLevel;
}

export interface ApiErrorPayload<T = any> {
  id?: string;
  fields?: FieldError[];
  message?: string;
  errorParams?: T[];
}

export interface FieldError {
  field: string;
  error: string;
  errorParams?: any;
}

export type LogLevel = 'TRACE' | 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL' | '';

export type ApiJsonParseError = ApiError & { httpResponseBody?: any };

export const HTTP_UNAUTHORIZED = 'HTTP_UNAUTHORIZED';
export const HTTP_JSON_PARSE_ERROR = 'HTTP_JSON_PARSE_ERROR';
export const HTTP_UNKNOWN_ERROR = 'HTTP_UNKNOWN_ERROR';
export const HTTP_NO_ENDPOINT_FOUND = 'HTTP_NO_ENDPOINT_FOUND';
export const HTTP_NETWORK_FAILED = 'Network request failed'; // React Native network failure
export const HTTP_FAILED_TO_FETCH = 'Failed to fetch'; // Browser network failure
export const HTTP_FORBIDDEN = 'HTTP_FORBIDDEN';
export const HTTP_CONTROLLED_ERROR = 'HTTP_CONTROLLED_ERROR';
export const HTTP_ABORTED = 'AbortError'; // The error message for AbortError differ between Node and DOM implementation

export function createError<E extends ApiError>(
  message: string,
  httpResponseBody: ApiErrorPayload | JavaErrorPayload | F3ErrorPayload | Error | null,
  httpResponseCode?: number,
  logLevel?: LogLevel
): E {
  const error = new Error(message) as E;
  error.humanReadableMessage = getHumanReadableErrorMessage(httpResponseBody);
  error.controlled = httpResponseCode === 400;
  error.payload = getPayload(httpResponseBody);
  error.code = getErrorCode(httpResponseBody);
  error.httpResponseCode = httpResponseCode;
  if (logLevel) {
    error.level = logLevel;
  }
  if (httpResponseBody instanceof Error && httpResponseBody.name) {
    error.name = httpResponseBody.name;
  }
  return error;
}


interface JavaErrorPayload<T = any> {
  id?: string;
  error: string;
  errorParams?: T[];
  fields?: FieldError[];
}

interface F3ErrorPayload {
  code: number;
  message: string;
}

function isF3Error(e: any) {
  return e !== null && typeof e === 'object' && typeof e.code === 'number';
}

function isJavaError(e: any) {
  return e !== null && typeof e === 'object' && typeof e.error === 'string';
}

function getHumanReadableErrorMessage(e: ApiErrorPayload | null) {
  return (e && e.message) || ''; // Note: Only applicable to messages from F3 backend.
}

function getFields(e: ApiErrorPayload | null) {
  return (e && e.fields) || [];
}

function getErrorParams(e: ApiErrorPayload | null) {
  return (e && e.errorParams) || [];
}

function getPayload(e: ApiErrorPayload | null) {
  return {
    id: (e && e.id) || '',
    message: getHumanReadableErrorMessage(e),
    fields: getFields(e),
    errorParams: getErrorParams(e),
  };
}

function getErrorCode(e: any) {
  if (typeof e === 'string') {
    return e;
  }
  const code = [
    {
      isMatch: typeof e === 'string',
      value: e,
    },
    {
      isMatch: e === null,
      value: null,
    },
    {
      isMatch: isJavaError(e),
      value: (e && e.error) || null,
    },
    {
      isMatch: isF3Error(e),
      value: (e && e.code) || null,
    },
  ].find((c) => c.isMatch);
  return (code && code.value) || null;
}
