import type { LiteralUnion } from '@ucode-ts/types'
import { regexes } from '../regexes/index.uc.ts'
import { stringFormat } from './stringFormat.ts'

export function mac(opts?: { delimiter?: LiteralUnion<':' | '-'> | null | undefined }) {
  return stringFormat('mac', regexes.mac(opts?.delimiter))
}
