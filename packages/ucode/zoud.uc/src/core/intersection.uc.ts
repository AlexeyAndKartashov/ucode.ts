import type { UnionToIntersection } from '@ucode-ts/types'
import { assertType } from 'ucode-loudash'
import { type Issue, createIssue } from './issue.uc.ts'
import { _check, _issues, _type } from './symbols.uc.ts'
import { unwrapFactory } from './utils.uc.ts'
import { type Infer, type Validator, type ValidatorArg, type ValidatorImpl, ValidatorProto } from './validator.uc.ts'

export const intersectionName = 'intersection'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [intersectionName]: ZoudIntersection
  }
  interface ZoudIssueData {
    INTERSECTION_INVALID: {
      options: ZoudIntersection['options']
      issues: Issue[]
    }
  }
}

export type IntersectionArg = ReadonlyArray<ValidatorArg>

// prettier-ignore
export type ZoudIntersection<V extends IntersectionArg = IntersectionArg> = Validator<
  UnionToIntersection<
    Infer<V[number]>
  >,
  & {
    name: typeof intersectionName
    options: V
  }
>

const IntersectionProto: ValidatorImpl<ZoudIntersection /* , IntersectionProtoMixed */> = {
  name: intersectionName,
  [_type]: null,
  options: null as unknown as ReadonlyArray<Validator>,

  [_issues](arg, failFast) {
    assertType<ZoudIntersection>(this)

    const subIssues: Issue[] = []
    const { options } = this

    for (const opt of options) {
      const issuesResult = unwrapFactory(opt)[_check](arg, failFast)
      push(subIssues, ...issuesResult)

      if (failFast && length(subIssues)) break
    }

    // prettier-ignore
    return length(subIssues)
      ? [createIssue('INTERSECTION_INVALID', { options, issues: subIssues })]
      : subIssues // is empty array here
  },
}

export function intersection<const V extends IntersectionArg>(options: V): Readonly<ZoudIntersection<V>>
export function intersection(options: IntersectionArg): ZoudIntersection {
  return {
    ...ValidatorProto,
    ...IntersectionProto,
    options,
  }
}
