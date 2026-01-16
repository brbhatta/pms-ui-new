// @ts-ignore
import { StateStore } from './StateStore.ts';

/**
 * @inheritdoc
 */
export class DefaultStateStore implements StateStore {

  private readonly store: Map<string, any> = new Map();
  private readonly listeners: Set<(key: string, value: any | null) => void> = new Set();

  get = <T extends object>(key: string): T | null => {
    return this.store.get(key) ?? null;
  };

  delete = (key: string): void => {
    this.store.delete(key);

    for (const listener of this.listeners) {
      listener(key, null);
    }
  };

  clear = () => {
    const allKeys = Array.from(this.store.keys());
    allKeys.forEach(it => {
      this.delete(it);
    });
  };

  set = <T extends object>(key: string, valueOrFn: T | ((value: T | null) => T)): void => {
    let value;
    if (typeof valueOrFn === 'function') {
      value = valueOrFn(this.get(key));
    } else {
      value = valueOrFn;
    }

    this.store.set(key, value);

    for (const listener of this.listeners) {
      listener(key, value);
    }
  };

  subscribe = (listener: (key: string, value: any | null) => void) => {
    this.listeners.add(listener);
  };

  unsubscribe = (listener: (key: string, value: any | null) => void) => {
    this.listeners.delete(listener);
  };
}
