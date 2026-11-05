import { assign, isPlainObject } from 'ucode-loudash'
import type { ZoudCheck } from './core/check.uc.ts'
import { superRefine } from './core/superRefine.uc.ts'
import { _parse } from './core/utils/symbols.uc.ts'
import { whenIsArray, whenIsPlainObject } from './core/utils/whens.uc.ts'
import type { Infer } from './core/validator.uc.ts'
import { type ObjectArg, object } from './objects/object.uc.ts'

export function properties<S extends ObjectArg>(shape: S): ZoudCheck<Infer<S>> {
  return superRefine(
    (value, ctx) => {
      const res = object(shape)[_parse](value, ctx.failFast, ctx.depth)

      if (!res.success) {
        ctx.addIssue(...res.issues)
      } else if (isPlainObject(value)) {
        // not for arrays
        assign(value, res.value as object)
      }
    },
    { when: (ctx) => whenIsArray(ctx) || whenIsPlainObject(ctx) },
  )
}
