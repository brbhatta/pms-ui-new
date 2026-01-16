import { useMemo } from 'react';
import { defaultStateContextValue, StateContext, StateContextValue } from './StateContext.ts';
import { StateStore } from './StateStore.ts';

/**
 * Used to provide a context for the state management hooks.
 */
export const StateContextProvider = (props: { store?: StateStore, children: any }) => {
  const { store, children } = props;

  const value: StateContextValue = useMemo(() => ({
    store: store ?? defaultStateContextValue.store,
  }), [store]);

  return (
    <StateContext.Provider value={value}>
      {children}
    </StateContext.Provider>
  );
};
