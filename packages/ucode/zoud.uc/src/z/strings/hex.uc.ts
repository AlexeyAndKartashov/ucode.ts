import { regexes } from '../regexes/index.uc.ts'
import { stringFormat } from './stringFormat.ts'

export function hex() {
  return stringFormat('hex', regexes.hex)
}
