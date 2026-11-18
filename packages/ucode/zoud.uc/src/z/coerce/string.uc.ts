import type { Assign } from '@ucode-ts/types'
import { partialPrototypeOf, setPrototypeOf } from 'ucode-loudash'
import { _check, type _in } from '../core/core.uc.ts'
import { type ZoudString, getStringProto } from '../strings/string.uc.ts'

const coercedStringName = 'coercedString'

declare module 'zoud.uc' {
  interface ZoudTypes {
    [coercedStringName]: ZoudCoercedString
  }
}

export interface ZoudCoercedString extends Assign<
  ZoudString,
  {
    readonly name: typeof coercedStringName
    [_in]: unknown
  }
> {}

let prototype: ReturnType<typeof getCoercedStringProto>

function getCoercedStringProto() {
  return partialPrototypeOf<ZoudCoercedString>()(getStringProto())({
    [_check](ctx) {
      ctx.value = `${ctx.value}`
    },
  })
}

export function string(): ZoudCoercedString {
  prototype ??= getCoercedStringProto()

  return setPrototypeOf<ZoudCoercedString>()(prototype)({
    name: coercedStringName,
    minLength: null,
    maxLength: null,
  })
}
