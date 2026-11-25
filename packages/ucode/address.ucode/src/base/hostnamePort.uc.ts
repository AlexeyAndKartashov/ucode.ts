/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { LiteralUnion, Maybe } from 'loudash.ucode/types'
import { isArray, isString, parseInt } from 'loudash.ucode'
import { type Hostname, type HostnameExample, type HostnameRaw, isHostname } from './hostname.uc.ts'
import { type Port, type PortExample, type PortRaw, isPort } from './port.uc.ts'

/**
 * Hostname with port
 */

// 'like'-types

export type HostnamePortExample = `${HostnameExample}:${PortExample}`

export type HostnamePortRaw = LiteralUnion<HostnamePortExample>
export type HostnamePortArrRaw = readonly (HostnameRaw | PortRaw)[]

// types

export type HostnamePort = `${Hostname}:${Port}`
export type HostnamePortArr = [Hostname, Port]

// converters

// prettier-ignore
export type HostnamePort2Arr<T extends Maybe<undefined | HostnamePortRaw>> =
  T extends null | undefined ? null
  : T extends HostnamePortRaw
    ? T extends `${infer H extends Hostname}:${infer P extends Port}`
      ? [H, P]
      : HostnamePortArr | null
  : never

// prettier-ignore
export type Arr2HostnamePort<T extends Maybe<undefined | HostnamePortArrRaw>> =
  T extends null | undefined ? null
  : T extends HostnamePortArrRaw
    ? T extends [infer H extends Hostname, infer P extends Port]
      ? `${H}:${P}`
      : HostnamePort | null
  : never

// prettier-ignore
export type ParseHostnamePort<T extends Maybe<undefined | HostnamePortRaw | HostnamePortArrRaw>> =
  T extends null | undefined ? null
  : T extends HostnamePortRaw ? Arr2HostnamePort<HostnamePort2Arr<T>>
  : T extends HostnamePortArrRaw ? HostnamePort2Arr<Arr2HostnamePort<T>>
  : never

/** `hostname:port` => `[hostname, port]` */

export function hostnamePort2arr<const T extends Maybe<undefined | HostnamePortRaw>>(arg: T): HostnamePort2Arr<T>
export function hostnamePort2arr(arg: unknown): Maybe<HostnamePortArr>
export function hostnamePort2arr(arg: unknown): Maybe<HostnamePortArr> {
  if (!isString(arg)) return null

  const arr = split(arg, ':')
  if (length(arr) !== 2) return null

  const [hostname, portRaw] = arr

  const port = isString(portRaw) ? parseInt(portRaw) : null
  if (!isHostname(hostname) || !isPort(port)) return null

  return [hostname, port]
}

/** `[hostname, port]` => `hostname:port` */

export function arr2hostnamePort<const T extends Maybe<undefined | HostnamePortArrRaw>>(arg: T): Arr2HostnamePort<T>
export function arr2hostnamePort(arg: unknown): Maybe<HostnamePort>
export function arr2hostnamePort(arg: unknown): Maybe<HostnamePort> {
  if (!isArray(arg) || length(arg) !== 2) return null

  const [hostname, port] = arg
  if (!isHostname(hostname) || !isPort(port)) return null

  return `${hostname}:${port}`
}

export function parseHostnamePort<const T extends Maybe<undefined | HostnamePortRaw | HostnamePortArrRaw>>(arg: T): ParseHostnamePort<T>
export function parseHostnamePort(arg: unknown): Maybe<HostnamePort | HostnamePortArr>
export function parseHostnamePort(arg: unknown): Maybe<HostnamePort | HostnamePortArr> {
  return (
    isString(arg) ? arr2hostnamePort(hostnamePort2arr(arg))
    : isArray(arg) ? hostnamePort2arr(arr2hostnamePort(arg))
    : null
  )
}

// guards

export function isHostnamePort(arg: Maybe<undefined | HostnamePortRaw>): arg is HostnamePort
export function isHostnamePort(arg: Maybe<undefined | HostnamePortArrRaw>): arg is HostnamePortArr
export function isHostnamePort(arg: unknown): arg is HostnamePort | HostnamePortArr
export function isHostnamePort(arg: unknown): arg is HostnamePort | HostnamePortArr {
  return (
    isString(arg) ? !!hostnamePort2arr(arg)
    : isArray(arg) ? !!arr2hostnamePort(arg)
    : false
  )
}
