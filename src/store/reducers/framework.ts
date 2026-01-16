import {createSlice, PayloadAction} from '@reduxjs/toolkit';

export interface Framework {
  /**
   * Generic key/value storage used by framework hooks (useContextState/useEntity/etc.).
   *
   * The legacy implementation used a Map<string, any>. We keep the same behavior here.
   */
  byKey: Record<string, unknown>;
}

const initialState: Framework = {
  byKey: {},
};

export const frameworkSlice = createSlice({
  name: 'frameworkState',
  initialState,
  reducers: {
    setKey: (state, action: PayloadAction<{ key: string; value: unknown }>) => {
      state.byKey[action.payload.key] = action.payload.value;
    },
    deleteKey: (state, action: PayloadAction<{ key: string }>) => {
      delete state.byKey[action.payload.key];
    },
    clearAll: (state) => {
      state.byKey = {};
    },
  },
});

export const { setKey, deleteKey, clearAll } = frameworkSlice.actions;

export const selectFrameworkValue = <TValue = unknown>(store: { framework: Framework}, key: string): TValue | null => {
  return (store.framework.byKey[key] as TValue | undefined) ?? null;
};

export default frameworkSlice.reducer;
