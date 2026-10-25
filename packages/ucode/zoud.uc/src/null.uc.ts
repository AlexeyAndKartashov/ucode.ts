import { _issues, _type } from './core/symbols.uc.ts'
import { type ZoudLiteral, literal } from './literal.uc.ts'

export function nullFactory(): Readonly<ZoudLiteral<null>> {
  return literal(null)
}
