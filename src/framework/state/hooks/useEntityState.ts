import { EntityType, useEntity } from './useEntity.ts';

/**
 * Returned by {@link useEntityState}.
 */
export type UseEntityStateHook<TValue> = [
  value: TValue | null,
  isLoading: boolean,
  error: any | null
]

/**
 * @beta
 *
 * Simplified version of {@link useEntity} that only returns the most common state fields in a destructible array.
 *
 * Array content: `[value, isLoading, error]`
 *
 * @example
 *
 * const MyEntityType: EntityType<{ payloadValue }> = {
 *   key: 'MyEntity',
 *   fetchUrl: '/api/my-entity'
 * }
 * ...
 * const [value, isLoading, error] = useEntityState(MyEntityType)
 *
 * return (
 *   <div>
 *     {isLoading && <p>Loading...<p>}
 *     {value && <p>{value.payloadValue}<p>}
 *     {error && <p>Oh no! {formatError(error)}</p>}
 *   </div>
 * )
 * @see useEntity
 */
export function useEntityState<TValue>(type: EntityType<TValue>): UseEntityStateHook<TValue> {
  const entity = useEntity(type)
  return [entity.value, entity.isLoading, entity.error]
}
