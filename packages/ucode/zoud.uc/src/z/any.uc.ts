import { partialPrototypeOf, setPrototypeOf } from 'ucode-loudash'
import { type ZoudCore, ZoudCoreProto, _check, _nullable, _out } from './core/core.uc.ts'

export const anyName = 'any'

declare module 'zoud.uc' {
  interface ZoudTypes {
    [anyName]: ZoudAny
  }
}

export interface ZoudAny extends ZoudCore<any, any> {
  readonly name: typeof anyName

  [_nullable]: true
}

let prototype: ReturnType<typeof getAnyProto>

function getAnyProto() {
  return partialPrototypeOf<ZoudAny>()(ZoudCoreProto as Omit<typeof ZoudCoreProto, typeof _nullable>)({
    [_nullable]: true,
    [_check]() {},
  })
}

export function any(): ZoudAny {
  prototype ??= getAnyProto()

  return setPrototypeOf<ZoudAny>()(prototype)({
    name: anyName,
  })
}
