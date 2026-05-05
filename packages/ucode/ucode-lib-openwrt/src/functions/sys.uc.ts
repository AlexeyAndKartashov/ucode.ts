import type { Maybe } from '@ucode-ts/types'
import { readfile } from 'fs'
import { includes, isEmpty, isNonEmpty, isString } from 'ucode-lib-loudash'
import { exec } from 'ucode-lib-sys'

export function getInstRoot(): string {
  return getenv('IPKG_INSTROOT') ?? ''
}

export function withSystemLock<T>(lockName: string, cb: () => T): T {
  const root = getInstRoot()
  if (isNonEmpty(root)) {
    return cb()
  }

  const lockPath = includes(lockName, '/') ? lockName : `/var/lock/${lockName}`

  exec(['lock', lockPath])

  try {
    return cb()
  } finally {
    exec(['lock', '-u', lockPath])
  }
}

export function getCmdlineVar(name: string): Maybe<string> {
  const cmdline = readfile('/proc/cmdline')
  if (isEmpty(cmdline)) {
    return null
  }

  const matched = match(cmdline, regexp(`\\b${name}(?:=([^\\s]+))?\\b`))?.[1]

  return isString(matched) ? matched : null
}
