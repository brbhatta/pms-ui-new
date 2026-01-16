import { StateStore } from './StateStore.ts';
import { StoredEntityState } from './StateTypes.ts';

/**
 * Wraps a {@link StateStore}.
 *
 * Is typically instantiated as a global and used to modify entity values
 * from outside the scope of a React component.
 *
 * @see useEntity
 * @see useEntityList
 */
export class EntityStore {
  constructor(private readonly stateStore: StateStore) {
  }

  get = <TValue>(key: string): StoredEntityState<TValue> | null => {
    return this.stateStore.get<StoredEntityState<TValue>>(key);
  };

  /**
   * Returns the payload value for a key.
   * Supports two stored shapes:
   * - StoredEntityState<TValue> (the normal shape used by useEntity)
   * - Raw TValue stored directly (compatibility with callers that set raw payload)
   */
  getValue = <TValue>(key: string): TValue | null => {
    const stored = this.stateStore.get<any>(key);
    if (stored == null) return null;

    // If stored looks like the StoredEntityState wrapper, return .value
    if (typeof stored === 'object' && ('value' in stored) && (('isLoading' in stored) || ('error' in stored) || ('key' in stored))) {
      return (stored as StoredEntityState<TValue>).value ?? null;
    }

    // Otherwise assume the stored item is the raw payload itself
    return stored as TValue;
  };

  set = <TValue>(key: string, state: StoredEntityState<TValue>): void => {
    this.stateStore.set(key, state);
  };

  setValue = <TValue>(key: string, value: TValue | null): void => {
    this.stateStore.set(key, {
      key: key,
      isLoading: false,
      value: value,
      error: null,
    } satisfies StoredEntityState<TValue>);
  };

  clear = () => {
    this.stateStore.clear();
  };

  /**
   * Subscribe/unsubscribe adapters so consumers can listen for key-level changes.
   * Delegates to the underlying StateStore implementation.
   */
  subscribe = (listener: (key: string, value: any | null) => void): void => {
    this.stateStore.subscribe(listener);
  };

  unsubscribe = (listener: (key: string, value: any | null) => void): void => {
    this.stateStore.unsubscribe(listener);
  };
}
