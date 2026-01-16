import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { authSlice } from '@app/store/reducers/auth';
import { uiSlice } from '@app/store/reducers/ui';
import { frameworkSlice } from '@app/store/reducers/framework.ts';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';

const reducers = {
  auth: authSlice.reducer,
  ui: uiSlice.reducer,
  framework: frameworkSlice.reducer,
};

const rootReducer = combineReducers(reducers);
export type RootState = ReturnType<typeof rootReducer>;

const PERSIST_KEY = 'pmsui:session-token';

const loadState = (): Partial<RootState> | undefined => {
  try {
    const serializedState = localStorage.getItem(PERSIST_KEY);
    if (!serializedState) return undefined;
    return JSON.parse(serializedState) as Partial<RootState>;
  } catch (err) {
    console.warn('Failed to load persisted state', err);
    return undefined;
  }
};

const saveState = (state: RootState) => {
  try {
    const serializedState = JSON.stringify({ auth: state.auth });
    localStorage.setItem(PERSIST_KEY, serializedState);
  } catch (err) {
    console.warn('Failed to save state', err);
  }
};

const preloadedState = loadState();

const store = configureStore({
  reducer: rootReducer,
  preloadedState,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});

store.subscribe(() => saveState(store.getState()));

export default store;

export const useAppDispatch = () => useDispatch<ReduxDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

/* Types */
export type ReduxDispatch = typeof store.dispatch;
