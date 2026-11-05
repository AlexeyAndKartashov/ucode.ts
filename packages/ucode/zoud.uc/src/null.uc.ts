import { _type } from './core/utils/symbols.uc.ts'
import { type ZoudLiteral, literal } from './literal.uc.ts'

export function nullFactory(): ZoudLiteral<null> {
  return literal(null)
}
