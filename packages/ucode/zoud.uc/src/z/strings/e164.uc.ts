import { regexes } from '../regexes/index.uc.ts'
import { stringFormat } from './stringFormat.ts'

export function e164() {
  return stringFormat('e164', regexes.e164)
}
