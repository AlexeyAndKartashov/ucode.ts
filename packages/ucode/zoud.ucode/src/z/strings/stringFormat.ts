/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isFunction, isRegExp, isString, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type ZoudBrand, type ZoudCore, ZoudCoreProto, type ZoudIssueData, _check, createIssue } from '../core/core.uc.ts'

export const stringFormatName = 'stringFormat'
const _fn = Symbol('fn')
const _ptrn = Symbol('pattern')

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [stringFormatName]: ZoudStringFormat
  }
}

interface _ZoudStringFormat<Name extends string = string> extends ZoudCore<string, string> {
  readonly name: typeof stringFormatName

  readonly format: Name
  [_fn]: ZoudStringFormatFn
  [_ptrn]: RegExp | null
}

export type ZoudStringFormat<Name extends string = string> = ZoudBrand<_ZoudStringFormat<Name>, Name, 'inout'>

type ZoudStringFormatFn = (arg: string) => boolean

let prototype: ReturnType<typeof getStringFormatProto>

function getStringFormatProto() {
  return partialPrototypeOf<ZoudStringFormat>()(ZoudCoreProto)({
    [_check](ctx) {
      const { value } = ctx
      if (!isString(value) || !this[_fn](value)) {
        const iss: ZoudIssueData<'STRING_INVALID'> = {
          input: value,
          format: this.format,
        }
        const pattern = this[_ptrn]
        if (pattern) iss.pattern = pattern

        ctx.addIssue(createIssue('STRING_INVALID', iss))
      }
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function stringFormat<const N extends string>(name: N, regExpOrFn: RegExp | ZoudStringFormatFn): ZoudStringFormat<N>
export function stringFormat(name: string, regExpOrFn: RegExp | ZoudStringFormatFn): ZoudStringFormat {
  prototype ??= getStringFormatProto()

  return setPrototypeOf<ZoudStringFormat>()(prototype)({
    name: stringFormatName,
    format: name,
    [_ptrn]: isFunction(regExpOrFn) ? null : regExpOrFn,
    // prettier-ignore
    [_fn]: isRegExp(regExpOrFn)
      ? ((arg: string) => !!match(arg, regExpOrFn))
      : regExpOrFn,
  })
}
