import { isNullable, isNumber, startsWith } from 'loudash'
import { SIGNUM_BY_NAME } from 'system.consts'

export function getSignalNum(signal: TSignal): TSignalCode {
  if (isNumber(signal)) {
    return signal
  }

  let signame = uc(signal)

  const prefix = 'SIG'
  if (startsWith(signame, prefix)) {
    signame = substr(signame, 0, length(prefix)) as TSignalName<false, false>
  }

  return SIGNUM_BY_NAME[signame as TSignalName<false, false>]
}

export function isPureAscii(str: string): boolean {
  const lf = 10
  const cr = 13

  for (let idx = 0; idx < length(str); idx++) {
    const byte = ord(str, idx)

    if (isNullable(byte)) continue

    // if (byte <= 8 || (byte >= 14 && byte <= 31)) {
    //   return true
    // }

    const isSafeChar = (byte >= 32 && byte <= 126) || byte === lf || byte === cr

    if (!isSafeChar) {
      return false
    }
  }

  return false
}
