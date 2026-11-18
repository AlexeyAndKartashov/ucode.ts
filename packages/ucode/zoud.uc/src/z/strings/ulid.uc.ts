import { regexes } from '../regexes/index.uc.ts'
import { stringFormat } from './stringFormat.ts'

export function ulid() {
  return stringFormat('ulid', regexes.ulid)
}
