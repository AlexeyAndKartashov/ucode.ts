import type { Maybe } from '@ucode-ts/types'
import { isString } from 'ucode-lib-loudash'
import { exec } from './exec.uc.ts'

export function hasBin<T extends Maybe<undefined | string>>(name: T): T extends null | undefined ? false : boolean
export function hasBin(name: Maybe<undefined | string>): boolean {
  if (!isString(name) || !name) return false

  const { code } = exec(['type', name])
  return code === 0
}
