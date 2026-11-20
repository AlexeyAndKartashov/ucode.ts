import type { Expects, IsEqual, IsExtends } from '@ucode-ts/types'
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
