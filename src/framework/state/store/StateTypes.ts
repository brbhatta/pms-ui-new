
export type StoredEntityState<TValue> = {
  key: string
  isLoading: boolean
  value: TValue | null
  error: any | null
}

export type StoredEntityListState<TItem> = {
  key: string
  pages: { [index: number]: TItem[] }
  hasMore: boolean
  isLoading: boolean
  nextPage: number
  options: {
    fetchOnMount?: boolean
    pageSize?: number
    query?: { [key: string]: string | string[] | null | undefined }
  }
  error: any | null
}

export type StoredActionState<TReturnValue> = {
  key: string
  isInProgress: boolean
  error: any | null
  returnValue: TReturnValue | null
}

export type StoredModalState = {
  key: string
  modalId: string
  isOpen: boolean
}
