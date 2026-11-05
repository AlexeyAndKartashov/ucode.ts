import { assertIs, isEqual, isPlainObject, merge, preallocArray, setPrototypeOf } from 'ucode-loudash'
import { invalidSchemaMsg, isSchema } from './utils/isSchema.uc.ts'
import { _check, _parse, _type } from './utils/symbols.uc.ts'
import { type Infer, type SchemaBase, SchemaBaseProto, type SchemaProto } from './validator.uc.ts'

export const intersectionName = 'intersection'
export const _options: unique symbol = Symbol('options')

declare module 'zoud.uc' {
  interface ZoudValidators {
    [intersectionName]: ZoudIntersection
  }
}

export interface ZoudIntersection<L extends SchemaBase = SchemaBase, R extends SchemaBase = SchemaBase> extends SchemaBase<
  Infer<L> & Infer<R>
> {
  name: typeof intersectionName
  [_options]: [L, R]
}

let prototype: SchemaProto<ZoudIntersection>

export function intersection<const L extends SchemaBase, const R extends SchemaBase>(left: L, right: R): ZoudIntersection<L, R>
export function intersection(left: SchemaBase, right: SchemaBase): ZoudIntersection {
  assert(isSchema(left), invalidSchemaMsg(intersectionName, 'left'))
  assert(isSchema(right), invalidSchemaMsg(intersectionName, 'right'))

  prototype ??= setPrototypeOf<SchemaProto<ZoudIntersection>>()(SchemaBaseProto)({
    [_type]: null,

    [_check](ctx, failFast, depth) {
      assertIs<ZoudIntersection>(this)

      const { value } = ctx
      const newValues = failFast ? null : preallocArray(length(this[_options]))

      let idx = -1
      for (const schema of this[_options]) {
        idx++

        const res = schema[_parse](value, failFast, depth)
        if (res.success) {
          newValues && (newValues[idx] = res.value)
        } else {
          ctx.addIssue(...res.issues)
          if (failFast) return
        }
      }

      if (ctx.success && newValues) {
        let isMergeNeeded = false
        const firstValue = newValues[0]

        for (let idx = 1, len = length(newValues); idx < len; idx++) {
          if (!isEqual(firstValue, newValues[idx])) {
            isMergeNeeded = true
            break
          }
        }

        if (isMergeNeeded && isPlainObject(firstValue)) {
          ctx.value = merge({}, ...(newValues as object[]))
        } else {
          ctx.value = firstValue
        }
      }
    },

    // [_extends](other) {
    //   assertIs<ZoudIntersection>(this)

    //   for (const opt of this.options) {
    //     if (unwrapFactory(opt).isExtends(other)) return true
    //   }
    //   return false
    // },
  })

  return setPrototypeOf<ZoudIntersection>()(prototype)({
    name: intersectionName,
    [_options]: [left, right],
  })
}
