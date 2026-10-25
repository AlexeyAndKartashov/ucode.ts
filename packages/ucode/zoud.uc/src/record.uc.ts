import { assertType, isNaN, isNumber, isNumberLike, isPlainObject, isString } from 'ucode-loudash'
import { createIssue } from './core/issue.uc.ts'
import { type Issue, concatIssuePaths } from './core/issue.uc.ts'
import { _check, _issues, _mode, _optional, _partial, _type } from './core/symbols.uc.ts'
import { type MaybeFactory, unwrapFactory } from './core/utils.uc.ts'
import {
  type Infer,
  type KnownValidator,
  type Validator,
  type ValidatorArg,
  type ValidatorImpl,
  ValidatorProto,
} from './core/validator.uc.ts'

export const recordName = 'record'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [recordName]: ZoudRecord
  }
  interface ZoudIssueData {
    RECORD_INVALID: null
    RECORD_MISSING_KEY: null
    RECORD_INVALID_KEY: {
      issues: Issue[]
    }
  }
}

export type RecordArgKey = ValidatorArg<RecordKey>
export type RecordArgValue = ValidatorArg<RecordValue>

type RecordKey = Validator & { [_type]: PropertyKey }
type RecordValue = Validator

type InferRecord<K extends RecordArgKey, V extends RecordArgValue, M extends KeysMode> = _InferRecord<K, V, M>
// prettier-ignore
type _InferRecord<K extends RecordArgKey, V extends RecordArgValue, M extends KeysMode, TK extends PropertyKey = Infer<K>, TV = Infer<V>> =
  undefined extends TV
    ? Partial<Record<TK, TV>>
    : Record<TK, TV>

// & { -readonly [K in keyof T as undefined extends Infer<T[K]> ? never : K]: Infer<T[K]> }
// & { -readonly [K in keyof T as undefined extends Infer<T[K]> ? K : never]?: Infer<T[K]> }

type KeysMode = null | 'loose' | 'partial'
// prettier-ignore
type ExtraObject<M extends KeysMode> =
  M extends 'strict'
    ? unknown
    : Record<PropertyKey, unknown>

export type ZoudRecord<
  K extends RecordArgKey = RecordArgKey,
  V extends RecordArgValue = RecordArgValue,
  M extends KeysMode = KeysMode,
> = Validator<
  InferRecord<K, V, M> & ExtraObject<M>,
  {
    name: typeof recordName
    keyType: K
    valueType: V
    [_mode]: M
  }
>

const RecordProto: ValidatorImpl<ZoudRecord> = {
  name: recordName,
  [_type]: null as unknown as {},
  keyType: null as unknown as RecordArgKey,
  valueType: null as unknown as RecordArgValue,
  [_mode]: null,

  [_issues](obj, failFast) {
    assertType<ZoudRecord>(this)

    if (!isPlainObject(obj)) {
      return [createIssue('RECORD_INVALID')]
    }

    // type Ctx<O = unknown> = {
    //   issues: Issue[]
    //   hasIssues: boolean
    //   output: O | null
    //   addIssue: (...issue: Issue[]) => void
    //   setOutput: (cb: (data: O) => O) => void
    // }

    // function createCtx<O>(failFast: boolean, output?: O | null): Ctx<O> {
    //   return {
    //     issues: [],
    //     hasIssues: false,
    //     output: output ?? null,
    //     addIssue(...issues) {
    //       push(this.issues, ...issues)
    //     },
    //     setOutput(cb) {
    //       if (!failFast) {
    //         this.output = cb(this.output)
    //       }
    //     },
    //   } // as Ctx<O>
    // }

    // declare const ctx: Ctx

    // ctx.setOutput(() => '')

    // ctx.output

    // const { output } = createOutput(() => ({}), failFast)

    // output

    // function createOutput<T>(arg: T, failFast: boolean): (arg: T) => T {
    //   return <U extends T>(arg: U): U => {}
    // }

    const issues: Issue[] = []

    const keyType = unwrapFactory(this.keyType)
    const keyTypeHasNumberSchema = hasNumberSchema(keyType as KnownValidator)
    const valueType = unwrapFactory(this.valueType)
    const mode = this[_mode]

    if (mode !== 'partial') {
      const requiredKeys = uniq(collectLiteralKeys(keyType as KnownValidator) ?? [])

      for (const key of requiredKeys) {
        if (!exists(obj, key)) {
          push(issues, createIssue('RECORD_MISSING_KEY', { path: [key] }))
          if (failFast) return issues
        }
      }
    }

    for (const key of keys(obj)) {
      let keyIssues = keyType[_check](key, failFast)
      if (length(keyIssues) && keyTypeHasNumberSchema && isNumberLike(key)) {
        const numKey = +key
        if (!isNaN(numKey)) {
          keyIssues = keyType[_check](key, failFast)
        }
      }

      if (length(keyIssues) && mode !== 'loose') {
        push(issues, createIssue('RECORD_INVALID_KEY', { path: [key], issues: keyIssues }))
        if (failFast) return issues
      }

      const value = obj[key]
      const valueIssues = valueType[_check](value, failFast)

      for (const valueIssue of valueIssues) {
        valueIssue.path = concatIssuePaths([key], valueIssue.path)
        push(issues, valueIssue)
        if (failFast) return issues
      }

      // switch (mode) {
      //   case null:
      //     break
      //   case 'loose':
      //     break
      //   case 'partial':
      //     break
      //   default:
      //     assertNever(mode)
      // }
    }

    return issues
  },
}

function collectLiteralKeys(arg: MaybeFactory<KnownValidator>): (string | number)[] | null {
  const keys: (string | number)[] = []

  const schema = unwrapFactory(arg)

  if (schema.name === 'enum') {
    push(keys, ...schema.values)
    return keys
  }

  if (schema.name === 'literal') {
    push(keys, ...filter(schema.values, (val) => isString(val) || isNumber(val)))
    return keys
  }

  if (schema.name === 'union') {
    for (const option of schema.options) {
      const optionKeys = collectLiteralKeys(option as MaybeFactory<KnownValidator>)
      if (optionKeys === null) return null
      push(keys, ...optionKeys)
    }

    return keys
  }

  if (schema.name === 'never') {
    return keys
  }

  return null
}

function hasNumberSchema(arg: MaybeFactory<KnownValidator>): boolean {
  const schema = unwrapFactory(arg)

  if (schema.name === 'number') return true

  if (schema.name === 'union') {
    for (const opt of schema.options) {
      if (hasNumberSchema(opt as MaybeFactory<KnownValidator>)) {
        return true
      }
    }
  }

  return false
}

export function record<const K extends RecordArgKey, const V extends RecordArgValue>(key: K, value: V): Readonly<ZoudRecord<K, V, null>>
export function record(keyType: RecordArgKey, valueType: RecordArgValue): ZoudRecord {
  return {
    ...ValidatorProto,
    ...RecordProto,
    keyType,
    valueType,
  }
}

export function looseRecord<const K extends RecordArgKey, const V extends RecordArgValue>(
  key: K,
  value: V,
): Readonly<ZoudRecord<K, V, 'loose'>>
export function looseRecord(keyType: RecordArgKey, valueType: RecordArgValue): ZoudRecord {
  return {
    ...ValidatorProto,
    ...RecordProto,
    keyType,
    valueType,
    [_mode]: 'loose',
  }
}

export function partialRecord<const K extends RecordArgKey, const V extends RecordArgValue>(
  key: K,
  value: V,
): Readonly<ZoudRecord<K, V, 'partial'>>
export function partialRecord(keyType: RecordArgKey, valueType: RecordArgValue): ZoudRecord {
  return {
    ...ValidatorProto,
    ...RecordProto,
    keyType,
    valueType,
    [_mode]: 'partial',
  }
}
