import store from '@app/store/store';
import { clearAll, deleteKey, selectFrameworkValue, setKey } from '@app/store/reducers/framework.ts';
import type { StateStore } from './StateStore.ts';

/**
 * Redux-backed implementation of {@link StateStore}.
 *
 * Why this exists:
 * - Redux is the source of truth.
 * - But legacy framework hooks expect a StateStore with subscribe(listener(key,value)).
 *
 * This adapter keeps the old API, while storing the actual values in Redux.
 */
export class ReduxStateStore implements StateStore {
  private readonly listeners: Set<(key: string, value: any | null) => void> = new Set();

  /** Cache previous values to emit key-level change notifications like DefaultStateStore did. */
  private unsubscribeFromRedux: (() => void) | null = null;

  /** Cache previous values to emit key-level change notifications like DefaultStateStore did. */
  private prevByKey: Record<string, unknown> = {};

  get = <T extends object>(key: string): T | null => {
    return selectFrameworkValue<T>(store.getState(), key);
  };

  delete = (key: string): void => {
    store.dispatch(deleteKey({ key }));
  };

  clear = (): void => {
    store.dispatch(clearAll());
  };

  set = <T extends object>(key: string, valueOrFn: T | ((value: T | null) => T)): void => {
    const nextValue = typeof valueOrFn === 'function' ? (valueOrFn as (v: T | null) => T)(this.get(key)) : valueOrFn;
    store.dispatch(setKey({ key, value: nextValue }));
  };

  subscribe = (listener: (key: string, value: any | null) => void): void => {
    this.listeners.add(listener);

    // Start a single Redux subscription when the first listener subscribes.
    if (!this.unsubscribeFromRedux) {
      this.prevByKey = { ...store.getState().framework.byKey };
      this.unsubscribeFromRedux = store.subscribe(() => {
        const nextByKey = store.getState().framework.byKey;

        // Emit notifications for changed keys
        const keys = new Set([...Object.keys(this.prevByKey), ...Object.keys(nextByKey)]);

        for (const key of keys) {
          const prev = this.prevByKey[key];
          const next = nextByKey[key];

          if (prev !== next) {
            // If deleted, emit null (matches DefaultStateStore behavior)
            const valueToEmit = typeof next === 'undefined' ? null : next;
            for (const l of this.listeners) {
              l(key, valueToEmit);
            }
          }
        }

        this.prevByKey = { ...nextByKey };
      });
    }
  };

  unsubscribe = (listener: (key: string, value: any | null) => void): void => {
    this.listeners.delete(listener);

    // Stop Redux subscription when no listeners remain.
    if (this.listeners.size === 0 && this.unsubscribeFromRedux) {
      this.unsubscribeFromRedux();
      this.unsubscribeFromRedux = null;
      this.prevByKey = {};
    }
  };
}
