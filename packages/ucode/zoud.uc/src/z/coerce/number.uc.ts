import type { Assign } from '@ucode-ts/types'
import { partialPrototypeOf, setPrototypeOf } from 'ucode-loudash'
import { _check, type _in } from '../core/core.uc.ts'
import { type ZoudNumber, getNumberProto } from '../numbers/number.uc.ts'

const coercedNumberName = 'coercedNumber'

declare module 'zoud.uc' {
  interface ZoudTypes {
    [coercedNumberName]: ZoudCoercedNumber
  }
}

export interface ZoudCoercedNumber extends Assign<
  ZoudNumber,
  {
    readonly name: typeof coercedNumberName
    [_in]: unknown
  }
> {}

let prototype: ReturnType<typeof getCoercedNumberProto>

function getCoercedNumberProto() {
  return partialPrototypeOf<ZoudCoercedNumber>()(getNumberProto() as Omit<ReturnType<typeof getNumberProto>, 'name'>)({
    [_check](ctx) {
      ctx.value = +(ctx.value as any)
    },
  })
}

export function number(): ZoudCoercedNumber {
  prototype ??= getCoercedNumberProto()

  return setPrototypeOf<ZoudCoercedNumber>()(prototype)({ name: coercedNumberName })
}
