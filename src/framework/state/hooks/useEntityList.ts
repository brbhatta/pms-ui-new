import { useCallback, useEffect, useMemo, useState } from 'react';
import { formatQueryString, makeApiRequest } from '../../api';
import { StoredEntityListState, useContextState } from '../store';
import { ErrorMessage } from '../types.ts';
import { errorAsPlainObject } from '../utils';
import {toast} from "react-toastify";

// TODO features
// * EntityListType.fetchFn alternative to fetchUrl?
// * EntityListType.onError custom handler?
// * UseEntityListHook.set(TItem[])?
// * AbortController for when clear is called before fetch finishes?
// * Support query mapping like usePagination?

/**
 * The type definition for an entity list.
 *
 * @see useEntityList
 */
export type EntityListType<TItem, TPayloadItem = any> = {
  /**
   * The key that will be used to store state related to the list.
   */
  key: string
  /**
   * The URL used to fetch the list.
   */
  fetchUrl: string
  /**
   * The page size used in pagination if not provided to {@link useEntityList}.
   *
   * @default 100
   */
  pageSize?: number
  /**
   * The query spec used in pagination if not provided to {@link useEntityList}.
   *
   * The final query object will be merger of `query` and {@link UseEntityListOptions.query}.
   */
  query?: { [key: string]: string | string[] | null | undefined }
  /**
   * The message factory is used to automatically publish toast messages when errors are thrown during fetch.
   *
   * No messages are published if undefined.
   *
   * The function is assumed to be stable between re-renders, any change after the initial use will not take effect.
   */
  fetchErrorMessageFactory?: (e: any) => ErrorMessage;
  /**
   * Will transform the items in the payload received from the {@link fetchUrl} before storing them.
   *
   * The function is assumed to be stable between re-renders, any change after the initial use will not take effect.
   */
  itemTransform?: (item: TPayloadItem) => TItem
  /**
   * Phantom property used only to ensure typescript provides generic autocompletion information correctly.
   */
  __type?: TItem;
}

/**
 * Returned by {@link useEntityList}.
 */
export type UseEntityListHook<TItem> = {
  /**
   * The key that will be used to store state related to the list.
   */
  key: string
  /**
   * The options used during hook execution.
   */
  options: UseEntityListOptions
  /**
   * All the items fetched so far.
   */
  items: TItem[]
  /**
   * `true` if more items are available for fetching. `false` otherwise.
   */
  hasMore: boolean
  /**
   * `true` if more items are being fetched. `false` otherwise.
   */
  isLoading: boolean
  /**
   * The error if the last fetch attempt failed. `null` if not fetched and during fetching.
   */
  error: any | null
  /**
   * Meta information about the entity list.
   */
  meta: EntityListMeta | null
  /**
   * Causes the first page of the list to be fetched.
   *
   * @see fetchAsync
   * @see fetchMore
   */
  fetch: () => Promise<void>
  /**
   * Causes the first page of the list to be fetched.
   *
   * @see fetch
   * @see fetchMoreAsync
   */
  fetchAsync: () => void
  /**
   * Causes the next page of the list to be fetched. `fetchMore` may be used as an
   * alternative to {@link fetch} to fetch the first page as well.
   *
   * @see fetchMoreAsync
   **/
  fetchMore: () => Promise<void>
  /**
   * Causes the next page of the list to be fetched. `fetchMoreAsync` may be used as an
   * alternative to {@link fetchAsync} to fetch the first page as well.
   *
   * @see fetchMore
   **/
  fetchMoreAsync: () => void
  /**
   * Clears the current value and error for the list.
   */
  clear: () => void
  /**
   * Causes a specific page of the list to be fetched.
   *
   * @param pageNumber - The page number to fetch.
   */
  fetchPage: (pageNumber: number) => Promise<void>
  /**
   * Causes a specific page of the list to be fetched. Errors are handled silently.
   *
   * @param pageNumber - The page number to fetch.
   */
  fetchPageAsync: (pageNumber: number) => void
}

/**
 * Options for {@link useEntityList}.
 */
export type UseEntityListOptions = {
  /**
   * Causes the list to be fetched immediately when the component using the hook is mounted, or
   * whenever {@link EntityListType.fetchUrl} changes.
   *
   * If set, the list will also be cleared when the component is dismounted.
   */
  fetchOnMount?: boolean
  /**
   * The page size used in pagination.
   *
   * Will override {@link EntityListType.defaultOptions.pageSize}.
   */
  pageSize?: number
  /**
   * The query spec.
   *
   * The final query object will be merger of {@link EntityListType.query} and `query`.
   */
  query?: { [key: string]: string | string[] | null | undefined }
}

/**
 * @beta
 *
 * Returns the current state of a list.
 *
 * @example
 *
 * const MyEntityListType: EntityListType<{ itemProperty: string }> = {
 *   key: 'MyEntityList',
 *   fetchUrl: '/api/my-entity-list',
 *   pageSize: 50
 * }
 * ...
 * const myEntityList = useEntityList(MyEntityListType, { fetchOnMount: true })
 *
 * return (
 *   <div>
 *     <Button onClick={myEntityList.fetch}>fetch</Button>
 *     {myEntityList.isLoading && <p>Loading...<p>}
 *     <ol>
 *       {myEntityList.items.map(it => <li>{it.itemProperty}</li>)}
 *     </ol>
 *     {myEntityList.error && <p>Oh no! {formatError(myEntityList.error)}</p>}
 *     <Button onClick={myEntityList.fetchMore}>fetch more</Button>
 *   </div>
 * )
 *
 * @see UseEntityListHook
 */
export function useEntityList<TItem, TPayloadItem = any>(
  /**
   * The type information for the list.
   */
  type: EntityListType<TItem, TPayloadItem>,
  /**
   * The hook options.
   */
  options: UseEntityListOptions = {},
): UseEntityListHook<TItem> {

  const { key, fetchUrl, itemTransform, fetchErrorMessageFactory } = type;

  const [state, setState] = useContextState<StoredEntityListState<TItem>>(key);
  const [meta, setMeta] = useState<EntityListMeta | null>(null);

  const nextPage = (state?.nextPage ?? 0);
  const hasMore = state?.hasMore ?? true;

  const pageSize = options.pageSize ?? type.pageSize ?? 100;
  const fetchOnMount = options.fetchOnMount;

  const query = useMemo(
    () => ({ ...type.query, ...options.query }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(type.query), JSON.stringify(options.query)]
  );

  const finalOptions = useMemo(
    () => ({ pageSize, query, fetchOnMount }),
    [pageSize, query, fetchOnMount]
  );

  const clear = useCallback(() => {
    setState({
      key: key,
      pages: {},
      hasMore: true,
      isLoading: false,
      nextPage: 0,
      options: finalOptions,
      error: null,
    });
  }, [setState, key, finalOptions]);

  const fetchPage = useCallback(async (pageNumber: number) => {
    setState(s => ({
      key: key,
      pages: {}, // Clear previous pages for numbered pagination
      hasMore: true,
      isLoading: true,
      nextPage: pageNumber,
      options: finalOptions,
      error: null,
    }));

    try {
      const finalQuery = {
        ...finalOptions.query,
        page: pageNumber,
      };

      const url = `${fetchUrl}${formatQueryString(finalQuery)}`;
      const response = await makeApiRequest<{ data: TPayloadItem[]; meta?: any; links?: any }>(url);
      // Always extract array from response.payload.data if present, fallback to array
      let itemsArray: any[] = [];
      if (response.payload && Array.isArray(response.payload.data)) {
        itemsArray = response.payload.data;
      } else if (response.payload && Array.isArray(response.payload)) {
        itemsArray = response.payload;
      }
      // Transform items if needed
      const newItems = itemTransform
        ? itemsArray.map(itemTransform)
        : itemsArray as unknown as TItem[];
      // Determine hasMore from meta or links
      let hasMore = true;
      if (response.payload?.meta) {
        const { totalPages, currentPage } = response.payload.meta;
        if (typeof totalPages === 'number' && typeof currentPage === 'number') {
          hasMore = currentPage < totalPages;
        }
      }
      if (response.payload?.links && response.payload.links.next === null) {
        hasMore = false;
      }
      let metaInfo: EntityListMeta | null = null;
      if (response.payload?.meta) {
        const { totalResources, currentPage, totalPages, pageSize } = response.payload.meta;
        metaInfo = {
          totalResources: Number(totalResources) || 0,
          currentPage: Number(currentPage) || 1,
          totalPages: Number(totalPages) || 1,
          pageSize: Number(pageSize) || pageSize,
        };
      }
      setMeta(metaInfo);
      setState(s => ({
        key: key,
        pages: { [pageNumber]: newItems }, // Replace with only the new page
        hasMore,
        isLoading: false,
        nextPage: pageNumber + 1,
        options: finalOptions,
        error: null,
      }));
    } catch (e: any) {
      if (fetchErrorMessageFactory) {
        e._wasHandledByEntityListHook = true;
      }
      const errorObject = errorAsPlainObject(e);
      setState(s => ({
        key: key,
        pages: {},
        hasMore: true,
        isLoading: false,
        nextPage: pageNumber,
        options: finalOptions,
        error: errorObject,
      }));
      const message = fetchErrorMessageFactory?.(e);
      if (message) {
        toast.error(message.message);
      }

      throw e;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, setState, fetchUrl, finalOptions]);

  const fetch = useCallback(async () => {
    clear();
    await fetchPage(1);
  }, [clear, fetchPage]);

  const fetchAsync = useCallback(() => {
    fetch().then().catch(() => {
    });
  }, [fetch]);

  const fetchMore = useCallback(async () => {
    if (hasMore) {
      await fetchPage(nextPage);
    }
  }, [hasMore, nextPage, fetchPage]);

  const fetchMoreAsync = useCallback(() => {
    fetchMore().then().catch(() => {
    });
  }, [fetchMore]);

  const fetchPageAsync = useCallback((pageNumber: number) => {
    fetchPage(pageNumber).then().catch(() => {});
  }, [fetchPage]);

  useEffect(() => {
    if (options.fetchOnMount) {
      fetchAsync();
    }

    return () => {
      if (options.fetchOnMount) {
        clear();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchPage]);

  const items = useMemo(
      () => {
        return Object.entries(state?.pages ?? {})
            .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
            .flatMap((it) => it[1])
      },
      [state?.pages]
  )

  return {
    key: type.key,
    options: finalOptions,
    items: items,
    hasMore: state?.hasMore ?? true,
    isLoading: state?.isLoading ?? false,
    error: state?.error ?? null,
    meta,
    fetch: fetch,
    fetchAsync: fetchAsync,
    fetchMore: fetchMore,
    fetchMoreAsync: fetchMoreAsync,
    fetchPage: fetchPage,
    fetchPageAsync: fetchPageAsync,
    clear: clear,
  };
}

window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
  // Causes the browser not to log unhandled promise rejection for the error if it was handled by the hook
  if (event.reason._wasHandledByEntityListHook) {
    event.preventDefault();
  }
});

export type EntityListMeta = {
  totalResources: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
};
