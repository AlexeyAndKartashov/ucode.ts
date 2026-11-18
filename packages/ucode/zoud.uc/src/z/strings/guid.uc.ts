import { regexes } from '../regexes/index.uc.ts'
import { stringFormat } from './stringFormat.ts'

export function guid() {
  return stringFormat('guid', regexes.guid)
}
