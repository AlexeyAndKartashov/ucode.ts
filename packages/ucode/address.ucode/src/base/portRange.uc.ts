/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Brand, LiteralUnion, Maybe, ParseInt, SplitBrand } from 'loudash.ucode/types'
import { isArray, isString, parseInt } from 'loudash.ucode'
import { type ParsePort, type Port, type PortBase, isPort } from './port.uc.ts'

/**
 * Port range
 */

export type PortRangeExample = '12345-23456'
export type PortRangeRaw = LiteralUnion<PortRangeExample>
export type PortRangeArrRaw = readonly PortBase[]

export type PortrangeArrBase = [PortBase, PortBase]

export type PortRange = Brand<`${Port}-${Port}`, 'PortRange'>
export type PortRangeArr = Brand<[Port, Port], 'PortRange'>

// converters

// prettier-ignore
type ExtractPortRangeParts<T extends string> =
  SplitBrand<T> extends [infer Range extends string, unknown]
    ? Range extends `${infer Start}-${infer End}`
      ? [ParseInt<Start>, ParseInt<End>]
      : [string, string]
    : never

// prettier-ignore
export type PortRange2Arr<T extends PortRangeRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends PortRangeRaw
    ? ExtractPortRangeParts<T> extends [infer Start extends PortBase, infer End extends PortBase]
      ? Brand<[NonNullable<ParsePort<Start>>, NonNullable<ParsePort<End>>], 'PortRange'> | (T extends PortRange ? never : null)
      : PortRangeArr | null
  : never

// prettier-ignore
export type Arr2PortRange<T extends PortRangeArrRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends PortRangeArrRaw
    ? SplitBrand<T, PortrangeArrBase> extends [
        [infer Start extends PortBase, infer End extends PortBase],
        unknown
      ]
      ? Brand<`${NonNullable<ParsePort<Start>>}-${NonNullable<ParsePort<End>>}`, 'PortRange'> | (T extends PortRangeArr ? never : null)
      : PortRange | null
  : never

export type ParsePortRange<T extends PortRangeRaw | PortRangeArrRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends PortRangeRaw ? Arr2PortRange<PortRange2Arr<T>>
  : T extends PortRangeArrRaw ? PortRange2Arr<Arr2PortRange<T>>
  : never

/** `port-port` => `[port, port]` */

export function portRange2arr<const T extends Maybe<undefined | PortRangeRaw>>(arg: T, normalize?: boolean): PortRange2Arr<T>
export function portRange2arr(arg: unknown, normalize?: boolean): Maybe<PortRangeArr>
export function portRange2arr(arg: unknown, normalize?: boolean): Maybe<PortRangeArr> {
  if (!isString(arg)) return null

  const arr = split(arg, '-')
  if (length(arr) !== 2) return null

  const [min, max] = map(arr, (port) => parseInt(port))
  if (!isPort(min) || !isPort(max)) return null

  if (min > max) {
    return normalize ? ([max, min] as PortRangeArr) : null
  }

  return [min, max] as PortRangeArr
}

/** `[port, port]` => `port-port` */

export function arr2PortRange<const T extends Maybe<undefined | PortRangeArrRaw>>(arg: T, normalize?: boolean): Arr2PortRange<T>
export function arr2PortRange(arg: unknown, normalize?: boolean): Maybe<PortRange>
export function arr2PortRange(arg: unknown, normalize?: boolean): Maybe<PortRange> {
  if (!isArray(arg) || length(arg) !== 2) return null

  const [min, max] = arg
  if (!isPort(min) || !isPort(max)) return null

  if (min > max) {
    return normalize ? (`${max}-${min}` as PortRange) : null
  }

  return `${min}-${max}` as PortRange
}

export function parsePortRange<const T extends Maybe<undefined | PortRangeRaw | PortRangeArrRaw>>(arg: T): ParsePortRange<T>
export function parsePortRange(arg: unknown): Maybe<PortRange | PortRangeArr>
export function parsePortRange(arg: unknown): Maybe<PortRange | PortRangeArr> {
  return (
    isString(arg) ? arr2PortRange(portRange2arr(arg, true))
    : isArray(arg) ? portRange2arr(arr2PortRange(arg, true))
    : null
  )
}

// guards

export function isPortRange(arg: Maybe<undefined | PortRangeRaw>): arg is PortRange
export function isPortRange(arg: Maybe<undefined | PortRangeArrRaw>): arg is PortRangeArr
export function isPortRange(arg: unknown): arg is PortRange | PortRangeArr
export function isPortRange(arg: unknown): arg is PortRange | PortRangeArr {
  return (
    isString(arg) ? !!portRange2arr(arg)
    : isArray(arg) ? !!arr2PortRange(arg)
    : false
  )
}
