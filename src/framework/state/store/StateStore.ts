/**
 * Stores state globally by key.
 *
 * It is typically not accessed directly, instead the {@link useContextState} hook or
 * the {@link EntityStore} class is used`.
 */
export interface StateStore {
  get<T extends object>(key: string): T | null

  set<T extends object>(key: string, valueFn: (value: T | null) => T): void

  set<T extends object>(key: string, value: T): void

  delete(key: string): void

  clear(): void

  subscribe(listener: (key: string, value: any | null) => void): void

  unsubscribe(listener: (key: string, value: any | null) => void): void
}

