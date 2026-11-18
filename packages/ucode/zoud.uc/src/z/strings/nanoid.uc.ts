import { isNullable, isUInt64 } from 'ucode-loudash'
import { regexes } from '../regexes/index.uc.ts'
import { stringFormat } from './stringFormat.ts'

export function nanoid(opts?: { length?: number } | null | undefined) {
  const len = opts?.length ?? null
  assert(isNullable(len) || isUInt64(len), `Invalid nanoid length: ${len}`)

  const pattern = isNullable(len) ? regexes.nanoid : regexes.nanoidOfLength(len)
  return stringFormat('nanoid', pattern)
}
