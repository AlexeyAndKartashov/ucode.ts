import type { ZoudCore } from './core.uc.ts'
import type { ZoudNullable } from './nullable.uc.ts'
import type { ZoudOptional } from './optional.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './type.uc.ts'

export function nullish<const S extends ZoudCore>(schema: S): ZoudOptional<ZoudNullable<S>>
export function nullish(schema: ZoudCore): ZoudOptional<ZoudNullable> {
  assert(isZoudType(schema), invalidZoudTypeMsg('nullish'))

  // @ts-expect-error
  return schema.nullish()
}
