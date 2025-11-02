import type { UbusMethod } from 'ubus'

declare global {
  interface IUbusMethods {
    wizard: {
      test: UbusMethod
      emptyArgs: UbusMethod
      // unknownArgs: UbusMethod<unknown>
      withArgs: UbusMethod<{ asd: number }>
      // withArgs2: UbusMethod<number>
    }
  }
}
