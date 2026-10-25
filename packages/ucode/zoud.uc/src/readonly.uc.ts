import type { Assign } from '@ucode-ts/types'
import type { _type } from './core/symbols.uc.ts'
import type { Infer, Validator } from './core/validator.uc.ts'

declare module 'zoud.uc' {
  interface ZoudValidators {
    // `ZoudReadonly` is a proxy-validator without own `name` property (which is discriminant for all validators).
    // Thats why this validator shouldn't be added to `ZoudValidators` scope
    // readonly: ZoudReadonly
  }
}

export type ZoudReadonly<V extends Validator = Validator> = Assign<V, { [_type]: Readonly<Infer<V>> }>

export function readonly<V extends Validator>(arg: V): Readonly<ZoudReadonly<V>>
export function readonly(arg: Validator): Readonly<ZoudReadonly> {
  return { ...arg } as ZoudReadonly
}
