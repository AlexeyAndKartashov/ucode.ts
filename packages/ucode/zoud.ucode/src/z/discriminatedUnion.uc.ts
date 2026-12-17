/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import {
  type Map,
  assertIs,
  includes,
  isNotUndefined,
  isPlainObject,
  newMap,
  partialPrototypeOf,
  reallocArray,
  setPrototypeOf,
  toString,
} from 'loudash.ucode'
import {
  type Infer,
  type SchemaLiteralValue,
  type SchemaPropValues,
  UNDEFINED,
  type ZoudCore,
  _check,
  _crossClonesState,
  type _optin,
  type _optinExact,
  type _optout,
  _out,
  _parse,
  _propValues,
  _values,
  createIssue,
} from './core/core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './core/type.uc.ts'
import type { UnionArg, ZoudUnion } from './core/union.uc.ts'
import { getUnionProto, union } from './core/union.uc.ts'
import { xor } from './core/xor.uc.ts'
import { getterGet } from './utils/getter.uc.ts'

export const discriminatedUnionName = 'discriminatedUnion'
const _disc: unique symbol = Symbol('disc')
const _unionFallback: unique symbol = Symbol('unionFallback')
const _inclusive: unique symbol = Symbol('inclusive')
const _getDiscMap: unique symbol = Symbol('getDiscMap')

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [discriminatedUnionName]: ZoudDiscriminatedUnion
  }
}

export type DiscriminatedUnionArg = UnionArg
export type DiscriminatedUnionArgDisc = string

type DiscriminatorMap = Map<SchemaLiteralValue, ZoudCore | null>

export interface ZoudDiscriminatedUnion<
  O extends DiscriminatedUnionArg = DiscriminatedUnionArg,
  Disc extends DiscriminatedUnionArgDisc = DiscriminatedUnionArgDisc,
> extends Omit<ZoudUnion<O>, 'name'> {
  readonly name: typeof discriminatedUnionName

  readonly options: O
  [_disc]: Disc
  [_unionFallback]: boolean
  [_inclusive]: boolean

  [_crossClonesState]: {
    discMap?: DiscriminatorMap | null
  }
  [_getDiscMap](): DiscriminatorMap
}

let prototype: ReturnType<typeof getDiscriminatedUnionProto>

function getDiscriminatedUnionProto() {
  return partialPrototypeOf<ZoudDiscriminatedUnion>()(getUnionProto())({
    [_out]: null as unknown as Infer<DiscriminatedUnionArg[number]>,

    [_values]: null,

    [_check](ctx, failFast, depth) {
      assertIs<ZoudDiscriminatedUnion>(this)
      const { value } = ctx

      if (!isPlainObject(value)) {
        ctx.addIssue(createIssue('OBJECT_INVALID', { input: value }))
      } else {
        const { [_disc]: discriminator } = this
        const discVal = exists(value, discriminator) ? (value[discriminator] as SchemaLiteralValue) : UNDEFINED
        const opt = this[_getDiscMap]().get(discVal)

        if (opt) {
          ctx.takeFrom(opt[_parse](value, failFast, depth))
        } else if (this[_unionFallback]) {
          if (this[_inclusive]) {
            ctx.takeFrom(union(this.options)[_parse](value, failFast, depth))
          } else {
            ctx.takeFrom(xor(this.options)[_parse](value, failFast, depth))
          }
        } else {
          ctx.addIssue(createIssue('UNION_INVALID', { input: value, errors: [], discriminator }))
        }
      }
    },

    [_propValues]() {
      assertIs<ZoudDiscriminatedUnion>(this)

      const propValues: SchemaPropValues = {}
      let undefinedCount = 0

      let idx = -1
      for (const option of this.options) {
        idx++

        const pv = getterGet(option[_propValues], option)
        if (!pv || !length(pv)) {
          die(`Invalid discriminated union option at index ${idx}`)
        }

        const optPropValsOfDisc = pv[this[_disc]]
        if (optPropValsOfDisc && includes(optPropValsOfDisc, UNDEFINED)) {
          undefinedCount++
        }

        for (const key of keys(pv)) {
          const val = pv[key]!
          const valLen = length(val)

          if (propValues[key]) {
            const currLen = length(propValues[key])
            const newLen = currLen + valLen

            reallocArray(propValues[key], newLen)

            for (let i = 0; i < valLen; i++) {
              propValues[key][currLen + i] = val[i]!
            }
          } else {
            propValues[key] = [...val]
          }
        }
      }

      if (undefinedCount > 1 && !this[_unionFallback]) {
        propValues[this[_disc]] = filter(propValues[this[_disc]]!, isNotUndefined)
      }

      return propValues
    },

    [_getDiscMap]() {
      assertIs<ZoudDiscriminatedUnion>(this)

      this[_crossClonesState] ??= {}
      if (!this[_crossClonesState].discMap) {
        this[_crossClonesState].discMap = buildDiscriminatorMap(this)
      }

      return this[_crossClonesState].discMap
    },
  })
}

export function discriminatedUnion<const Disc extends DiscriminatedUnionArgDisc, const V extends DiscriminatedUnionArg>(
  disc: Disc,
  options: V,
  opts?: { unionFallback?: boolean; inclusive?: boolean } | null | undefined,
): ZoudDiscriminatedUnion<V, Disc>
/* @__NO_SIDE_EFFECTS__ */
export function discriminatedUnion(
  disc: DiscriminatedUnionArgDisc,
  options: DiscriminatedUnionArg,
  opts?: { unionFallback?: boolean; inclusive?: boolean } | null | undefined,
): ZoudDiscriminatedUnion {
  let idx = -1
  for (const schema of options as readonly unknown[]) {
    idx++
    assert(isZoudType(schema), invalidZoudTypeMsg(discriminatedUnionName, idx))

    if (exists(schema, 'shape') && !exists(schema.shape, disc)) {
      die(`Invalid discriminated union option at index ${idx}`)
    }
  }

  prototype ??= getDiscriminatedUnionProto()

  return setPrototypeOf<ZoudDiscriminatedUnion>()(prototype)({
    name: discriminatedUnionName,
    options,
    [_disc]: disc,
    [_unionFallback]: opts?.unionFallback ?? false,
    [_inclusive]: opts?.inclusive ?? true,
    [_crossClonesState]: {},
  })
}

function buildDiscriminatorMap(schema: ZoudDiscriminatedUnion): DiscriminatorMap {
  const discMap: DiscriminatorMap = newMap()

  let idx = -1
  for (const optSchema of schema.options) {
    idx++

    const propValues = getterGet(optSchema[_propValues], optSchema)

    const values = propValues?.[schema[_disc]]
    if (!values || !length(values)) {
      die(`Invalid discriminated union option at index "${idx}"`)
    }

    for (const value of values) {
      if (discMap.has(value)) {
        if (value !== UNDEFINED) {
          die(`Duplicate discriminator value "${toString(value)}"`)
        }

        // keep the collision marked so a later member cannot reclaim it
        discMap.set(value, null)
      } else {
        discMap.set(value, optSchema)
      }
    }
  }

  return discMap
}

// prettier-ignore
type DiscriminatorValue<
  Options extends DiscriminatedUnionArg,
  Disc extends string,
> = {
  [I in keyof Options]: Options[I] extends { [_out]: infer Out }
    ? Disc extends keyof Out
      ? Out[Disc]
      : never
    : never
}[number]

// prettier-ignore
export type DiscriminatedOption<
  Options extends DiscriminatedUnionArg,
  Disc extends string,
  V,
> = {
    [I in keyof Options]: Options[I] extends { [_out]: infer Out }
      ? Disc extends keyof Out
        ? V extends Out[Disc]
          ? Options[I]
          : never
        : never
      : never
}[number]

export function getDiscriminatedOption<
  const Options extends DiscriminatedUnionArg,
  const Disc extends string,
  const V extends DiscriminatorValue<Options, Disc>,
>(discUnion: ZoudDiscriminatedUnion<Options, Disc>, value: V): DiscriminatedOption<Options, Disc, V>
export function getDiscriminatedOption(schema: ZoudDiscriminatedUnion, value: SchemaLiteralValue): ZoudCore | null {
  assert(isZoudType(schema) && schema.name === discriminatedUnionName, invalidZoudTypeMsg('getDiscriminatedOption'))

  const option = schema[_getDiscMap]().get(value)
  if (option === null) die(`Ambiguous discriminator value "${toString(value)}"`)
  return option
}
