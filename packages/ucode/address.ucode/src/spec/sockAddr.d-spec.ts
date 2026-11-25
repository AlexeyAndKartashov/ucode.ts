/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Expects, IsEqual, IsExtends, Satisfies } from 'loudash.ucode/types'
import type { PortDynamic } from '../base/port.uc.ts'
import type {
  Arr2SockAddr,
  ParseSockAddr,
  SockAddr,
  SockAddr2Arr,
  SockAddr4,
  SockAddr4Any,
  SockAddr4AnyArr,
  SockAddr4Arr,
  SockAddr6,
  SockAddr6Any,
  SockAddr6AnyArr,
  SockAddr6Arr,
  SockAddrArr,
  SockAddrArrRaw,
  SockAddrRaw,
  __SockAddr4,
  __SockAddr6,
} from '../base/sockAddr.uc.ts'

// @ts-expect-error tests is unused in product code
type _SockAddrTest =
  // prettier-ignore
  Expects<
    IsExtends<SockAddr4Any, SockAddr4>,
    IsExtends<SockAddr6Any, SockAddr6>,
    IsExtends<SockAddr4AnyArr, SockAddr4Arr>,
    IsExtends<SockAddr6AnyArr, SockAddr6Arr>,

    IsEqual<SockAddr2Arr<null | undefined>, null>,
    IsEqual<Arr2SockAddr<null | undefined>, null>,
    IsEqual<ParseSockAddr<null | undefined>, null>,

    IsEqual<SockAddr2Arr<SockAddrRaw>, SockAddrArr | null>,
    IsEqual<Arr2SockAddr<SockAddrArrRaw>, SockAddr | null>,
    IsEqual<ParseSockAddr<SockAddrRaw>, SockAddr | null>,
    IsEqual<ParseSockAddr<SockAddrArrRaw>, SockAddrArr | null>,

    IsEqual<SockAddr2Arr<SockAddr4>, SockAddr4Arr>,
    IsEqual<ParseSockAddr<SockAddr4>, SockAddr4>,
    IsEqual<Arr2SockAddr<SockAddr4Arr>, SockAddr4>,
    IsEqual<ParseSockAddr<SockAddr4Arr>, SockAddr4Arr>,

    IsEqual<SockAddr2Arr<SockAddr6>, SockAddr6Arr>,
    IsEqual<ParseSockAddr<SockAddr6>, SockAddr6>,
    IsEqual<Arr2SockAddr<SockAddr6Arr>, SockAddr6>,
    IsEqual<ParseSockAddr<SockAddr6Arr>, SockAddr6Arr>,

    IsEqual<SockAddr2Arr<SockAddr>, SockAddrArr>,
    IsEqual<ParseSockAddr<SockAddr>, SockAddr>,
    IsEqual<Arr2SockAddr<SockAddrArr>, SockAddr>,
    IsEqual<ParseSockAddr<SockAddrArr>, SockAddrArr>,

    IsEqual<SockAddr2Arr<`127.0.0.1:12345`>, SockAddr4Arr | null>,
    IsEqual<ParseSockAddr<`127.0.0.1:12345`>, SockAddr4 | null>,
    IsEqual<Arr2SockAddr<[[127, 0, 0, 1], 12345]>, SockAddr4 | null>,
    IsEqual<ParseSockAddr<[[127, 0, 0, 1], 12345]>, SockAddr4Arr | null>,

    IsEqual<SockAddr2Arr<`[::1]:12345`>, SockAddr6Arr | null>,
    IsEqual<ParseSockAddr<`[::1]:12345`>, SockAddr6 | null>,
    IsEqual<Arr2SockAddr<[[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], 12345]>, SockAddr6 | null>,
    IsEqual<ParseSockAddr<[[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], 12345]>, SockAddr6Arr | null>,

    IsEqual<SockAddr2Arr<`0.0.0.0:${string}`>, SockAddrArr | null>,
    IsEqual<ParseSockAddr<`0.0.0.0:${string}`>, SockAddr | null>,
    IsEqual<SockAddr2Arr<`[::]:${string}`>, SockAddrArr | null>,
    IsEqual<ParseSockAddr<`[::]:${string}`>, SockAddr | null>,

    IsEqual<SockAddr2Arr<`0.0.0.0:12345`>, SockAddr4AnyArr | null>,
    IsEqual<ParseSockAddr<`0.0.0.0:12345`>, SockAddr4Any | null>,
    IsEqual<Arr2SockAddr<[[0, 0, 0, 0], 12345]>, SockAddr4Any | null>,
    IsEqual<ParseSockAddr<[[0, 0, 0, 0], 12345]>, SockAddr4AnyArr | null>,

    IsEqual<SockAddr2Arr<`[::]:12345`>, SockAddr6AnyArr | null>,
    IsEqual<ParseSockAddr<`[::]:12345`>, SockAddr6Any | null>,
    IsEqual<Arr2SockAddr<[[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 12345]>, SockAddr6Any | null>,
    IsEqual<ParseSockAddr<[[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 12345]>, SockAddr6AnyArr | null>,

    IsEqual<
      SockAddr2Arr<`0.0.0.0:${PortDynamic}`>,
      Satisfies<
        __SockAddr4<[Ip4StartArr, PortDynamic]>,
        SockAddr4AnyArr
      > | null
    >,
    IsEqual<
      ParseSockAddr<`0.0.0.0:${PortDynamic}`>,
      Satisfies<
        __SockAddr4<`${Ip4Start}:${PortDynamic}`>,
        SockAddr4Any
      > | null
    >,
    IsEqual<
      Arr2SockAddr<[[0, 0, 0, 0], PortDynamic]>,
      Satisfies<
        __SockAddr4<`${Ip4Start}:${PortDynamic}`>,
        SockAddr4Any
      > | null
    >,
    IsEqual<
      ParseSockAddr<[[0, 0, 0, 0], PortDynamic]>,
      Satisfies<
        __SockAddr4<[Ip4StartArr, PortDynamic]>,
        SockAddr4AnyArr
      > | null
    >,

    IsEqual<
      SockAddr2Arr<`[::]:${PortDynamic}`>,
      Satisfies<
        __SockAddr6<[Ip6StartArr, PortDynamic]>,
        SockAddr6AnyArr
      > | null
    >,
    IsEqual<
      ParseSockAddr<`[::]:${PortDynamic}`>,
      Satisfies<
        __SockAddr6<`[${Ip6Start}]:${PortDynamic}`>,
        SockAddr6Any
      > | null
    >,
    IsEqual<
      Arr2SockAddr<[[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], PortDynamic]>,
      Satisfies<
        __SockAddr6<`[${Ip6Start}]:${PortDynamic}`>,
        SockAddr6Any
      > | null
    >,
    IsEqual<
      ParseSockAddr<[[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], PortDynamic]>,
      Satisfies<
        __SockAddr6<[Ip6StartArr, PortDynamic]>,
        SockAddr6AnyArr
      > | null
    >,

    IsEqual<
      SockAddr2Arr<`${Ip4Start}:${number}`>,
      SockAddr4AnyArr | null
    >,
    IsEqual<
      ParseSockAddr<`${Ip4Start}:${number}`>,
      SockAddr4Any | null
    >,
    IsEqual<
      Arr2SockAddr<[Ip4StartArr, number]>,
      SockAddr4Any | null
    >,
    IsEqual<
      ParseSockAddr<[Ip4StartArr, number]>,
      SockAddr4AnyArr | null
    >,

    IsEqual<
      SockAddr2Arr<`[${Ip6Start}]:${number}`>,
      SockAddr6AnyArr | null
    >,
    IsEqual<
      ParseSockAddr<`[${Ip6Start}]:${number}`>,
      SockAddr6Any | null
    >,
    IsEqual<
      Arr2SockAddr<[Ip6StartArr, number]>,
      SockAddr6Any | null
    >,
    IsEqual<
      ParseSockAddr<[Ip6StartArr, number]>,
      SockAddr6AnyArr | null
    >,

    IsEqual<
      SockAddr2Arr<`${Ip4Start}:${PortDynamic}`>,
      Satisfies<
        __SockAddr4<[Ip4StartArr, PortDynamic]>,
        SockAddr4AnyArr
      > | null
    >,
    IsEqual<
      ParseSockAddr<`${Ip4Start}:${PortDynamic}`>,
      Satisfies<
        __SockAddr4<`${Ip4Start}:${PortDynamic}`>,
        SockAddr4Any
      > | null
    >,
    IsEqual<
      Arr2SockAddr<[Ip4StartArr, PortDynamic]>,
      Satisfies<
        __SockAddr4<`${Ip4Start}:${PortDynamic}`>,
        SockAddr4Any
      > | null
    >,
    IsEqual<
      ParseSockAddr<[Ip4StartArr, PortDynamic]>,
      Satisfies<
        __SockAddr4<[Ip4StartArr, PortDynamic]>,
        SockAddr4AnyArr
      > | null
    >,

    IsEqual<
      SockAddr2Arr<`[${Ip6Start}]:${PortDynamic}`>,
      Satisfies<
        __SockAddr6<[Ip6StartArr, PortDynamic]>,
        SockAddr6AnyArr
      > | null
    >,
    IsEqual<
      ParseSockAddr<`[${Ip6Start}]:${PortDynamic}`>,
      Satisfies<
        __SockAddr6<`[${Ip6Start}]:${PortDynamic}`>,
        SockAddr6Any
      > | null
    >,
    IsEqual<
      Arr2SockAddr<[Ip6StartArr, PortDynamic]>,
      Satisfies<
        __SockAddr6<`[${Ip6Start}]:${PortDynamic}`>,
        SockAddr6Any
      > | null
    >,
    IsEqual<
      ParseSockAddr<[Ip6StartArr, PortDynamic]>,
      Satisfies<
        __SockAddr6<[Ip6StartArr, PortDynamic]>,
        SockAddr6AnyArr
      > | null
    >
  >
