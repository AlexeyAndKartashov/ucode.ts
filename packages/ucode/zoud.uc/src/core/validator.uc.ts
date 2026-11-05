import type { Assign, IsEqual, KeyofUnion, ObjectMethods, Pretty, Satisfies } from '@ucode-ts/types'
import { clone, isFunction, reallocArray } from 'ucode-loudash'
import { type ZoudValidators } from 'zoud.uc'
import { catchFactory } from './catch.uc.ts'
import { type ZoudCheck, type ZoudCheckCtx, type ZoudCheckFn, check, getCheckFn, getCheckWhen, isCheckCatch } from './check.uc.ts'
import { type ZoudIntersection, intersection } from './intersection.uc.ts'
import { type ZoudOverwriteFn, overwrite } from './overwrite.uc.ts'
import { type ZoudRefineFn, type ZoudRefineParams, refine } from './refine.uc.ts'
import { type ZoudSuperRefineFn, type ZoudSuperRefineParams, superRefine } from './superRefine.uc.ts'
import { type ZoudUnion, union } from './union.uc.ts'
import { UNDEFINED } from './utils/consts.uc.ts'
import { type Ctx, createCtx } from './utils/context.uc.ts'
import { createIssue } from './utils/issue.uc.ts'
import {
  _check,
  _checks,
  _ctx,
  _default,
  _getDefault,
  _getPrefault,
  _hasChecks,
  _hasWhenableChecks,
  _nullable,
  _optional,
  _parse,
  _prefault,
  _type,
} from './utils/symbols.uc.ts'
import type { ParseResult, ZoudBrand } from './utils/types.uc.ts'
import { type MaybeGetter, unwrapGetter } from './utils/unwrapGetter.uc.ts'
import { type ZoudXor, xor } from './xor.uc.ts'

declare module 'zoud.uc' {
  interface ZoudValidators {}
  interface ZoudCustomCode {}
  interface ZoudIssueData extends ZoudCustomCode {
    NONNULLABLE_INVALID: null
    REQUIRED_INVALID: null
    CUSTOM: null
  }
}

// @ts-expect-error
type _ZoudSchemaTest =
  // prettier-ignore
  SchemaTest<ZoudValidators>
type SchemaTest<T extends { [K in keyof T]: { name: K } }> = T

export type KnownSchema = ZoudValidators[keyof ZoudValidators]

// export type VType<In = unknown, Out = In> = { in: In; out: Out }

// export type _Infer<V> =
//   V extends { [_type]: infer T extends VType } ? T
//   : V extends () => { [_type]: infer T extends VType } ? T
//   : never

// export type Infer<V> = _Infer<V>['out']
// // `Pretty` for minimize the count of errors about recursion
// export type Input<V extends ValidatorArg> = Pretty<_Infer<V>['in']>
// // `Pretty` for minimize the count of errors about recursion
// export type Output<V extends ValidatorArg> = Pretty<_Infer<V>['out']>

// export type Infer<V> =
//   V extends { [_type]: infer T; [_brand]: infer B } ? T & B
//   : V extends () => { [_type]: infer T; [_brand]: infer B } ? T & B
//   : never

export type Infer<V> =
  V extends { [_type]: infer T } ? T
  : V extends () => { [_type]: infer T } ? T
  : never

// prettier-ignore
export type SchemaBase<T = unknown> = {
  name: string
  [_type]: T
  [_default]?: MaybeGetter<T> // todo: should be out type
  [_prefault]?: MaybeGetter<T> // todo: should be in type

  [_nullable]?: MaybeGetter<boolean | undefined>
  [_optional]?: MaybeGetter<boolean | undefined>

  [_parse]<Self extends SchemaBase>(this: Self, arg: unknown, failFast: boolean, depth: number): Ctx
  [_hasWhenableChecks]?: boolean
  [_check]<Self extends SchemaBase>(this: Self, ctx: Ctx, failFast: boolean, depth: number): void
  [_checks]?: Array<ZoudCheck>
  check<Self extends SchemaBase>(this: Self, ...checks: Array<ZoudCheck<Infer<Self>> | ZoudCheckFn<Infer<Self>>>): Self
  [_hasChecks]<Self extends SchemaBase>(this: Self): boolean

  validate<Self extends SchemaBase>(this: Self, arg: unknown): arg is Infer<Self>
  safeParse<Self extends SchemaBase>(this: Self, arg: unknown): ParseResult<Infer<Self>>
  parse<Self extends SchemaBase>(this: Self, arg: unknown): Infer<Self>

  [_getDefault]<Self extends SchemaBase>(this: Self): Infer<Self> | typeof UNDEFINED
  default<Self extends SchemaBase, const D extends MaybeGetter<Infer<Self>>>(this: Self, arg: D): Self

  [_getPrefault]<Self extends SchemaBase>(this: Self): Infer<Self> | typeof UNDEFINED
  prefault<Self extends SchemaBase>(this: Self, arg: MaybeGetter<Infer<Self>>): Self

  clone<Self>(this: Self): Self
  overwrite<Self extends SchemaBase>(this: Self, fn: ZoudOverwriteFn<Infer<Self>>): Self
  refine<Self extends SchemaBase>(this: Self, fn: ZoudRefineFn<Infer<Self>>, params?: ZoudRefineParams | null | undefined): Self
  superRefine<Self extends SchemaBase>(this: Self, fn: ZoudSuperRefineFn<Infer<Self>>, params?: ZoudSuperRefineParams | null | undefined): Self
  catch<Self extends SchemaBase>(this: Self, val: MaybeGetter<Infer<Self>>): Self

  apply<Self extends SchemaBase, Result extends SchemaBase, Args extends unknown[] = unknown[]>(
    this: Self,
    cb: (schema: NoInfer<Self>, ...args: Args) => Result,
    ...args: NoInfer<Args>
  ): NoInfer<Result>

  and<Self extends SchemaBase, V extends SchemaBase>(this: Self, schema: V): ZoudIntersection<Self, V>
  or<Self extends SchemaBase, V extends SchemaArg>(this: Self, schema: V): ZoudUnion<[Self, V]>
  xor<Self extends SchemaBase, V extends SchemaArg>(this: Self, schema: V): ZoudXor<[Self, V]>

  // [_extends]?: <Self extends Validator>(this: Self, v: ZoudValidators[keyof ZoudValidators]) => boolean
  // isExtends<Self extends Validator>(this: Self, v: ValidatorArg): boolean

  nullish<Self extends SchemaBase>(this: Self): Assign<Self, {
    [_type]: Infer<Self> | null | undefined
    [_nullable]: true
    [_optional]: true
  }>

  nullable<Self extends SchemaBase>(this: Self): Assign<Self, {
    [_type]: Infer<Self> | null
    [_nullable]: true
  }>

  optional<Self extends SchemaBase>(this: Self): Assign<Self, {
    [_type]: Infer<Self> | undefined
    [_optional]: true
  }>

  nonnullish<Self extends SchemaBase>(this: Self): Assign<Self, {
    [_type]: Exclude<Infer<Self>, null | undefined>
    [_nullable]: false
    [_optional]: false
  }>

  nonnullable<Self extends SchemaBase>(this: Self): Assign<Self, {
    [_type]: Exclude<Infer<Self>, null>
    [_nullable]: false
  }>

  nonoptional<Self extends SchemaBase>(this: Self): Assign<Self, {
    [_type]: Exclude<Infer<Self>, undefined>
    [_optional]: false
  }>

  brand<Self extends SchemaBase, const B extends string>(this: Self, brand: B): Assign<Self, { [_type]: Infer<Self> & ZoudBrand<B> }>

  // array<Self extends Validator>(this: Self): ZoudArray<Self>
}

export type SchemaArg<S extends SchemaBase = SchemaBase> = S

// export type Schema<S extends ZoudValidators[keyof ZoudValidators] = ZoudValidators[keyof ZoudValidators]> = S
// export type Schema = ZoudValidators[keyof ZoudValidators]

export type NullablesOptionalsValidatorsName = Satisfies<
  'nullish' | 'nullable' | 'optional' | 'nonnullish' | 'nonnullable' | 'nonoptional',
  keyof ZoudValidators
>

type SchemaProtoRequiredProps = Satisfies<typeof _type | typeof _check, keyof SchemaBase>

// // export type ValidatorPrototype<V extends Validator> = Pretty<Pick<V, typeof _type> & ObjectMethods<V>>
// export type ValidatorPrototype<V extends SchemaBase> = Omit<V, keyof typeof ValidatorBaseProto>
// // export type ValidatorProps<V extends Validator> = Omit<V, keyof ValidatorPrototype<V>>
// export const ValidatorBaseProto: Omit<SchemaBase, 'name' | typeof _type | typeof _check> = {

// export type ValidatorPrototype<V extends Validator> = Pretty<Pick<V, typeof _type> & ObjectMethods<V>>
export type SchemaProto<S extends SchemaBase> = Pretty<Pick<S, typeof _type> & ObjectMethods<S>>
// export type SchemaProto<S extends SchemaBase> = _SchemaProto<S>
// // prettier-ignore
// export type _SchemaProto<
//   S extends SchemaBase,
//   OwnProps = SchemaOwnProps<S>,
// > = Pretty<Omit<S, keyof OwnProps | SchemaProtoRequiredProps> & Partial<OwnProps> & Required<Pick<S, SchemaProtoRequiredProps>>>

// SchemaProtoRequiredProps

// prettier-ignore
export type SchemaOwnProps<S extends SchemaBase> = {
  [K in keyof S as K extends keyof SchemaBase
    // ? SchemaBase[K] extends S[K]
    ? IsEqual<S[K], SchemaBase[K]> extends true
      ? never
      : K
    : K
  ]: S[K]
}
// Pretty<Required<Pick<S, SchemaProtoRequiredProps>> & Omit<S, SchemaProtoRequiredProps>>
// Pretty<Pick<S, typeof _type> & ObjectMethods<S>>
// Pretty<Required<Pick<S, SchemaProtoRequiredProps>> & Omit<S, SchemaProtoRequiredProps>>
//Pretty</* Required<Pick<S, SchemaProtoRequiredProps>> & */ Partial<Omit<S, SchemaProtoRequiredProps>>>
// Pretty<Required<Pick<S, SchemaProtoRequiredProps>> & Omit<S, SchemaProtoRequiredProps>>
// Pretty<S & Omit<S, keyof BaseProto>>
// export type ValidatorProps<V extends Validator> = Omit<V, keyof ValidatorPrototype<V>>

const MAX_DEPTH = 128

function baseProto<const P extends Omit<SchemaBase, 'name' | SchemaProtoRequiredProps>>(p: P): P {
  return p
}

export const SchemaBaseProto = baseProto({
  // name: 'base',

  default(val) {
    const v = this.clone()
    v[_default] = val
    return v
  },

  prefault(val) {
    const v = this.clone()
    v[_prefault] = val
    return v
  },

  [_getDefault]() {
    const self = this
    return exists(this, _default) ? (unwrapGetter(this[_default]) as Infer<typeof self>) : UNDEFINED
  },

  [_getPrefault]() {
    const self = this
    return exists(this, _prefault) ? (unwrapGetter(this[_prefault]) as Infer<typeof self>) : UNDEFINED
  },

  // abstract
  // [_check](arg, failFast, depth) {},

  [_parse](arg, failFast, depth) {
    assert(depth < MAX_DEPTH, `ZoudRuntimeError: Maximum schema depth (${MAX_DEPTH}) exceeded. Possible circular reference.`)

    if (arg === UNDEFINED) {
      const defVal = this[_getDefault]()
      if (defVal !== UNDEFINED) {
        return createCtx(defVal)
      } else {
        arg = this[_getPrefault]()
      }
    }

    const ctx = createCtx(arg)

    if (ctx.value === UNDEFINED) {
      ctx.value = null
      if (!unwrapGetter(this[_optional])) {
        ctx.addIssue(createIssue('REQUIRED_INVALID', { input: null }))
      }
    } else if (ctx.value === null) {
      if (!unwrapGetter(this[_nullable])) {
        ctx.addIssue(createIssue('NONNULLABLE_INVALID', { input: null }))
      }
    } else {
      this[_check](ctx, failFast, depth)
    }

    const mainIsSuccess = ctx.success
    if (!mainIsSuccess && (failFast || !this[_hasWhenableChecks])) return ctx

    const checks = this[_checks]
    if (!checks) return ctx

    const checksLen = length(checks)
    if (!checksLen) return ctx

    const payload: ZoudCheckCtx = {
      [_ctx]: ctx,
      // aborted: false,
      issues: ctx.issues,
      value: ctx.value,
      failFast,
      depth,
      addIssue: (...issues) => ctx.addIssue(...issues),
    }

    for (let idx = 0; idx < checksLen; idx++) {
      const check = checks[idx]
      if (!check) continue

      const when = getCheckWhen(check)
      if (!when || when(payload)) {
        payload.value = ctx.value

        getCheckFn(check)(payload)

        ctx.value = payload.value

        if (payload.aborted || (failFast && mainIsSuccess && !ctx.success)) {
          let hasFutherCatch = false

          for (let scanIdx = idx + 1; scanIdx < checksLen; scanIdx++) {
            if (isCheckCatch(checks[scanIdx])) {
              hasFutherCatch = true
              idx = scanIdx - 1
              break
            }
          }

          if (!hasFutherCatch) {
            break
          }
        }
      }
    }

    return ctx
  },

  validate(arg): arg is Infer<typeof self> {
    const self = this
    return this[_parse](arg, true, 0).success
  },

  safeParse(arg) {
    const self = this
    const { success, issues, value } = this[_parse](arg, false, 0)

    if (success) {
      return {
        success,
        data: value as Infer<typeof self>,
      }
    }

    return {
      success,
      issues,
    }
  },

  parse(arg) {
    const res = this.safeParse(arg)

    if (!res.success) die(res)
    return res.data
  },

  clone() {
    return clone(this)
  },

  [_hasChecks]() {
    return !!(this[_checks] && length(this[_checks]))
  },

  check(...checks) {
    const v = this.clone()
    const checksLen = length(checks)

    if (checksLen) {
      v[_checks] ??= []

      const len = length(v[_checks])
      const newLen = len + checksLen

      reallocArray(v[_checks], newLen)

      let idx = len - 1
      for (const checkItem of checks) {
        idx++

        if (isFunction(checkItem)) {
          v[_checks][idx] = check(checkItem) as ZoudCheck
        } else {
          v[_checks][idx] = checkItem as ZoudCheck
          v[_hasWhenableChecks] ||= !!getCheckWhen(checkItem as ZoudCheck)
        }
      }
    }

    return v
  },

  overwrite(fn) {
    return this.check(overwrite(fn))
  },

  refine(fn, params) {
    return this.check(refine(fn, params))
  },

  superRefine(fn, params) {
    return this.check(superRefine(fn, params))
  },

  catch(val) {
    return catchFactory(this, val)
  },

  apply(cb, ...args) {
    return cb(this, ...args)
  },

  and(schema) {
    return intersection(this, schema)
  },

  or(schema) {
    return union([this, schema])
  },

  xor(schema) {
    return xor([this, schema])
  },

  nullish() {
    const v = this.clone()
    v[_nullable] = true
    v[_optional] = true
    return v as any
  },

  nullable() {
    const v = this.clone()
    v[_nullable] = true
    return v as any
  },

  optional() {
    const v = this.clone()
    v[_optional] = true
    return v as any
  },

  nonnullish() {
    const v = this.clone()
    v[_nullable] = false
    v[_optional] = false
    return v as any
  },

  nonnullable() {
    const v = this.clone()
    v[_nullable] = false
    return v as any
  },

  nonoptional() {
    const v = this.clone()
    v[_optional] = false
    return v as any
  },

  brand() {
    return this.clone() as any
  },

  // array() {
  //   return array(this)
  // },

  // isExtends(arg) {
  //   // if (length(this[_refines]) || length(other[_refines])) return false

  //   const other = unwrapFactory(arg) as KnownValidator

  //   if (other.name === 'any' || other.name === 'unknown') return true
  //   if (other.name === 'never') return false

  //   if (unwrapFactory(this[_nullable]) && !unwrapFactory(other[_nullable])) return false
  //   if (unwrapFactory(this[_optional]) && !unwrapFactory(other[_optional])) return false

  //   switch (other.name) {
  //     case 'nonnullable':
  //     case 'nonnullish':
  //     case 'nonoptional':
  //     case 'nullable':
  //     case 'nullish':
  //     case 'optional':
  //       return this.isExtends(other.unwrap())

  //     case 'union':
  //     case 'xor': {
  //       for (const opt of other.options) {
  //         if (this.isExtends(opt)) return true
  //       }
  //       return false
  //     }

  //     case 'intersection': {
  //       // all should be extends
  //       for (const opt of other.options) {
  //         if (!this.isExtends(opt)) return false
  //       }
  //       return true
  //     }
  //   }

  //   return this[_extends]?.(other) ?? false
  // },
})

// export const SchemaBaseProto: Omit<SchemaBase, 'name' | SchemaProtoRequiredProps> = {
//   // name: 'base',

//   default(val) {
//     const v = this.clone()
//     v[_default] = val
//     return v
//   },

//   prefault(val) {
//     const v = this.clone()
//     v[_prefault] = val
//     return v
//   },

//   [_getDefault]() {
//     const self = this
//     return exists(this, _default) ? (unwrapGetter(this[_default]) as Infer<typeof self>) : UNDEFINED
//   },

//   [_getPrefault]() {
//     const self = this
//     return exists(this, _prefault) ? (unwrapGetter(this[_prefault]) as Infer<typeof self>) : UNDEFINED
//   },

//   // abstract
//   // [_check](arg, failFast, depth) {},

//   [_parse](arg, failFast, depth) {
//     assert(depth < MAX_DEPTH, `ZoudRuntimeError: Maximum schema depth (${MAX_DEPTH}) exceeded. Possible circular reference.`)

//     if (arg === UNDEFINED) {
//       const defVal = this[_getDefault]()
//       if (defVal !== UNDEFINED) {
//         return createCtx(defVal)
//       } else {
//         arg = this[_getPrefault]()
//       }
//     }

//     const ctx = createCtx(arg)

//     if (ctx.value === UNDEFINED) {
//       ctx.value = null
//       if (!unwrapGetter(this[_optional])) {
//         ctx.addIssue(createIssue('REQUIRED_INVALID', { input: null }))
//       }
//     } else if (ctx.value === null) {
//       if (!unwrapGetter(this[_nullable])) {
//         ctx.addIssue(createIssue('NONNULLABLE_INVALID', { input: null }))
//       }
//     } else {
//       this[_check](ctx, failFast, depth)
//     }

//     const mainIsSuccess = ctx.success
//     if (!mainIsSuccess && (failFast || !this[_hasWhenableChecks])) return ctx

//     const checks = this[_checks]
//     if (!checks) return ctx

//     const checksLen = length(checks)
//     if (!checksLen) return ctx

//     const payload: ZoudCheckCtx = {
//       [_ctx]: ctx,
//       // aborted: false,
//       issues: ctx.issues,
//       value: ctx.value,
//       failFast,
//       depth,
//       addIssue: (...issues) => ctx.addIssue(...issues),
//     }

//     for (let idx = 0; idx < checksLen; idx++) {
//       const check = checks[idx]
//       if (!check) continue

//       const when = getCheckWhen(check)
//       if (!when || when(payload)) {
//         payload.value = ctx.value

//         getCheckFn(check)(payload)

//         ctx.value = payload.value

//         if (payload.aborted || (failFast && mainIsSuccess && !ctx.success)) {
//           let hasFutherCatch = false

//           for (let scanIdx = idx + 1; scanIdx < checksLen; scanIdx++) {
//             if (isCheckCatch(checks[scanIdx])) {
//               hasFutherCatch = true
//               idx = scanIdx - 1
//               break
//             }
//           }

//           if (!hasFutherCatch) {
//             break
//           }
//         }
//       }
//     }

//     return ctx
//   },

//   validate(arg): arg is Infer<typeof self> {
//     const self = this
//     return this[_parse](arg, true, 0).success
//   },

//   safeParse(arg) {
//     const self = this
//     const { success, issues, value } = this[_parse](arg, false, 0)

//     if (success) {
//       return {
//         success,
//         data: value as Infer<typeof self>,
//       }
//     }

//     return {
//       success,
//       issues,
//     }
//   },

//   parse(arg) {
//     const res = this.safeParse(arg)

//     if (!res.success) die(res)
//     return res.data
//   },

//   clone() {
//     return clone(this)
//   },

//   [_hasChecks]() {
//     return !!(this[_checks] && length(this[_checks]))
//   },

//   check(...checks) {
//     const v = this.clone()
//     const checksLen = length(checks)

//     if (checksLen) {
//       v[_checks] ??= []

//       const len = length(v[_checks])
//       const newLen = len + checksLen

//       reallocArray(v[_checks], newLen)

//       let idx = len - 1
//       for (const checkItem of checks) {
//         idx++

//         if (isFunction(checkItem)) {
//           v[_checks][idx] = check(checkItem) as ZoudCheck
//         } else {
//           v[_checks][idx] = checkItem as ZoudCheck
//           v[_hasWhenableChecks] ||= !!getCheckWhen(checkItem as ZoudCheck)
//         }
//       }
//     }

//     return v
//   },

//   overwrite(fn) {
//     return this.check(overwrite(fn))
//   },

//   refine(fn, params) {
//     return this.check(refine(fn, params))
//   },

//   superRefine(fn, params) {
//     return this.check(superRefine(fn, params))
//   },

//   catch(val) {
//     return catchFactory(this, val)
//   },

//   apply(cb, ...args) {
//     return cb(this, ...args)
//   },

//   and(schema) {
//     return intersection(this, schema)
//   },

//   or(schema) {
//     return union([this, schema])
//   },

//   xor(schema) {
//     return xor([this, schema])
//   },

//   nullish() {
//     const v = this.clone()
//     v[_nullable] = true
//     v[_optional] = true
//     return v as any
//   },

//   nullable() {
//     const v = this.clone()
//     v[_nullable] = true
//     return v as any
//   },

//   optional() {
//     const v = this.clone()
//     v[_optional] = true
//     return v as any
//   },

//   nonnullish() {
//     const v = this.clone()
//     v[_nullable] = false
//     v[_optional] = false
//     return v as any
//   },

//   nonnullable() {
//     const v = this.clone()
//     v[_nullable] = false
//     return v as any
//   },

//   nonoptional() {
//     const v = this.clone()
//     v[_optional] = false
//     return v as any
//   },

//   brand() {
//     return this.clone() as any
//   },

//   // array() {
//   //   return array(this)
//   // },

//   // isExtends(arg) {
//   //   // if (length(this[_refines]) || length(other[_refines])) return false

//   //   const other = unwrapFactory(arg) as KnownValidator

//   //   if (other.name === 'any' || other.name === 'unknown') return true
//   //   if (other.name === 'never') return false

//   //   if (unwrapFactory(this[_nullable]) && !unwrapFactory(other[_nullable])) return false
//   //   if (unwrapFactory(this[_optional]) && !unwrapFactory(other[_optional])) return false

//   //   switch (other.name) {
//   //     case 'nonnullable':
//   //     case 'nonnullish':
//   //     case 'nonoptional':
//   //     case 'nullable':
//   //     case 'nullish':
//   //     case 'optional':
//   //       return this.isExtends(other.unwrap())

//   //     case 'union':
//   //     case 'xor': {
//   //       for (const opt of other.options) {
//   //         if (this.isExtends(opt)) return true
//   //       }
//   //       return false
//   //     }

//   //     case 'intersection': {
//   //       // all should be extends
//   //       for (const opt of other.options) {
//   //         if (!this.isExtends(opt)) return false
//   //       }
//   //       return true
//   //     }
//   //   }

//   //   return this[_extends]?.(other) ?? false
//   // },
// }
