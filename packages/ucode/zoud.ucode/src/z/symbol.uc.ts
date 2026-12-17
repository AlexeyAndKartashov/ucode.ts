/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isSymbol, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type ZoudCore, ZoudCoreProto, _check, _out, createIssue } from './core/core.uc.ts'

export const symbolName = 'symbol'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [symbolName]: ZoudSymbol
  }
  interface ZoudIssues {
    SYMBOL_INVALID: null
  }
}

export interface ZoudSymbol extends ZoudCore<symbol, symbol> {
  readonly name: typeof symbolName
}

let prototype: ReturnType<typeof getSymbolProto>

function getSymbolProto() {
  return partialPrototypeOf<ZoudSymbol>()(ZoudCoreProto)({
    [_check](ctx) {
      const { value } = ctx
      isSymbol(value) || ctx.addIssue(createIssue('SYMBOL_INVALID', { input: value }))
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function symbol(): ZoudSymbol {
  prototype ??= getSymbolProto()

  return setPrototypeOf<ZoudSymbol>()(prototype)({ name: symbolName })
}
