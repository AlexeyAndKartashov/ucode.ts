/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Expects, IsEqual, IsExtends } from 'loudash.ucode/types'
import type { ParsePort, Port, PortDynamic, PortSystem, PortUser } from '../base/port.uc.ts'

// @ts-expect-error tests is unused in product code
type _PortTest =
  // prettier-ignore
  Expects<
    IsExtends<PortSystem, Port>,
    IsExtends<PortUser, Port>,
    IsExtends<PortDynamic, Port>,

    IsEqual<ParsePort<127>, Port | null>,
    IsEqual<ParsePort<'127'>, Port | null>,
    IsEqual<ParsePort<number>, Port | null>,
    IsEqual<ParsePort<PortUser>, PortUser>,
    IsEqual<ParsePort<`${PortUser}`>, PortUser>,
    IsEqual<ParsePort<Port>, Port>
  >
