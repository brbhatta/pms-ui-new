import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { StateContext } from './StateContext';

export type UseContextStateHook<TValue extends object> = [
  state: TValue | null,
  set: (value: TValue | ((value: TValue | null) => TValue)) => void
]

/**
 * Accesses keyed state values from the current {@link StateContext}.
 *
 * It is typically not used directly, instead use the `useAction`, `useEntity`, etc. hooks.
 */
export function useContextState<TValue extends object>(key: string): UseContextStateHook<TValue> {
  const { store: { get, set, subscribe, unsubscribe } } = useContext(StateContext)

  const [state, setState] = useState<TValue | null>(get(key))

  const handleStateChanged = useCallback((updatedKey: string, value: TValue | null) => {
    if (updatedKey === key) {
      setState(value)
    }
  }, [setState, key])

  const setWithKey = useCallback((value: TValue | ((value: TValue | null) => TValue)) => {
    set(key, value as any)
  }, [key, set])

  useEffect(() => {
    subscribe(handleStateChanged)

    return () => unsubscribe(handleStateChanged)
  }, [subscribe, unsubscribe, handleStateChanged])

  return useMemo(() => ([
    state,
    setWithKey,
  ]), [state, setWithKey])
}
