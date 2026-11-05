import type { TUnknownObject } from '@ucode-ts/types'
import { isPlainObject } from 'ucode-loudash'
import type { ZoudCheck } from './core/check.uc.ts'
import { superRefine } from './core/superRefine.uc.ts'
import { _parse } from './core/utils/symbols.uc.ts'
import { whenIsArray, whenIsPlainObject } from './core/utils/whens.uc.ts'
import type { Schema } from './core/validator.uc.ts'
import type { Infer } from './core/validator.uc.ts'
import { object } from './objects/object.uc.ts'

export function property<P extends PropertyKey, V extends Schema>(prop: P, schema: V): ZoudCheck<{ [K in P]: Infer<V> }> {
  return superRefine(
    (value, ctx) => {
      const res = object({ [prop]: schema })[_parse](value, ctx.failFast, ctx.depth)

      if (!res.success) {
        ctx.addIssue(...res.issues)
      } else if (
        // not for arrays
        isPlainObject(value) &&
        exists(value, prop)
      ) {
        ;(value as TUnknownObject)[prop] = (res.value as TUnknownObject)[prop]
      }
    },
    { when: (ctx) => whenIsArray(ctx) || whenIsPlainObject(ctx) },
  )
}
