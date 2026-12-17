/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { assertNever } from 'loudash.ucode'
import { NEVER, createIssue } from '../core/core.uc.ts'
import type { ZoudPipe } from '../core/pipe.uc.ts'
import type { ZoudTransform } from '../core/transform.uc.ts'
import { type ZoudString, string } from './string.uc.ts'

const Truthy = ['true', '1', 'yes', 'on', 'y', 'enabled']
const Falsy = ['false', '0', 'no', 'off', 'n', 'disabled']

declare module 'zoud.ucode' {
  interface ZoudIssues {
    STRING_BOOLEAN_INVALID: {
      truthy: string[]
      falsy: string[]
    }
  }
}

/* @__NO_SIDE_EFFECTS__ */
export function stringbool(
  opts?:
    | {
        truthy?: string[] | null | undefined
        falsy?: string[] | null | undefined
        case?: 'sensitive' | 'insensitive' | null | undefined
      }
    | null
    | undefined,
): ZoudPipe<ZoudString, ZoudTransform<boolean, string>> {
  const _truthy = opts?.truthy ?? Truthy
  const _falsy = opts?.falsy ?? Falsy
  const caseType = opts?.case ?? 'insensitive'

  const truthy = caseType === 'insensitive' ? map(_truthy, lc) : _truthy
  const falsy = caseType === 'insensitive' ? map(_falsy, lc) : _falsy

  return string().transform((input, ctx) => {
    switch (caseType) {
      case 'sensitive':
        break
      case 'insensitive':
        input = lc(input)
        break
      default:
        assertNever(caseType)
    }

    for (const pattern of truthy) {
      if (input === pattern) return true
    }
    for (const pattern of falsy) {
      if (input === pattern) return false
    }

    ctx.addIssue(
      createIssue('STRING_BOOLEAN_INVALID', {
        input,
        truthy,
        falsy,
      }),
    )

    return NEVER
  })
}
