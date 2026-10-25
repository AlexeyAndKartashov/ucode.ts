import type { NonEmptyArray } from '@ucode-ts/types'
import { assertType, isPlainObject } from 'ucode-loudash'
import { type Issue, createIssue } from './core/issue.uc.ts'
import { _check, _disc, _issues, _type } from './core/symbols.uc.ts'
import { unwrapFactory } from './core/utils.uc.ts'
import { type Infer, type Validator, type ValidatorArg, type ValidatorImpl, ValidatorProto } from './core/validator.uc.ts'
import type { ZoudObject } from './object.uc.ts'

export const discriminatedUnionName = 'discriminatedUnion'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [discriminatedUnionName]: ZoudDiscriminatedUnion
  }
  interface ZoudIssueData {
    DISCRIMINATED_UNION_INVALID: {
      options: ZoudDiscriminatedUnion['options']
      discriminant: ZoudDiscriminatedUnion[typeof _disc]
      issues: Issue[]
    }
  }
}

export type DiscriminatedUnionArg = NonEmptyArray<ValidatorArg<ZoudObject>, true>
export type DiscriminatedUnionArgDisc = string

// prettier-ignore
export type ZoudDiscriminatedUnion<Disc extends DiscriminatedUnionArgDisc = DiscriminatedUnionArgDisc, V extends DiscriminatedUnionArg = DiscriminatedUnionArg> = Validator<
  Infer<V[number]>,
  {
    name: typeof discriminatedUnionName
    [_disc]: Disc
    options: V
  }
>

export function getDiscriminatedOption<
  const DU extends ZoudDiscriminatedUnion,
  const Disc extends DU[typeof _disc],
  const Value extends Infer<DU>[Disc],
>(discUnion: DU, value: Value): DU['options'][number] | null {
  const disc = discUnion[_disc]

  for (const opt of discUnion.options) {
    const v = unwrapFactory(opt)
    if (v.name !== 'object') continue

    const propV = unwrapFactory(v.shape[disc])
    if (!propV) continue

    if (propV.validate(value)) return opt
  }

  return null
}

const DiscriminatedUnionProto: ValidatorImpl<ZoudDiscriminatedUnion> = {
  name: discriminatedUnionName,
  [_type]: null as unknown as ZoudObject,
  [_disc]: null as unknown as DiscriminatedUnionArgDisc,
  options: null as unknown as DiscriminatedUnionArg,

  [_issues](arg, failFast) {
    assertType<ZoudDiscriminatedUnion>(this)

    const { options, [_disc]: discriminant } = this
    const subIssues: Issue[] = []

    if (!isPlainObject(arg)) {
      return [createIssue('OBJECT_INVALID')]
    }

    if (!(discriminant in arg)) {
      return [createIssue('OBJECT_INVALID_MISSING_KEY', { key: discriminant })]
    }

    assertType<keyof typeof arg>(discriminant)

    const opt = getDiscriminatedOption(
      this,
      // @ts-expect-error
      arg[discriminant],
    )

    if (!opt) {
      return [createIssue('DISCRIMINATED_UNION_INVALID', { options, discriminant, issues: subIssues })]
    }

    return (
      unwrapFactory(opt)
        //// @ts-expect-error
        // .omit({ [discriminant]: true })
        [_check](arg, failFast)
    )
  },
}

export function discriminatedUnion<const Disc extends DiscriminatedUnionArgDisc, const V extends DiscriminatedUnionArg>(
  disc: Disc,
  options: V,
): Readonly<ZoudDiscriminatedUnion<Disc, V>>
export function discriminatedUnion(disc: DiscriminatedUnionArgDisc, options: DiscriminatedUnionArg): ZoudDiscriminatedUnion {
  return {
    ...ValidatorProto,
    ...DiscriminatedUnionProto,
    [_disc]: disc,
    options,
  }
}
