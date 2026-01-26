export function replaceItemInArray<TItem>(
  items: TItem[],
  eqFn: (item: TItem) => boolean,
  replacement: TItem
): TItem[] {
  const newItems: TItem[] = []

  for (const item of items) {
    if (eqFn(item)) {
      newItems.push(replacement)
    } else {
      newItems.push(item)
    }
  }

  return newItems
}
