import { useCallback, useEffect } from 'react';
import { makeApiRequest } from '@framework/api';
import { ErrorMessage } from '../types.ts';
import { errorAsPlainObject } from '../utils';
import {StoredEntityState, useContextState} from "@framework/state";
import {toast} from "react-toastify";

// TODO features
// * EntityType.fetchFn alternative to fetchUrl?
// * EntityType.onError custom handler?
// * UseEntityHook.set(TValue)?
// * AbortController for when clear is called before fetch finishes?

/**
 * The type definition for an entity.
 *
 * @see useEntity
 */
export type EntityType<TValue, TPayload = any> = {
  /**
   * The key that will be used to store state related to the entity.
   */
  key: string;
  /**
   * The URL used to fetch the entity.
   */
  fetchUrl: string;
  /**
   * The message factory is used to automatically publish toast messages when errors are thrown during fetch.
   *
   * No messages are published if undefined.
   *
   * The function is assumed to be stable between re-renders, any change after the initial use will not take effect.
   */
  fetchErrorMessageFactory?: (e: any) => ErrorMessage;
  /**
   * Will transform the payload received from the {@link fetchUrl} before storing it.
   *
   * The function is assumed to be stable between re-renders, any change after the initial use will not take effect.
   */
  transform?: (payload: TPayload) => TValue
  /**
   * Phantom property used only to ensure typescript provides generic autocompletion information correctly.
   */
  __type?: TValue;
};

/**
 * Options for {@link useEntity}.
 */
export type UseEntityOptions = {
  /**
   * Causes the entity to be fetched immediately when the component using the hook is mounted, or
   * whenever {@link EntityType.fetchUrl} changes.
   *
   * If set, the entity will also be cleared when the component is dismounted.
   */
  fetchOnMount?: boolean;
};

/**
 * Returned by {@link useEntity}.
 */
export type UseEntityHook<TValue> = {
  /**
   * The key that is used to store state related to the entity.
   */
  key: string;
  /**
   * The current value stored for the entity.
   */
  value: TValue | null;
  /**
   * `true` if the entity is loading, `false` otherwise.
   */
  isLoading: boolean;
  /**
   * The error if the fetch attempt fails. `null` if not fetched and during fetching.
   */
  error: any | null;
  /**
   * Causes the entity to be fetched and returns the fetched value (or null).
   */
  fetch: () => Promise<TValue | null>;
  /**
   * Causes the entity to be fetched (fire-and-forget).
   */
  fetchAsync: () => void;
  /**
   * Clears the current value and error for the entity.
   */
  clear: () => void;
};

/**
 * @beta
 *
 * Returns the current state for an entity.
 *
 * @example
 *
 * const MyEntityType: EntityType<{ payloadValue: string }> = {
 *   key: 'MyEntity',
 *   fetchUrl: '/api/my-entity'
 * }
 * ...
 * const myEntity = useEntity(MyEntityType)
 *
 * return (
 *   <div>
 *     <Button onClick={myEntity.fetch}>fetch</Button>
 *     {myEntity.isLoading && <p>Loading...<p>}
 *     {myEntity.value && <p>{myEntity.value.payloadValue}<p>}
 *     {myEntity.error && <p>Oh no! {formatError(myEntity.error)}</p>}
 *   </div>
 * )
 *
 * @see UseEntityHook
 */
export function useEntity<TValue, TPayload = any>(
  /**
   * The type information for the entity.
   */
  type: EntityType<TValue, TPayload>,
  /**
   * The hook options.
   */
  options: UseEntityOptions = {}
): UseEntityHook<TValue> {
  const { key, fetchUrl, fetchErrorMessageFactory, transform } = type;

  const [state, setState] = useContextState<StoredEntityState<TValue>>(key);

  const fetchEntity = useCallback(async (): Promise<TValue | null> => {
    try {
      setState({
        key: key,
        isLoading: true,
        error: null,
        value: null,
      });

      const response = await makeApiRequest<TPayload>(fetchUrl);
      const value = transform
        ? transform(response.payload)
        : response.payload as unknown as TValue

      setState({
        key: key,
        isLoading: false,
        error: null,
        value: value,
      });

      return value ?? null;
    } catch (e: any) {
      if (fetchErrorMessageFactory) {
        e._wasHandledByEntityHook = true;
      }

      const errorObject = errorAsPlainObject(e);

      setState({
        key: key,
        isLoading: false,
        error: errorObject,
        value: null,
      });

      const message = fetchErrorMessageFactory?.(e);
      if (message) {
        toast.error(message.message);
      }

      throw e;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setState, key, fetchUrl]);

  const fetchEntityAsync = useCallback(() => {
    fetchEntity().then().catch(() => {
    });
  }, [fetchEntity]);

  const clear = useCallback(() => {
    setState({
      key: key,
      isLoading: false,
      error: null,
      value: null,
    });
  }, [key, setState]);

  useEffect(() => {
    if (options.fetchOnMount) {
      fetchEntityAsync();
    }

    return () => {
      if (options.fetchOnMount) {
        clear();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchUrl]);

  return {
    key: key,
    value: state?.value ?? null,
    isLoading: state?.isLoading ?? false,
    error: state?.error ?? null,
    fetch: fetchEntity,
    fetchAsync: fetchEntityAsync,
    clear,
  };
}

window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
  // Causes the browser not to log unhandled promise rejection for the error if it was handled by the hook
  if (event.reason._wasHandledByEntityHook) {
    event.preventDefault();
  }
});
