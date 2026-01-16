import React from 'react';
import { ReduxStateStore } from '@framework/state/store/ReduxStateStore';
import { StateStore } from './StateStore';

export type StateContextValue = {
  store: StateStore
}

export const defaultStateContextValue: StateContextValue = {
  store: new ReduxStateStore()
};

export const StateContext = React.createContext(defaultStateContextValue);
