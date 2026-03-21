import type { LiteralUnion, MaybeArray, Satisfies } from 'ucode-tsutils'
import type { Cidr4ZeroLike, CidrLike } from 'ip-utils'

// Features

export type TOcservFeatures = Satisfies<
  {
    HAVE_LIBOATH: boolean
    HAVE_PAM: boolean
    HAVE_GSSAPI: boolean
    HAVE_RADIUS: boolean
    SUPPORT_OIDC_AUTH: boolean
    ANYCONNECT_CLIENT_COMPAT: boolean
    OCSERV_WORKER_PROCESS: boolean
    ENABLE_COMPRESSION: boolean
    HAVE_LZ4: boolean
    HAVE_LIBSECCOMP: boolean
    CAMOUFLAGE_PATCH: boolean
    STEALTH_PATCH: boolean
  },
  Record<string, boolean>
>

export type TOcservFeaturesForAllSettings = Satisfies<
  {
    HAVE_LIBOATH: true
    HAVE_PAM: true
    HAVE_GSSAPI: true
    HAVE_RADIUS: true
    SUPPORT_OIDC_AUTH: true
    ANYCONNECT_CLIENT_COMPAT: true
    OCSERV_WORKER_PROCESS: false
    ENABLE_COMPRESSION: true
    HAVE_LZ4: true
    HAVE_LIBSECCOMP: true
    CAMOUFLAGE_PATCH: true
    STEALTH_PATCH: true
  },
  TOcservFeatures
>

// Values

export type Multiline<T> = MaybeArray<T>

export type TValue<Example extends Base = never, Base extends string = string> = LiteralUnion<Example, Base>

export type TValueNumeric<Example extends Base = never, Base extends number = number> = LiteralUnion<Example, Base>

// prettier-ignore
export type TValueBoolean<Only extends boolean = boolean> =
  Only extends true
    ? true | 'true' | 'yes'
    : Only extends false
      ? false | 'false' | 'no'
      : boolean | 'true' | 'yes' | 'false' | 'no'

/// Custom

export type TValueIp = TValue<IpLike>
export type TValueIp4 = TValue<Ip4Like>
export type TValueIp6 = TValue<Ip6Like>

export type TValueRoute = TValue<Cidr4ZeroLike> | TValue<CidrLike> | TValue<`${Ip4Example}/255.255.255.0`, `${string}/${string}`>

export type TValueRestrictPorts =
  | TValue<'tcp(80)', `${'tcp' | 'udp' | 'sctp' | 'icmp' | 'icmpv6' | 'esp'}(${number})`>
  | TValue<'tcp(443), tcp(80), udp(443), sctp(99), tcp(583), icmp(), icmpv6(), esp()' | '!(tcp(443), tcp(80))'>
  | {
      negate?: boolean
      tcp?: boolean | MaybeArray<TValueNumeric>
      udp?: boolean | MaybeArray<TValueNumeric>
      sctp?: boolean | MaybeArray<TValueNumeric>
      icmp?: boolean | MaybeArray<TValueNumeric>
      icmpv6?: boolean | MaybeArray<TValueNumeric>
      esp?: boolean | MaybeArray<TValueNumeric>
    }
