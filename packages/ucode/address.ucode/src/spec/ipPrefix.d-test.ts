/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Expects, IsEqual, IsExtends } from 'loudash.ucode/types'
import type { Ip4Prefix, Ip4PrefixMax, Ip6Prefix, Ip6PrefixMax, IpPrefix, IpPrefixMin, ParseIpPrefix } from '../base/ipPrefix.uc.ts'

// @ts-expect-error tests is unused in product code
type _IpPrefixTest =
  // prettier-ignore
  Expects<
    IsExtends<Ip4Prefix, Ip6Prefix>,
    IsExtends<Ip4PrefixMax, Ip4Prefix>,
    IsExtends<Ip4PrefixMax, Ip6Prefix>,
    IsExtends<Ip6PrefixMax, Ip6Prefix>,
    IsExtends<IpPrefixMin, Ip4Prefix>,
    IsExtends<IpPrefixMin, Ip6Prefix>,

    IsEqual<ParseIpPrefix<string>, IpPrefix | null>,
    IsEqual<ParseIpPrefix<string, 4>, Ip4Prefix | null>,
    IsEqual<ParseIpPrefix<string, 6>, Ip6Prefix | null>,

    IsEqual<ParseIpPrefix<127>, IpPrefix | null>,
    IsEqual<ParseIpPrefix<127, 4>, Ip4Prefix | null>,
    IsEqual<ParseIpPrefix<127, 6>, Ip6Prefix | null>,
    IsEqual<ParseIpPrefix<'127'>, IpPrefix | null>,
    IsEqual<ParseIpPrefix<0>, IpPrefixMin>,
    IsEqual<ParseIpPrefix<32>, Ip4PrefixMax>,
    IsEqual<ParseIpPrefix<32, 6>, Ip4PrefixMax>,
    IsEqual<ParseIpPrefix<128>, Ip6PrefixMax>,
    IsEqual<ParseIpPrefix<128, 4>, never>,
    IsEqual<ParseIpPrefix<'128'>, Ip6PrefixMax>,
    IsEqual<ParseIpPrefix<number>, IpPrefix | null>,
    IsEqual<ParseIpPrefix<number, 4>, Ip4Prefix | null>,
    IsEqual<ParseIpPrefix<number, 6>, Ip6Prefix | null>,
    IsEqual<ParseIpPrefix<Ip4PrefixMax>, Ip4PrefixMax>,
    IsEqual<ParseIpPrefix<`${Ip4PrefixMax}`>, Ip4PrefixMax>,
    IsEqual<ParseIpPrefix<Ip4PrefixMax, 6>, Ip4PrefixMax>,
    IsEqual<ParseIpPrefix<Ip6PrefixMax>, Ip6PrefixMax>,
    IsEqual<ParseIpPrefix<Ip6PrefixMax, 4>, never>,
    IsEqual<ParseIpPrefix<IpPrefix>, IpPrefix>,
    IsEqual<ParseIpPrefix<IpPrefix, 4>, Ip4Prefix>,
    IsEqual<ParseIpPrefix<IpPrefix, 6>, Ip6Prefix>
  >
