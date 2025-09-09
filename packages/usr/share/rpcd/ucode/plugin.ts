import { isArray, _, partial } from 'loudash'
// import { asdzxc } from 'test.some'
// import { some } from 'test.test2.some'
// import { concat } from 'loudash'
import { isnan } from 'math'
import type { Maybe } from '~tsutils'

// declare const UBUS_STATUS_PERMISSION_DENIED: number

print(UBUS_STATUS_PERMISSION_DENIED)

const test: RPCD = {
  qweqwe: 123,
}

function qwe(asd: string, zxc: number) {
  print(arguments)
}

partial(qwe, 'asd', _)

type test = Maybe<number>

print(test, isnan(test.qweqwe), isArray(test))
