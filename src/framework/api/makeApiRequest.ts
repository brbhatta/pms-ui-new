import {
    ApiErrorPayload,
    ApiJsonParseError,
    createError,
    HTTP_ABORTED,
    HTTP_CONTROLLED_ERROR,
    HTTP_FAILED_TO_FETCH,
    HTTP_FORBIDDEN,
    HTTP_JSON_PARSE_ERROR,
    HTTP_NETWORK_FAILED,
    HTTP_NO_ENDPOINT_FOUND,
    HTTP_UNAUTHORIZED,
    HTTP_UNKNOWN_ERROR
} from './errors';
import store from '@app/store/store';

export interface RequestOptions extends Omit<RequestInit, 'signal'> {
    controller?: AbortController;
    /** Timeout in milliseconds before long-running request is aborted automatically. */
    timeout?: number;
    /** Number of retries if a timeout occurs */
    retries?: number;
    /** Time in milliseconds between retries */
    backoffTime?: number;
    /** A function to modify the backoff time between retries e.g. increase by 5000 ms or multiply with 3  */
    backoffModifier?: (timeout: number) => number;
}

export interface RequestResult<T> {
    payload: T;
    headers: {
        isLastRecord: boolean;
        meta: any;
        pagination: any;
    };
}

/**
 * Performs API requests using the underlying browser `fetch`.
 *
 * - Parses json automatically
 * - Rejects on non-successful status code
 * - Retries on network errors
 * - Creates normalized errors
 * - Returns payload and possibly pagination metadata
 *
 * @note Copied and adapted from the `@fnox/fabstracta` package.
 */
export async function makeApiRequest<T>(url: string, options: RequestOptions = {}): Promise<RequestResult<T>> {
    let apiToken: string | null | undefined = undefined;

    try {
        apiToken = store.getState().auth.token;
    } catch (err) {
        // If store can't be read due to circular imports or multiple instances, fall back to localStorage
        console.warn('[makeApiRequest] could not read token from store, falling back to localStorage', err);
    }

    // Fallback: try persisted state in localStorage (same key as store.saveState uses)
    if (!apiToken) {
        try {
            const serialized = localStorage.getItem('pmsui:session-token');
            if (serialized) {
                const parsed = JSON.parse(serialized);
                apiToken = parsed?.auth?.token ?? null;
                console.debug('[makeApiRequest] token read from localStorage fallback:', apiToken);
            }
        } catch (e) {
            console.warn('[makeApiRequest] failed to read persisted token from localStorage', e);
        }
    }

    // Determine authorization header value. If the token already contains a scheme (e.g. "Bearer ")
    // use it as-is, otherwise prefix with "Bearer ". This avoids sending "Bearer Bearer ...".
    let authHeaderValue: string | undefined = undefined;
    if (apiToken) {
        // If token already looks like "Scheme token" (contains a space), assume it's a full header value
        authHeaderValue = apiToken.includes(' ') ? apiToken : `Bearer ${apiToken}`;
    }

    // Send the standard JWT header.
    const authHeaders: Record<string, string> = authHeaderValue ? { Authorization: authHeaderValue } : {};

    const finalOptions: RequestOptions = {
        ...options,
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            ...authHeaders,
            ...options.headers,
        }
    };

    const response = await makeApiRequestWithRetry(getApiUrl(url), finalOptions);

    return handleResponse(response);
}

function getApiUrl(url: string): string {
    const baseUrl = import.meta.env.VITE_API_BASE_URL;
    if (!url.startsWith('http')) {
        // Ensure no double slash
        return `${baseUrl.replace(/\/$/, '')}/${url.replace(/^\//, '')}`;
    }
    return url;
}

async function makeApiRequestWithRetry(url: string, options: RequestOptions): Promise<Response> {
    const {
        controller = new AbortController(),
        timeout = 30000,
        retries = 0,
        backoffTime = 100,
        backoffModifier = (backoffTime) => backoffTime,
        ...fetchOptions
    } = options;

    const timeoutId = setTimeout(() => controller.abort(), timeout);
    const {signal} = controller;
    const response = await fetch(url, Object.assign(getConfig(), fetchOptions, {signal})).catch((error) => {
        if ((error.message === HTTP_NETWORK_FAILED || error.message === HTTP_FAILED_TO_FETCH) && retries > 0) {
            return new Promise<Response>((resolve) =>
                setTimeout(
                    () =>
                        resolve(
                            makeApiRequestWithRetry(url, {
                                ...options,
                                retries: retries - 1,
                                timeout,
                                backoffTime: backoffModifier(backoffTime),
                            })
                        ),
                    backoffTime
                )
            );
        } else if (error.name === HTTP_ABORTED || error.message === HTTP_NETWORK_FAILED || error.message === HTTP_FAILED_TO_FETCH) {
            return Promise.reject(createError(error.message, error, undefined, 'WARN'));
        }
        return Promise.reject(error);
    });
    clearTimeout(timeoutId);

    return response;
}

function getConfig(): RequestInit {
    return {
        method: 'GET',
        credentials: 'same-origin', // Always send cookies
    };
}

async function handleResponse<T>(response: Response): Promise<RequestResult<T>> {
    const responseCode = response.status;

    const responseHandler = (data: any): Promise<RequestResult<T>> =>
        Promise.resolve({
            payload: parseResponse(data) as T,
            headers: parseHeaders(response.headers),
        });

    const jsonHandler = (): Promise<RequestResult<T>> =>
        response
            .clone()
            .json()
            .then((data) => responseHandler(data))
            .catch((error) =>
                response.text().then(
                    (body) => {
                        throw createJsonParseError(error, body, responseCode);
                    },
                    () => {
                        throw createJsonParseError(error, null, responseCode);
                    }
                )
            );

    if (noEndpointFound(responseCode)) {
        const data_4 = await response.json();
        return await Promise.reject(createError(HTTP_NO_ENDPOINT_FOUND, data_4, responseCode));
    }

    if (isForbidden(responseCode)) {
        const data_5 = await response
            .json();

        throw Object.assign(createError(HTTP_FORBIDDEN, data_5, response.status), {error: {code: HTTP_FORBIDDEN}});
    }

    if (isUnauthorized(responseCode)) {
        const tryParsingAsPlainText = (response: Response, error: any): Promise<any> => {
            return response.text().then(
                (text) =>
                    Promise.reject(createError(HTTP_UNAUTHORIZED, {
                        message: text,
                        error: response?.statusText
                    }, responseCode)),
                () => {
                    throw createJsonParseError(error, null, responseCode);
                }
            );
        };

        return response
            .clone()
            .json()
            .then(
                (data) => Promise.reject(createError(HTTP_UNAUTHORIZED, data, responseCode)),
                (error) => tryParsingAsPlainText(response, error)
            );
    }

    if (!response.ok && hasContent(responseCode)) {
        const {payload} = await jsonHandler();
        throw createError(
            isControlledError(responseCode) ? HTTP_CONTROLLED_ERROR : HTTP_UNKNOWN_ERROR,
            payload as object,
            responseCode
        );
    }

    return hasContent(responseCode) ? jsonHandler() : responseHandler({});
}

function parseHeaders(headers: Headers) {
    const lastRecordHeader = headers.get('X-Last-Record');
    const isLastRecord = lastRecordHeader === 'isLastRecord' || lastRecordHeader === 'true';
    const meta = JSON.parse(headers.get('X-Meta') ?? 'null');
    const pagination = JSON.parse(headers.get('X-Pagination') ?? 'null');
    return {
        isLastRecord,
        meta,
        pagination,
    };
}


/**
 * Simple parser so that we can support both
 * F3 and Java / X-Backend response.
 */
type AnyObject = Record<string, unknown>;

function parseResponse(data: {
    result?: AnyObject | AnyObject[];
    meta?: AnyObject;
}): AnyObject | AnyObject[] | undefined {
    // If the response has both `result` and `meta` return both as the payload { result: {...}, meta: {....} }
    if ({}.hasOwnProperty.call(data, 'result') && {}.hasOwnProperty.call(data, 'meta')) {
        return data;
    }

    if ({}.hasOwnProperty.call(data, 'result')) {
        return data.result;
    }
    return data;
}

export const createJsonParseError = (code: ApiErrorPayload, body: any, httpResponseCode?: number) => {
    const error = createError<ApiJsonParseError>(HTTP_JSON_PARSE_ERROR, code, httpResponseCode);
    error.httpResponseBody = body;
    return error;
};

enum StatusCode {
    Created = 201,
    NoContent = 204,
    BadRequest = 400,
    Unauthorized = 401,
    Forbidden = 403,
    NotFound = 404,
    InternalServerError = 500,
}

const isControlledError = (httpResponseCode: number) => httpResponseCode === StatusCode.BadRequest;
const isUnauthorized = (httpResponseCode: number) => httpResponseCode === StatusCode.Unauthorized;
const isForbidden = (httpResponseCode: number) => httpResponseCode === StatusCode.Forbidden;
const noEndpointFound = (httpResponseCode: number) => httpResponseCode === StatusCode.NotFound;
const hasContent = (httpResponseCode: number) => httpResponseCode !== StatusCode.NoContent;
