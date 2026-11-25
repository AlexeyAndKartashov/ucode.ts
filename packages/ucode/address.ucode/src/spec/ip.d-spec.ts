/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Expects, IsEqual } from 'loudash.ucode/types'
import type { ParseIp, ParseNetmask } from '../base/ip.uc.ts'

// @ts-expect-error tests is unused in product code
type _IpTest =
  // prettier-ignore
  Expects<
    IsEqual<IpToArr<null>, null>,
    IsEqual<ParseIp<null>, null>,
    IsEqual<IpToArr<Ip4Raw>, IpArr | null>,
    IsEqual<ParseIp<Ip4Raw>, Ip | null>,
    IsEqual<ArrToIp<IpArrRaw>, Ip | null>,
    IsEqual<ParseIp<IpArrRaw>, IpArr | null>,

    IsEqual<IpToArr<Ip4StartBase>, Ip4StartArr>,
    IsEqual<IpToArr<Ip4Start>, Ip4StartArr>,
    IsEqual<ParseIp<Ip4StartBase>, Ip4Start>,
    IsEqual<ParseIp<Ip4Start>, Ip4Start>,

    IsEqual<ArrToIp<Ip4StartArrBase>, Ip4Start>,
    IsEqual<ArrToIp<Ip4StartArr>, Ip4Start>,
    IsEqual<ParseIp<Ip4StartArrBase>, Ip4StartArr>,
    IsEqual<ParseIp<Ip4StartArr>, Ip4StartArr>,

    IsEqual<IpToArr<Ip6Base>, Ip6Arr | null>,
    IsEqual<ArrToIp<Ip6ArrBase>, Ip6 | null>,
    IsEqual<ParseIp<Ip6Base>, Ip6 | null>,
    IsEqual<ParseIp<Ip6ArrBase>, Ip6Arr | null>
  >

// @ts-expect-error tests is unused in product code
type _ParseNetmaskTest =
  // prettier-ignore
  Expects<
    IsEqual<ParseNetmask<null>, null>,
    IsEqual<ParseNetmask<Ip4Raw>, IpNetmask | null>,
    IsEqual<ParseNetmask<IpArrRaw>, IpNetmaskArr | null>,

    IsEqual<ParseNetmask<Ip4>, IpNetmask | null>,
    IsEqual<ParseNetmask<Ip4Base>, IpNetmask | null>,
    IsEqual<ParseNetmask<Ip4Arr>, IpNetmaskArr | null>,
    IsEqual<ParseNetmask<Ip4ArrBase>, IpNetmaskArr | null>,

    IsEqual<ParseNetmask<'0.0.0.0'>, Ip4Start>,
    IsEqual<ParseNetmask<[255, 255, 255, 255]>, Ip4EndArr>,

    IsEqual<ParseNetmask<Ip4Start>, Ip4Start>,
    IsEqual<ParseNetmask<Ip4StartBase>, Ip4Start>,
    IsEqual<ParseNetmask<Ip4StartArr>, Ip4StartArr>,
    IsEqual<ParseNetmask<Ip4StartArrBase>, Ip4StartArr>,

    IsEqual<ParseNetmask<Ip6Start>, null>,
    IsEqual<ParseNetmask<Ip6StartBase>, null>,
    IsEqual<ParseNetmask<Ip6StartArr>, null>,
    IsEqual<ParseNetmask<Ip6StartArrBase>, null>
  >
