/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Expects, IsEqual } from 'loudash.ucode/types'
import type {
  Arr2HostnamePort,
  HostnamePort,
  HostnamePort2Arr,
  HostnamePortArr,
  HostnamePortArrRaw,
  HostnamePortRaw,
  ParseHostnamePort,
} from '../base/hostnamePort.uc.ts'

// @ts-expect-error tests is unused in product code
type _HostnamePortTest =
  // prettier-ignore
  Expects<
    IsEqual<HostnamePort2Arr<null | undefined>, null>,
    IsEqual<Arr2HostnamePort<null | undefined>, null>,
    IsEqual<ParseHostnamePort<null | undefined>, null>,

    IsEqual<HostnamePort2Arr<HostnamePortRaw>, HostnamePortArr | null>,
    IsEqual<ParseHostnamePort<HostnamePortRaw>, HostnamePort | null>,
    IsEqual<Arr2HostnamePort<HostnamePortArrRaw>, HostnamePort | null>,
    IsEqual<ParseHostnamePort<HostnamePortArrRaw>, HostnamePortArr | null>,

    IsEqual<HostnamePort2Arr<HostnamePort>, HostnamePortArr>,
    IsEqual<ParseHostnamePort<HostnamePort>, HostnamePort>,
    IsEqual<Arr2HostnamePort<HostnamePortArr>, HostnamePort>,
    IsEqual<ParseHostnamePort<HostnamePortArr>, HostnamePortArr>,

    IsEqual<HostnamePort2Arr<`hostname:123`>, HostnamePortArr | null>,
    IsEqual<ParseHostnamePort<`hostname:123`>, HostnamePort | null>,
    IsEqual<Arr2HostnamePort<['hostname', '123']>, HostnamePort | null>,
    IsEqual<ParseHostnamePort<['hostname', '123']>, HostnamePortArr | null>
  >
