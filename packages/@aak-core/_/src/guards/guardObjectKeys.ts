import type { GuardObjectKeys } from '@aak-core/types'

export function guardObjectKeys<
  const O extends object,
  Keys extends keyof O = keyof O,
  const A extends ReadonlyArray<Keys> = ReadonlyArray<Keys>,
>(arr: GuardObjectKeys<O, A>): A {
  return arr
}
