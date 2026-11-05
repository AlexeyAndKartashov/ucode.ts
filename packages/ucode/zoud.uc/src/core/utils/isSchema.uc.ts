import { isNonNullable } from 'ucode-loudash'
import type { Schema, SchemaBase } from '../validator.uc.ts'
import { _check } from './symbols.uc.ts'

export function isSchema(schema: unknown): schema is SchemaBase {
  return !!schema && exists(proto(schema) ?? {}, _check)
}

export function invalidSchemaMsg(parentName?: string | null | undefined, ...path: (string | number)[]): string {
  let msg = 'Expected a Zoud schema'

  if (isNonNullable(parentName)) {
    msg += ` in ${parentName}`

    if (length(path)) {
      msg += `: ${join('.', path)}`
    }
  }

  return msg
}

export function ensureSchema<S extends Schema>(
  schema: S | null | undefined,
  parentName?: string | null | undefined,
  ...path: (string | number)[]
): S {
  if (schema) {
    const pr = proto(schema)
    if (pr && exists(pr, _check)) {
      return schema
    }
  }

  let msg = 'Expected a Zoud schema'

  if (isNonNullable(parentName)) {
    msg += ` in ${parentName}`

    if (length(path)) {
      msg += `: ${join('.', path)}`
    }
  }

  die(msg)
}
