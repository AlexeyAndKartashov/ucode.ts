/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Brand, LiteralUnion, Maybe, ParseInt } from 'loudash.ucode/types'
import { isDigitsOnly, isInteger, isNumber, isString, parseInt } from 'loudash.ucode'

/**
 * Port
 */

// raw-types

export type PortExample = 12345
export type PortBase = number
export type PortRaw<E extends string | number = PortExample> = PortBase | LiteralUnion<`${E}`>

// types

export type Port = Brand<UInt32, 'PortSystem' | 'PortUser' | 'PortDynamic'>
export type PortSystem = Brand<UInt32, 'PortSystem'>
export type PortUser = Brand<UInt32, 'PortUser'>
export type PortDynamic = Brand<UInt32, 'PortDynamic'>

type ParsePortNum<T extends PortBase> = T extends Port ? T : Port | null

// prettier-ignore
type ParsePortStr<T extends string> =
  ParseInt<T> extends infer P
    ? P extends PortBase
      ? ParsePortNum<P>
      : Port | null
    : never

// prettier-ignore
export type ParsePort<T extends PortRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends PortBase ? ParsePortNum<T>
  : T extends string ? ParsePortStr<T>
  : never

// guards

export const PORT_MIN = 0
export const PORT_MAX = 65535

export const PORT_SYSTEM_MIN = 0
export const PORT_SYSTEM_MAX = 1023

export const PORT_USER_MIN = 1024
export const PORT_USER_MAX = 49151

export const PORT_DYNAMIC_MIN = 49152
export const PORT_DYNAMIC_MAX = 65535

/** 0 - 65535 */
export function isPort(arg: unknown): arg is Port {
  return isInteger(arg) && arg >= PORT_MIN && arg <= PORT_MAX
}

/** 0 - 65535 */
export function parsePort<const P extends Maybe<undefined | PortRaw<typeof PORT_MIN | typeof PORT_MAX>>>(arg: P): ParsePort<P>
export function parsePort(arg: unknown): Maybe<Port>
export function parsePort(arg: unknown): Maybe<Port> {
  const port = (isString(arg) && isDigitsOnly(arg)) || isNumber(arg) ? parseInt(arg) : null
  return isPort(port) ? port : null
}

/** 0 - 1023 */
export function isPortSystem(arg: unknown): arg is PortSystem {
  return isInteger(arg) && arg >= PORT_SYSTEM_MIN && arg <= PORT_SYSTEM_MAX
}

/** 1024 - 49151 */
export function isPortUser(arg: unknown): arg is PortUser {
  return isInteger(arg) && arg >= PORT_USER_MIN && arg <= PORT_USER_MAX
}

/** 49152 - 65535 */
export function isPortDynamic(arg: unknown): arg is PortDynamic {
  return isInteger(arg) && arg >= PORT_DYNAMIC_MIN && arg <= PORT_DYNAMIC_MAX
}
