/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Brand, Expects, IsEqual, Satisfies } from 'loudash.ucode/types'
import type { Port, PortSystem } from '../base/port.uc.ts'
import type { Arr2PortRange, ParsePortRange, PortRange, PortRange2Arr, PortRangeArr } from '../base/portRange.uc.ts'

// @ts-expect-error tests is unused in product code
type _PortRangeTest =
  // prettier-ignore
  Expects<
    IsEqual<PortRange2Arr<null | undefined>, null>,
    IsEqual<Arr2PortRange<null | undefined>, null>,
    IsEqual<ParsePortRange<null | undefined>, null>,

    IsEqual<PortRange2Arr<string>, PortRangeArr | null>,
    IsEqual<ParsePortRange<string>, PortRange | null>,
    IsEqual<Arr2PortRange<number[]>, PortRange | null>,
    IsEqual<ParsePortRange<number[]>, PortRangeArr | null>,

    IsEqual<PortRange2Arr<`qwe-123`>, PortRangeArr | null>,
    IsEqual<ParsePortRange<`qwe-123`>, PortRange | null>,
    IsEqual<Arr2PortRange<[123, number]>, PortRange | null>,
    IsEqual<ParsePortRange<[123, number]>, PortRangeArr | null>,

    IsEqual<PortRange2Arr<`123-123`>, PortRangeArr | null>,
    IsEqual<ParsePortRange<`123-123`>, PortRange | null>,
    IsEqual<Arr2PortRange<[123, 123]>, PortRange | null>,
    IsEqual<ParsePortRange<[123, 123]>, PortRangeArr | null>,

    IsEqual<
      PortRange2Arr<`${PortSystem}-123`>,
      Satisfies<
        Brand<[PortSystem, Port], 'PortRange'>,
        PortRangeArr
      > | null
    >,
    IsEqual<
      ParsePortRange<`${PortSystem}-123`>,
      Satisfies<
        Brand<`${PortSystem}-${Port}`, 'PortRange'>,
        PortRange
      > | null
    >,
    IsEqual<
      Arr2PortRange<[PortSystem, 123]>,
      Satisfies<
        Brand<`${PortSystem}-${Port}`, 'PortRange'>,
        PortRange
      > | null
    >,
    IsEqual<
      ParsePortRange<[PortSystem, 123]>,
      Satisfies<
        Brand<[PortSystem, Port], 'PortRange'>,
        PortRangeArr
      > | null
    >,

    IsEqual<PortRange2Arr<PortRange>, PortRangeArr>,
    IsEqual<ParsePortRange<PortRange>, PortRange>,
    IsEqual<Arr2PortRange<PortRangeArr>, PortRange>,
    IsEqual<ParsePortRange<PortRangeArr>, PortRangeArr>,

    IsEqual<PortRange2Arr<Brand<`${PortSystem}-${Port}`, 'PortRange'>>, Brand<[PortSystem, Port], 'PortRange'>>,
    IsEqual<ParsePortRange<Brand<`${PortSystem}-${Port}`, 'PortRange'>>, Brand<`${PortSystem}-${Port}`, 'PortRange'>>,
    IsEqual<Arr2PortRange<Brand<[PortSystem, Port], 'PortRange'>>, Brand<`${PortSystem}-${Port}`, 'PortRange'>>,
    IsEqual<ParsePortRange<Brand<[PortSystem, Port], 'PortRange'>>, Brand<[PortSystem, Port], 'PortRange'>>
  >
