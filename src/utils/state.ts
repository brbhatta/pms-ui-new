import {entityStateStore} from "@framework/state/store/entityStateStore.ts";
import {StateStore, StoredEntityListState} from "@framework/state";
import {replaceItemInArray} from "@utils/array.ts";

export function replaceListItemInState<TItem>(
  listKey: string,
  eqFn: (item: TItem) => boolean,
  replacement: TItem,
  store: StateStore = entityStateStore
) {
  store.set(listKey, (current: StoredEntityListState<TItem> | null) => {
    if (!current) {
      // TODO update signature in library
      return null as unknown as StoredEntityListState<TItem>
    }

    const newPages: { [index: number]: TItem[] } = {}

    for (const [pageNumber, items] of Object.entries(current.pages)) {
      // @ts-ignore
      newPages[pageNumber] = replaceItemInArray(items, eqFn, replacement)
    }

    return {
      ...current,
      pages: newPages
    }
  })
}

export function replaceItemInState(
  key: string,
  replacement: object,
  store: StateStore = entityStateStore
) {
  const currentState = store.get(key)

  if (!currentState) {
    return null;
  }

  const newState = {
    ...currentState,
    value: { ...replacement }
  };

  store.set(key, newState);

  return newState;
}

export function removeListItemFromState<TItem>(
  listKey: string,
  eqFn: (item: TItem) => boolean,
  store: StateStore = entityStateStore
) {
  store.set(listKey, (current: StoredEntityListState<TItem> | null) => {
    if (!current) {
      // TODO update signature in library
      return null as unknown as StoredEntityListState<TItem>;
    }

    const newPages: { [index: number]: TItem[] } = {};

    for (const [pageNumber, items] of Object.entries(current.pages)) {
      // @ts-ignore
      newPages[pageNumber] = (items as TItem[]).filter(item => !eqFn(item));
    }

    return {
      ...current,
      pages: newPages,
    };
  });
}

export function removeItemFromState(
  key: string,
  store: StateStore = entityStateStore
) {
  const currentState = store.get(key);

  if (!currentState) {
    return null;
  }

  const newState = {
    ...currentState,
    value: null,
  };

  store.set(key, newState);

  return newState;
}
