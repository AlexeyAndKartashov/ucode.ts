import { assertType } from 'ucode-loudash'
import { type Issue, createIssue } from './issue.uc.ts'
import { _check, _issues, _type } from './symbols.uc.ts'
import { unwrapFactory } from './utils.uc.ts'
import { type Infer, type Validator, type ValidatorArg, type ValidatorImpl, ValidatorProto } from './validator.uc.ts'

export const unionName = 'union'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [unionName]: ZoudUnion
  }
  interface ZoudIssueData {
    UNION_INVALID: {
      options: ZoudUnion['options']
      issues: Issue[]
    }
  }
}

export type UnionArg = ReadonlyArray<ValidatorArg>

// prettier-ignore
export type ZoudUnion<V extends UnionArg = UnionArg> = Validator<
  Infer<V[number]>,
  {
    name: typeof unionName
    options: V
  }
>

const UnionProto: ValidatorImpl<ZoudUnion> = {
  name: unionName,
  [_type]: null,
  options: null as unknown as ReadonlyArray<Validator>,

  [_issues](arg, failFast) {
    assertType<ZoudUnion>(this)

    const subIssues: Issue[] = []
    const { options } = this

    for (const opt of options) {
      const result = unwrapFactory(opt)[_check](arg, failFast)
      if (!length(result)) return result // is empty array here
      push(subIssues, ...result)
    }

    // prettier-ignore
    return length(subIssues)
      ? [createIssue('UNION_INVALID', { options, issues: subIssues })]
      : subIssues // is empty array here
  },
}

export function union<const V extends UnionArg>(options: V): Readonly<ZoudUnion<V>>
export function union(options: UnionArg): ZoudUnion {
  return {
    ...ValidatorProto,
    ...UnionProto,
    options,
  }
}
