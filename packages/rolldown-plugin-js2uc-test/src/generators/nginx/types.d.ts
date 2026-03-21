import type { LiteralUnion, MaybeArray, Satisfies } from 'ucode-tsutils'

/// Modules

export type TNginxModules = {
  debug: boolean
  pcreJit: boolean
  select: boolean
  poll: boolean
  mail: boolean
  zlib: boolean
  stream: boolean
  streamRealIp: boolean
  streamSsl: boolean
  streamSslPreread: boolean
  streamGeoip2: boolean
  streamAcme: boolean
  streamJs: boolean
  httpAcme: boolean
  httpGeoip2: boolean
  httpJs: boolean
  listenTransparentPatch: boolean
  proxySocketMarkPatch: boolean
}

export type TNginxModulesAll = Satisfies<{ [K in keyof TNginxModules]-?: true }, TNginxModules>

/// Values

export type NginxMultiline<T> = MaybeArray<T>

type TNginxValueBase = string | number

export type TNginxValue<Example extends Base = never, Base extends TNginxValueBase = TNginxValueBase> = LiteralUnion<Example, Base>
export type TNginxComplexValue<Example extends Base = never, Base extends TNginxValueBase = TNginxValueBase> = LiteralUnion<Example, Base>

// prettier-ignore
export type TNginxValueBoolean<Only extends boolean = boolean> =
  Only extends true
    ? true | 'on'
    : Only extends false
      ? false | 'off'
      : boolean | 'on' | 'off'

export type TNginxValueUnixSocketExample = 'unix:/var/run/nginx.sock'

/// Variables

export type TNginxVar<Name extends string = 'var_name'> = LiteralUnion<TNginxVarExample<Name>, `$${any}${string}`>

export type TNginxVarExample<Name extends string = 'var_name'> = `$${Name}`
export type TNginxVarUsageExample<Name extends string = 'var_name'> = TNginxVarExample<Name> | `"some_\${${Name}}_thing"`

/// Units

export type TNginxByte = number
export type TNginxSize = TNginxByte | `${TNginxByte}${'k' | 'K' | 'm' | 'M'}`
export type TNginxOffset = TNginxSize | `${TNginxByte}${'g' | 'G'}`

type TSeconds = number
type TTimeMs = `${number}ms`
type TTimeS = `${number}s`
type TTimeM = `${number}m`
type TTimeH = `${number}h`
type TTimeD = `${number}d`
type TTimeW = `${number}w`
type TTimeMo = `${number}M`
type TTimeY = `${number}y`
export type TNginxTime<Opts extends { ms: boolean } = { ms: true }> =
  // milliseconds
  | (Opts['ms'] extends true ?
      | `${TTimeY} ${TTimeMo} ${TTimeW} ${TTimeD} ${TTimeH} ${TTimeM} ${TTimeS} ${TTimeMs}`
      | `${TTimeMo} ${TTimeW} ${TTimeD} ${TTimeH} ${TTimeM} ${TTimeS} ${TTimeMs}`
      | `${TTimeW} ${TTimeD} ${TTimeH} ${TTimeM} ${TTimeS} ${TTimeMs}`
      | `${TTimeD} ${TTimeH} ${TTimeM} ${TTimeS} ${TTimeMs}`
      | `${TTimeH} ${TTimeM} ${TTimeS} ${TTimeMs}`
      | `${TTimeM} ${TTimeS} ${TTimeMs}`
      | `${TTimeS} ${TTimeMs}`
      | `${TTimeMs}`
    : never)
  // seconds
  | TSeconds
  | `${TTimeY} ${TTimeMo} ${TTimeW} ${TTimeD} ${TTimeH} ${TTimeM} ${TTimeS}`
  | `${TTimeMo} ${TTimeW} ${TTimeD} ${TTimeH} ${TTimeM} ${TTimeS}`
  | `${TTimeW} ${TTimeD} ${TTimeH} ${TTimeM} ${TTimeS}`
  | `${TTimeD} ${TTimeH} ${TTimeM} ${TTimeS}`
  | `${TTimeH} ${TTimeM} ${TTimeS}`
  | `${TTimeM} ${TTimeS}`
  | `${TTimeS}`
  // minutes
  | `${TTimeY} ${TTimeMo} ${TTimeW} ${TTimeD} ${TTimeH} ${TTimeM}`
  | `${TTimeMo} ${TTimeW} ${TTimeD} ${TTimeH} ${TTimeM}`
  | `${TTimeW} ${TTimeD} ${TTimeH} ${TTimeM}`
  | `${TTimeD} ${TTimeH} ${TTimeM}`
  | `${TTimeH} ${TTimeM}`
  | `${TTimeM}`
  // hours
  | `${TTimeY} ${TTimeMo} ${TTimeW} ${TTimeD} ${TTimeH}`
  | `${TTimeMo} ${TTimeW} ${TTimeD} ${TTimeH}`
  | `${TTimeW} ${TTimeD} ${TTimeH}`
  | `${TTimeD} ${TTimeH}`
  | `${TTimeH}`
  // days
  | `${TTimeY} ${TTimeMo} ${TTimeW} ${TTimeD}`
  | `${TTimeMo} ${TTimeW} ${TTimeD}`
  | `${TTimeW} ${TTimeD}`
  | `${TTimeD}`
  // weeks
  | `${TTimeY} ${TTimeMo} ${TTimeW}`
  | `${TTimeMo} ${TTimeW}`
  | `${TTimeW}`
  // months
  | `${TTimeY} ${TTimeMo}`
  | `${TTimeMo}`
  // years
  | `${TTimeY}`
