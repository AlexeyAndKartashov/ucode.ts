import { regexes } from '../regexes/index.uc.ts'
import { stringFormat } from './stringFormat.ts'

export function xid() {
  return stringFormat('xid', regexes.xid)
}
