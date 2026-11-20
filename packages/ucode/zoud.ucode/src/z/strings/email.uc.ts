import { regexes } from '../regexes/index.uc.ts'
import { stringFormat } from './stringFormat.ts'

export function email(opts?: { pattern?: RegExp | null | undefined } | null | undefined) {
  return stringFormat('email', opts?.pattern ?? regexes.email)
}
