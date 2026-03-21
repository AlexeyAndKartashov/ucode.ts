import type { FixOptionals, Maybe, MaybeArray, UnwrapArray } from 'ucode-tsutils'
import { entries, indent, toString, every, isBoolean, isEmpty, isFunction, isNumber, isString, toArray, mapJoinNonEmpty } from 'loudash'
import type { TNginxValue, TNginxValueBoolean } from './types.d.ts'

/// Directive

export function boolVal<T, F>(value: Maybe<boolean | undefined>, trueVal: T): T | null
export function boolVal<T, F>(value: Maybe<boolean | undefined>, trueVal: T, falseVal: F): T | F
export function boolVal<T, F>(value: Maybe<boolean | undefined>, trueVal: T, falseVal?: Maybe<F>): T | Maybe<F> {
  return !!value ? trueVal : (falseVal ?? null)
}

type TNginxDirectiveRenderableValue = TNginxValue | TNginxValueBoolean

export function isDirectiveRenderableValue(arg: unknown): arg is TNginxDirectiveRenderableValue {
  return isString(arg) || isNumber(arg) || isBoolean(arg)
}

type TNginxDirectiveValue = Maybe<MaybeArray<Maybe<TNginxDirectiveRenderableValue>>>

export function isDirectiveValue(arg: unknown): arg is TNginxDirectiveValue {
  return every(toArray(arg), (arg) => isDirectiveRenderableValue(arg))
}

export function directive<Value extends TNginxDirectiveValue>(name: string | number, value: Value | (() => Value)): Maybe<string> {
  const val = isFunction(value) ? value() : value

  if (!isDirectiveValue(val)) return null

  // prettier-ignore
  return mapJoinNonEmpty(toArray(val), (value) => {
    if (isEmpty(value)) return null

    let resultVal = isString(value) ? trim(value) : value

    if (isString(resultVal) && !resultVal) {
      return null
    } else if (isBoolean(resultVal)) {
      resultVal = boolVal(resultVal, 'on', 'off')
    }

    const result = name ? `${name} ${resultVal}` : `${resultVal}`

    return `${rtrim(result, ';')};`
  }, '\n')
}

export function directiveStmt<const T extends string>(name: T): `${T};`
export function directiveStmt(name: string, cond?: Maybe<undefined>): null
export function directiveStmt(name: string, cond: false): null
export function directiveStmt<const T extends string>(name: T, cond: true): `${T};`
export function directiveStmt<const T extends string>(name: T, cond?: Maybe<boolean>): Maybe<`${T};`>
export function directiveStmt<const T extends string>(name: T, cond?: Maybe<boolean>): Maybe<`${T};`> {
  return cond ? `${name};` : null
}

/// Context

const DEPTH_SPACE = 2

// type CtxObject = {
//   // without nested arrays in values
//   [k in string]?: MaybeArray<CtxObject | TPrimitive> | null
// }
type CtxObject = Record<string | number, unknown>

// prettier-ignore
export type CtxSpec<Ctx extends CtxObject> = {
  [K in Exclude<keyof Ctx, CtxSpecKeysWithSimpleValues<Ctx>>]-?: TCtxSpecRenderer<Ctx, K>
} & {
  [K in CtxSpecKeysWithSimpleValues<Ctx>]?: Maybe<TCtxSpecRenderer<Ctx, K>>
}

// prettier-ignore
type CtxSpecKeysWithSimpleValues<Ctx extends object> =
  keyof Ctx extends infer K
    ? K extends keyof Ctx
      ? NonNullable<UnwrapArray<Ctx[K]>> extends TNginxDirectiveRenderableValue
        ? K
        : never
      : never
    : never

type TCtxSpecRenderer<Ctx extends object, K extends keyof Ctx> = (
  name: K,
  value: FixOptionals<NonNullable<Ctx[K]>>,
  depth: number,
) => Maybe<TNginxDirectiveRenderableValue>

export function context<const Ctx extends CtxObject>(header: string, ctx: MaybeArray<Ctx>, spec: CtxSpec<NoInfer<Ctx>>, depth = 1): string {
  assert(depth > 0, '`depth` should be > 0')

  // prettier-ignore
  return mapJoinNonEmpty(toArray(ctx), (ctx) => {
    // prettier-ignore
    const items = mapJoinNonEmpty(entries(ctx), ([propName, value]) => {
      if (isEmpty(value)) return null

      if (propName in spec) {
        // @ts-expect-error
        return spec[propName](propName, value, depth)
      } if (isDirectiveValue(value)) {
        return directive(propName, value)
      }

      return toString(`${propName} ${value}`)
    }, '\n')

    // prettier-ignore
    const result = !header
      ? items
      : join('\n', [`${header} {`, indent(items, DEPTH_SPACE), '}'])

    return depth > 1 ? indent(result, depth * DEPTH_SPACE) : result
  }, '\n\n')
}
