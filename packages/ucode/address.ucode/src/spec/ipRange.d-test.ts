/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Expects, IsEqual, Satisfies } from 'loudash.ucode/types'
import type {
  Arr2IpRange,
  Ip4Range,
  Ip4RangeArr,
  Ip6Range,
  Ip6RangeArr,
  IpRange,
  IpRange2Arr,
  IpRangeArr,
  IpRangeArrRaw,
  IpRangeRaw,
  ParseIpRange,
  __Ip4Range,
} from '../base/ipRange.uc.ts'

// @ts-expect-error tests is unused in product code
type _IpRangeTest =
  // prettier-ignore
  Expects<
    IsEqual<IpRange2Arr<null | undefined>, null>,
    IsEqual<Arr2IpRange<null | undefined>, null>,
    IsEqual<ParseIpRange<null | undefined>, null>,

    IsEqual<IpRange2Arr<string>, IpRangeArr | null>,
    IsEqual<ParseIpRange<string>, IpRange | null>,
    IsEqual<Arr2IpRange<number[][]>, IpRange | null>,
    IsEqual<ParseIpRange<number[][]>, IpRangeArr | null>,

    IsEqual<IpRange2Arr<IpRangeRaw>, IpRangeArr | null>,
    IsEqual<ParseIpRange<IpRangeRaw>, IpRange | null>,
    IsEqual<Arr2IpRange<IpRangeArrRaw>, IpRange | null>,
    IsEqual<ParseIpRange<IpRangeArrRaw>, IpRangeArr | null>,

    IsEqual<IpRange2Arr<IpRangeRaw | null | undefined>, IpRangeArr | null>,
    IsEqual<ParseIpRange<IpRangeRaw | null | undefined>, IpRange | null>,
    IsEqual<Arr2IpRange<IpRangeArrRaw | null | undefined>, IpRange | null>,
    IsEqual<ParseIpRange<IpRangeArrRaw | null | undefined>, IpRangeArr | null>,

    IsEqual<IpRange2Arr<string>, IpRangeArr | null>,
    IsEqual<ParseIpRange<string>, IpRange | null>,
    IsEqual<Arr2IpRange<number[][]>, IpRange | null>,
    IsEqual<ParseIpRange<number[][]>, IpRangeArr | null>,

    IsEqual<IpRange2Arr<string & { brand: 'brand' }>, IpRangeArr | null>,
    IsEqual<ParseIpRange<string & { brand: 'brand' }>, IpRange | null>,
    IsEqual<Arr2IpRange<number[][] & { brand: 'brand' }>, IpRange | null>,
    IsEqual<ParseIpRange<number[][] & { brand: 'brand' }>, IpRangeArr | null>,

    IsEqual<IpRange2Arr<'-3.3.3.3'>, IpRangeArr | null>,
    IsEqual<ParseIpRange<'-3.3.3.3'>, IpRange | null>,
    IsEqual<Arr2IpRange<[[], [3, 3, 3, 3]]>, IpRange | null>,
    IsEqual<ParseIpRange<[[], [3, 3, 3, 3]]>, IpRangeArr | null>,

    IsEqual<
      IpRange2Arr<`${Ip4Start}-255.255.255.255` & { brand: 'brand' }>,
      Satisfies<
        __Ip4Range<[Ip4StartArr, Ip4EndArr]>,
        Ip4RangeArr
      > | null
    >,
    IsEqual<
      ParseIpRange<`${Ip4Start}-255.255.255.255` & { brand: 'brand' }>,
      Satisfies<
        __Ip4Range<`${Ip4Start}-${Ip4End}`>,
        Ip4Range
      > | null
    >,
    IsEqual<
      Arr2IpRange<[Ip4StartArr, [255, 255, 255, 255]] & { brand: 'brand' }>,
      Satisfies<
        __Ip4Range<`${Ip4Start}-${Ip4End}`>,
        Ip4Range
      > | null
    >,
    IsEqual<
      ParseIpRange<[Ip4StartArr, [255, 255, 255, 255]] & { brand: 'brand' }>,
      Satisfies<
        __Ip4Range<[Ip4StartArr, Ip4EndArr]>,
        Ip4RangeArr
      > | null
    >,

    IsEqual<
      IpRange2Arr<`${Ip4StartBase}-1.2.3.4` & { brand: 'brand' }>,
      Satisfies<
        __Ip4Range<[Ip4StartArr, Ip4Arr]>,
        Ip4RangeArr
      > | null
    >,
    IsEqual<
      ParseIpRange<`${Ip4StartBase}-1.2.3.4` & { brand: 'brand' }>,
      Satisfies<
        __Ip4Range<`${Ip4Start}-${Ip4}`>,
        Ip4Range
      > | null
    >,
    IsEqual<
      Arr2IpRange<[Ip4StartArrBase, [1, 2, 3, 4]] & { brand: 'brand' }>,
      Satisfies<
        __Ip4Range<`${Ip4Start}-${Ip4}`>,
        Ip4Range
      > | null
    >,
    IsEqual<
      ParseIpRange<[Ip4StartArrBase, [1, 2, 3, 4]] & { brand: 'brand' }>,
      Satisfies<
        __Ip4Range<[Ip4StartArr, Ip4Arr]>,
        Ip4RangeArr
      > | null
    >,

    IsEqual<
      IpRange2Arr<`${Ip4Start}-1.2.3` & { brand: 'brand' }>,
      IpRangeArr | null
    >,
    IsEqual<
      ParseIpRange<`${Ip4Start}-1.2.3` & { brand: 'brand' }>,
      IpRange | null
    >,
    IsEqual<
      Arr2IpRange<[Ip4StartArr, [1, 2, 3]] & { brand: 'brand' }>,
      IpRange | null
    >,
    IsEqual<
      ParseIpRange<[Ip4StartArr, [1, 2, 3]] & { brand: 'brand' }>,
      IpRangeArr | null
    >,

    IsEqual<IpRange2Arr<Ip6Range>, Ip6RangeArr>,
    IsEqual<ParseIpRange<Ip6Range>, Ip6Range>,
    IsEqual<Arr2IpRange<Ip6RangeArr>, Ip6Range>,
    IsEqual<ParseIpRange<Ip6RangeArr>, Ip6RangeArr>,

    // IsEqual<
    //   IpRange2Arr<JoinBrand<Ip6Range, string, { brand: 'brand' }>>,
    //   JoinBrand<Ip6RangeArr, Ip6RangeArrBase, { brand: 'brand' }>
    // >,
    // IsEqual<
    //   ParseIpRange<JoinBrand<Ip6Range, string, { brand: 'brand' }>>,
    //   JoinBrand<Ip6Range, string, { brand: 'brand' }>
    // >,
    // IsEqual<
    //   Arr2IpRange<JoinBrand<Ip6RangeArr, Ip6RangeArrBase, { brand: 'brand' }>>,
    //   JoinBrand<Ip6Range, string, { brand: 'brand' }>
    // >,
    // IsEqual<
    //   ParseIpRange<JoinBrand<Ip6RangeArr, Ip6RangeArrBase, { brand: 'brand' }>>,
    //   JoinBrand<Ip6RangeArr, Ip6RangeArrBase, { brand: 'brand' }>
    // >,

    IsEqual<IpRange2Arr<`${Ip6Example}-${Ip6Example}`>, Ip6RangeArr | null>,
    IsEqual<ParseIpRange<`${Ip6Example}-${Ip6Example}`>, Ip6Range | null>,
    IsEqual<Arr2IpRange<[Ip6ArrBase, Ip6ArrBase]>, Ip6Range | null>,

    IsEqual<ParseIpRange<[Ip4ArrBase, Ip6ArrBase]>, IpRangeArr | null>
  >
