// Grabbed from Fabstracta

/**
 * Generate a query param string from an object.
 *
 * @example
 * getQueryParams({ param1: 'param2', param2: 'param2' });
 * // ?param1=param1&&param2=param2
 */
export function formatQueryString(query: { [key: string]: any }): string {
  const result = Object.entries(query)
    .map(([key, value]) => {
      if (Array.isArray(value) && value.length) {
        return toQueryParamArray(key, value);
      }
      return toQueryParam(key, value);
    })
    .join('&');

  return result && '?' + result;
}

function toQueryParam(key: string, value: string) {
  return `${key}=${encodeURIComponent(value)}`;
}

function toQueryParamArray(key: string, value: any[]) {
  return `${key}=${value.map((val) => encodeURIComponent(val)).join(',')}`;
}

