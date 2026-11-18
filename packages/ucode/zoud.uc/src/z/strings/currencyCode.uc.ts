import { regexes } from '../regexes/index.uc.ts'
import { stringFormat } from './stringFormat.ts'

export function currencyCode() {
  return stringFormat('currency_code', regexes.currencyCode)
}
