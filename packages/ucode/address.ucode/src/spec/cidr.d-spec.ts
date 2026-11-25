/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Expects, IsEqual, IsExtends } from 'loudash.ucode/types'
import type {
  Arr2Cidr,
  Cidr,
  Cidr2Arr,
  Cidr4Prefix,
  Cidr4PrefixArr,
  Cidr4PrefixHost,
  Cidr4PrefixHostArr,
  Cidr4PrefixNet,
  Cidr4PrefixNetArr,
  Cidr4PrefixNetDefault,
  Cidr4PrefixNetDefaultArr,
  Cidr4PrefixNetHost,
  Cidr4PrefixNetHostArr,
  Cidr6Prefix,
  Cidr6PrefixArr,
  Cidr6PrefixHost,
  Cidr6PrefixHostArr,
  Cidr6PrefixNet,
  Cidr6PrefixNetArr,
  Cidr6PrefixNetDefault,
  Cidr6PrefixNetDefaultArr,
  Cidr6PrefixNetHost,
  Cidr6PrefixNetHostArr,
  CidrArr,
  CidrArrRaw,
  CidrMask,
  CidrMaskArr,
  CidrMaskHost,
  CidrMaskHostArr,
  CidrMaskNet,
  CidrMaskNetArr,
  CidrMaskNetDefault,
  CidrMaskNetDefaultArr,
  CidrMaskNetHost,
  CidrMaskNetHostArr,
  CidrPrefixNetHost,
  CidrPrefixNetHostArr,
  ParseCidr,
} from '../base/cidr.uc.ts'
import type { Ip4Prefix, Ip6Prefix } from '../base/ipPrefix.uc.ts'

// @ts-expect-error tests is unused in product code
type _CidrTest =
  // prettier-ignore
  Expects<
    IsExtends<CidrMaskNet, CidrMaskHost, false>,
    IsExtends<CidrMaskNetDefault, CidrMaskNet>,
    IsExtends<CidrMaskNetHost, CidrMaskNet>,
    IsExtends<CidrMaskNetHost, CidrMaskNetDefault, false>,

    IsExtends<CidrMaskNetArr, CidrMaskHostArr, false>,
    IsExtends<CidrMaskNetDefaultArr, CidrMaskNetArr>,
    IsExtends<CidrMaskNetHostArr, CidrMaskNetArr>,
    IsExtends<CidrMaskNetHostArr, CidrMaskNetDefaultArr, false>,

    IsExtends<Cidr4Prefix, Cidr6Prefix, false>,
    IsExtends<Cidr4PrefixArr, Cidr6PrefixArr, false>,

    IsExtends<Cidr4PrefixNet, Cidr4PrefixHost, false>,
    IsExtends<Cidr6PrefixNet, Cidr6PrefixHost, false>,
    IsExtends<Cidr4PrefixNetArr, Cidr4PrefixHostArr, false>,
    IsExtends<Cidr6PrefixNetArr, Cidr6PrefixHostArr, false>,

    IsExtends<Cidr4PrefixNetDefault, Cidr4PrefixNet>,
    IsExtends<Cidr6PrefixNetDefault, Cidr6PrefixNet>,
    IsExtends<Cidr4PrefixNetHost, Cidr4PrefixNet>,
    IsExtends<Cidr6PrefixNetHost, Cidr6PrefixNet>,

    IsExtends<Cidr4PrefixNetDefaultArr, Cidr4PrefixNetArr>,
    IsExtends<Cidr6PrefixNetDefaultArr, Cidr6PrefixNetArr>,
    IsExtends<Cidr4PrefixNetHostArr, Cidr4PrefixNetArr>,
    IsExtends<Cidr6PrefixNetHostArr, Cidr6PrefixNetArr>,

    IsEqual<Cidr2Arr<null | undefined>, null>,
    IsEqual<Arr2Cidr<null | undefined>, null>,
    IsEqual<ParseCidr<null | undefined>, null>,

    IsEqual<Cidr2Arr<string>, CidrArr | null>,
    IsEqual<ParseCidr<string>, Cidr | null>,
    IsEqual<Arr2Cidr<CidrArrRaw>, Cidr | null>,
    IsEqual<ParseCidr<CidrArrRaw>, CidrArr | null>,

    IsEqual<Cidr2Arr<Cidr>, CidrArr>,
    IsEqual<ParseCidr<Cidr>, Cidr>,
    IsEqual<Arr2Cidr<CidrArr>, Cidr>,
    IsEqual<ParseCidr<CidrArr>, CidrArr>,

    IsEqual<Cidr2Arr<CidrPrefixNetHost>, CidrPrefixNetHostArr>,
    IsEqual<ParseCidr<CidrPrefixNetHost>, CidrPrefixNetHost>,
    IsEqual<Arr2Cidr<CidrPrefixNetHostArr>, CidrPrefixNetHost>,
    IsEqual<ParseCidr<CidrPrefixNetHostArr>, CidrPrefixNetHostArr>,

    IsEqual<Cidr2Arr<`${Ip4}/${number}`>, Cidr4PrefixArr | null>,
    IsEqual<ParseCidr<`${Ip4}/${number}`>, Cidr4Prefix | null>,
    IsEqual<Arr2Cidr<[Ip4Arr, number]>, Cidr4Prefix | null>,
    IsEqual<ParseCidr<[Ip4Arr, number]>, Cidr4PrefixArr | null>,

    IsEqual<Cidr2Arr<`${Ip4}/${Ip6Prefix}`>, CidrArr | null>,
    IsEqual<ParseCidr<`${Ip4}/${Ip6Prefix}`>, Cidr | null>,
    IsEqual<Arr2Cidr<[Ip4Arr, Ip6Prefix]>, Cidr | null>,
    IsEqual<ParseCidr<[Ip4Arr, Ip6Prefix]>, CidrArr | null>,

    IsEqual<Cidr2Arr<`${Ip4}/${string}`>, CidrArr | null>,
    IsEqual<ParseCidr<`${Ip4}/${string}`>, Cidr | null>,

    IsEqual<Cidr2Arr<`${Ip4}/128`>, CidrArr | null>,
    IsEqual<ParseCidr<`${Ip4}/128`>, Cidr | null>,
    IsEqual<Arr2Cidr<[Ip4Arr, 128]>, Cidr | null>,
    IsEqual<ParseCidr<[Ip4Arr, 128]>, CidrArr | null>,

    IsEqual<Cidr2Arr<`0.0.0.0/0`>, Cidr4PrefixNetDefaultArr>,
    IsEqual<ParseCidr<`0.0.0.0/0`>, Cidr4PrefixNetDefault>,
    IsEqual<Arr2Cidr<[[0, 0, 0, 0], 0]>, Cidr4PrefixNetDefault>,
    IsEqual<ParseCidr<[[0, 0, 0, 0], 0]>, Cidr4PrefixNetDefaultArr>,

    IsEqual<Cidr2Arr<`${Ip4}/32`>, Cidr4PrefixNetHostArr>,
    IsEqual<ParseCidr<`${Ip4}/32`>, Cidr4PrefixNetHost>,
    IsEqual<Arr2Cidr<[Ip4Arr, 32]>, Cidr4PrefixNetHost>,
    IsEqual<ParseCidr<[Ip4Arr, 32]>, Cidr4PrefixNetHostArr>,

    IsEqual<Cidr2Arr<`${Ip6}/128`>, Cidr6PrefixNetHostArr>,
    IsEqual<ParseCidr<`${Ip6}/128`>, Cidr6PrefixNetHost>,
    IsEqual<Arr2Cidr<[Ip6Arr, 128]>, Cidr6PrefixNetHost>,
    IsEqual<ParseCidr<[Ip6Arr, 128]>, Cidr6PrefixNetHostArr>,

    IsEqual<Cidr2Arr<`${Ip4}/${Ip4Prefix}`>, Cidr4PrefixArr>,
    IsEqual<ParseCidr<`${Ip4}/${Ip4Prefix}`>, Cidr4Prefix>,
    IsEqual<Arr2Cidr<[Ip4Arr, Ip4Prefix]>, Cidr4Prefix>,
    IsEqual<ParseCidr<[Ip4Arr, Ip4Prefix]>, Cidr4PrefixArr>,

    IsEqual<Cidr2Arr<`${Ip4}/${IpNetmask}`>, CidrMaskArr>,
    IsEqual<ParseCidr<`${Ip4}/${IpNetmask}`>, CidrMask>,
    IsEqual<Arr2Cidr<[Ip4Arr, IpNetmaskArr]>, CidrMask>,
    IsEqual<ParseCidr<[Ip4Arr, IpNetmaskArr]>, CidrMaskArr>,

    IsEqual<ParseCidr<`1.2.3.4.5/24`>, Cidr4Prefix | null>,
    IsEqual<ParseCidr<`1.2.3.4/99`>, Cidr4Prefix | null>,
    IsEqual<ParseCidr<`1.2.3.4/255.255.0.1`>, CidrMask | null>
  >
