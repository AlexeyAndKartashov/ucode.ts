import { Error } from 'fixerr'
import { isNonNullable } from 'loudash'
import { error } from '_rtnl_'

declare global {
  interface IRtnlReturnTypesForFlatry {
    qweqwe: true
  }
}

type TFlatryRtnlReturnType<RetVal> = [isError: true, result: string] | [isError: false, result: RetVal]

export function flatryRtnl<RetVal>(cb: () => RetVal): TFlatryRtnlReturnType<RetVal> {
  // clear previous errors
  while (!!error()) {}

  try {
    const res = cb()
    const message = error()

    return isNonNullable(message) ? [true, message] : [false, res]
  } catch (err) {
    const message = error()

    if (isNonNullable(message)) {
      return [true, message]
    }

    die(Error(err))
  }
}
