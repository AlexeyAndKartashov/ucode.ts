/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { TUnknownObject } from 'loudash.ucode/types'
import { allocArray, assertIs, every, includes, isArray, isPlainObject, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type MaybeGetter, getterGet } from '../utils/getter.uc.ts'
import {
  type Ctx,
  type InferIn,
  type InferOut,
  type IsAllOmittableIn,
  type IsAllOptIn,
  type IsAllOptOut,
  type Issue,
  type ZoudCore,
  ZoudCoreProto,
  createIssue,
} from './core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './type.uc.ts'
import { _check, _optin, _optinExact, _optout, _out, _parse } from './utils/symbols.uc.ts'

export const intersectionName = 'intersection'
export const _options: unique symbol = Symbol('options')

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [intersectionName]: ZoudIntersection
  }
}

export interface ZoudIntersection<L extends ZoudCore = ZoudCore, R extends ZoudCore = ZoudCore> extends ZoudCore<
  InferOut<L> & InferOut<R>,
  InferIn<L> & InferIn<R>
> {
  readonly name: typeof intersectionName
  [_options]: [L, R]

  [_optin]: MaybeGetter<IsAllOptIn<L | R>>
  [_optout]: MaybeGetter<IsAllOptOut<L | R>>
  [_optinExact]: MaybeGetter<IsAllOptIn<L | R> extends true ? false : IsAllOmittableIn<L | R>>
}

type RejectedKeysInfo = {
  keys: PropertyKey[]
  keyIssues: Record<PropertyKey, Issue>
  hasAggregatedIssue: boolean
}

function isTopLevelKeyRejection(iss: Issue): boolean {
  const pathLen = iss.path ? length(iss.path) : 0

  if (pathLen === 0 && (iss.code === 'OBJECT_INVALID_UNRECOGNIZED_KEYS' || iss.code === 'RECORD_INVALID_UNRECOGNIZED_KEYS')) {
    return true
  }

  if (pathLen === 1 && iss.code === 'RECORD_INVALID_KEY') {
    return true
  }

  return false
}

function collectRejectedKeys(issues: Issue[], ctx: Ctx): RejectedKeysInfo {
  const info: RejectedKeysInfo = {
    keys: [],
    keyIssues: {},
    hasAggregatedIssue: false,
  }

  for (const iss of issues) {
    const pathLen = iss.path ? length(iss.path) : 0

    if (pathLen === 0 && (iss.code === 'OBJECT_INVALID_UNRECOGNIZED_KEYS' || iss.code === 'RECORD_INVALID_UNRECOGNIZED_KEYS')) {
      info.hasAggregatedIssue = true
      for (const k of iss.keys) {
        if (!includes(info.keys, k)) {
          push(info.keys, k)
        }
      }
      continue
    }

    if (pathLen === 1 && iss.code === 'RECORD_INVALID_KEY') {
      const k = iss.path![0]!
      if (!includes(info.keys, k)) {
        push(info.keys, k)
      }
      info.keyIssues[k] = iss
      continue
    }

    ctx.addIssue(iss)
  }

  return info
}

function mergeValues(a: unknown, b: unknown): { valid: true; data: unknown } | { valid: false; path: PropertyKey[] } {
  if (a === b) {
    return { valid: true, data: a }
  }

  if (isPlainObject(a) && isPlainObject(b)) {
    const newObj: TUnknownObject = { ...a, ...b }

    for (const key of keys(a)) {
      if (exists(b, key)) {
        const res = mergeValues(a[key], b[key])
        if (!res.valid) {
          return { valid: false, path: [key, ...res.path] }
        }
        newObj[key] = res.data
      }
    }

    return { valid: true, data: newObj }
  }

  if (isArray(a) && isArray(b)) {
    const len = length(a)
    if (len !== length(b)) {
      return { valid: false, path: [] }
    }

    const newArr = allocArray(len)
    for (let i = 0; i < len; i++) {
      const res = mergeValues(a[i], b[i])
      if (!res.valid) {
        return { valid: false, path: [i, ...res.path] }
      }
      newArr[i] = res.data
    }

    return { valid: true, data: newArr }
  }

  return { valid: false, path: [] }
}

let prototype: ReturnType<typeof getIntersectionProto>

function getIntersectionProto() {
  return partialPrototypeOf<ZoudIntersection>()(
    ZoudCoreProto as Omit<typeof ZoudCoreProto, typeof _optin | typeof _optout | typeof _optinExact>,
  )({
    [_optin]() {
      assertIs<ZoudIntersection>(this)

      this[_optin] = every(this[_options], (opt) => getterGet(opt[_optin], opt)) as false
      return this[_optin]
    },

    [_optout]() {
      assertIs<ZoudIntersection>(this)

      this[_optout] = every(this[_options], (opt) => getterGet(opt[_optout], opt)) as false
      return this[_optout]
    },

    [_optinExact]() {
      assertIs<ZoudIntersection>(this)

      if (getterGet(this[_optin], this)) {
        return false
      }

      this[_optinExact] = every(this[_options], (opt) => getterGet(opt[_optin], opt) || getterGet(opt[_optinExact], opt)) as false
      return this[_optinExact] as false
    },

    [_check](ctx, failFast, depth) {
      assertIs<ZoudIntersection>(this)

      const { value } = ctx
      const [left, rightSchema] = this[_options]

      const leftRes = left[_parse](value, failFast, depth + 1)

      if (!leftRes.success && failFast) {
        if (!every(leftRes.issues, isTopLevelKeyRejection)) {
          ctx.addIssue(...leftRes.issues)
          return
        }
      }

      const rightRes = rightSchema[_parse](value, failFast, depth + 1)

      const leftRejected = collectRejectedKeys(leftRes.issues, ctx)
      const rightRejected = collectRejectedKeys(rightRes.issues, ctx)

      if (length(leftRejected.keys) && length(rightRejected.keys)) {
        const bothKeys = filter(leftRejected.keys, (k) => includes(rightRejected.keys, k))

        if (length(bothKeys)) {
          if (leftRejected.hasAggregatedIssue || rightRejected.hasAggregatedIssue) {
            const aggregatedKeys = filter(bothKeys, (k) => !exists(leftRejected.keyIssues, k) && !exists(rightRejected.keyIssues, k))
            if (length(aggregatedKeys)) {
              ctx.addIssue(createIssue('OBJECT_INVALID_UNRECOGNIZED_KEYS', { input: value, keys: aggregatedKeys }))
            }
          }

          for (const k of bothKeys) {
            const origIssue = leftRejected.keyIssues[k] ?? rightRejected.keyIssues[k]
            if (origIssue) {
              ctx.addIssue(origIssue)
            }
          }
        }
      }

      if (!ctx.success) return

      const merged = mergeValues(leftRes.value, rightRes.value)
      if (!merged.valid) {
        die(`Unmergable intersection at path: ${join('.', merged.path)}`)
      }

      ctx.value = merged.data
    },
  })
}

export function intersection<const L extends ZoudCore, const R extends ZoudCore>(left: L, right: R): ZoudIntersection<L, R>
/* @__NO_SIDE_EFFECTS__ */
export function intersection(left: ZoudCore, right: ZoudCore): ZoudIntersection {
  assert(isZoudType(left), invalidZoudTypeMsg(intersectionName, 'left'))
  assert(isZoudType(right), invalidZoudTypeMsg(intersectionName, 'right'))

  prototype ??= getIntersectionProto()

  return setPrototypeOf<ZoudIntersection>()(prototype)({
    name: intersectionName,
    [_options]: [left, right],
  })
}
