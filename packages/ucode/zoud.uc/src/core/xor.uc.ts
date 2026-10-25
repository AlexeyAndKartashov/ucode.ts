import { assertType } from 'ucode-loudash'
import { type Issue, createIssue } from './issue.uc.ts'
import { _check, _issues, _type } from './symbols.uc.ts'
import { unwrapFactory } from './utils.uc.ts'
import { type Infer, type Validator, type ValidatorArg, type ValidatorImpl, ValidatorProto } from './validator.uc.ts'

export const xorName = 'xor'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [xorName]: ZoudXor
  }
  interface ZoudIssueData {
    XOR_INVALID: {
      options: ZoudXor['options']
      matchedIndices: number[]
      issues: Issue[]
    }
  }
}

export type XorArg = ReadonlyArray<ValidatorArg<Validator>>

export type ZoudXor<V extends XorArg = XorArg> = Validator<
  Infer<V[number]>,
  {
    name: typeof xorName
    options: V
  }
>

const XorProto: ValidatorImpl<ZoudXor> = {
  name: xorName,
  [_type]: null,
  options: null as unknown as ReadonlyArray<Validator>,

  [_issues](arg, failFast) {
    assertType<ZoudXor>(this)

    const subIssues: Issue[] = []
    const matchedIndices: number[] = []
    const { options } = this

    let idx = -1
    for (const opt of options) {
      idx++

      const result = unwrapFactory(opt)[_check](arg, failFast)
      if (!length(result)) {
        push(matchedIndices, idx)
        if (failFast && length(matchedIndices) > 1) break
      } else {
        push(subIssues, ...result)
      }
    }

    const matches = length(matchedIndices)
    if (matches === 1) {
      return []
    }

    return [
      createIssue('XOR_INVALID', {
        options,
        matchedIndices,
        issues: matches === 0 ? subIssues : [],
      }),
    ]
  },
}

export function xor<const V extends XorArg>(options: V): Readonly<ZoudXor<V>>
export function xor(options: XorArg): ZoudXor {
  return {
    ...ValidatorProto,
    ...XorProto,
    options,
  }
}
