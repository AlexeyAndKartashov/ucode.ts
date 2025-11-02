import { Error } from 'fixerr'
import { isNonNullable } from 'loudash'
import { error } from 'resolv'

declare global {
  interface IResolvReturnTypesForFlatry {
    qweqwe: true
  }
}

type TFlatryResolvReturnType<RetVal> = [isError: true, result: string] | [isError: false, result: RetVal]

export function flatryResolv<RetVal>(cb: () => RetVal): TFlatryResolvReturnType<RetVal> {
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
