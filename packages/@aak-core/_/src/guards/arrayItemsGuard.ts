import type { StrictArrayItems } from '@aak-core/types'

export function arrayItemsGuard<const I>() {
  return <const A extends ReadonlyArray<I>>(arr: A & StrictArrayItems<I, A>): A => arr
}
