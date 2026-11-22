/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { LiteralUnion, MaybeArray } from '@aak-core/types'
import { isNonNullable } from '@aak-core/_'
import { type PackageJson, resolveHostPackageJsonSync } from '@aak-utils/pkg'
import { makeRe } from 'minimatch'

export const PATTERN_AUTO = '[:auto:]'
export const PATTERN_DEPENDENCIES = '[:dependencies:]'
export const PATTERN_DEV_DEPENDENCIES = '[:devDependencies:]'
export const PATTERN_PEER_DEPENDENCIES = '[:peerDependencies:]'
export const PATTERN_RELATIVES = '[:relatives:]'

const relativeModulesRe = /^\./
const relativeModulesResolvedRe = /^(?:\/|[a-zA-Z]:[\\/])/ // absolute posix and windows
const RELATIVE_MODULES_RE_SOURCES = [relativeModulesRe.source, relativeModulesResolvedRe.source]

// prettier-ignore
type LiteralPatterns =
  | typeof PATTERN_AUTO
  | LiteralPattern<
      | typeof PATTERN_DEPENDENCIES
      | typeof PATTERN_DEV_DEPENDENCIES
      | typeof PATTERN_PEER_DEPENDENCIES
      | typeof PATTERN_RELATIVES
    >

type LiteralPattern<P extends string> = P | `!${P}`

/**
 * @see Glob patterns https://github.com/isaacs/minimatch
 */
export function internal(
  patterns?: MaybeArray<LiteralUnion<LiteralPatterns>> | null,
  options?: {
    ignoreCase?: boolean
    packageJsonCwd?: string
  },
): RegExp | undefined {
  const { ignoreCase, packageJsonCwd } = options ?? {}
  const internals: string[] = []
  const externals: string[] = []

  let hostPackageJson: PackageJson | null = null
  function getHostPackageJsonData<T extends keyof PackageJson>(prop: T): PackageJson[T] {
    if (!hostPackageJson) {
      hostPackageJson = resolveHostPackageJsonSync({ cwd: packageJsonCwd }) ?? {}
    }
    return hostPackageJson[prop] ?? null
  }

  const pattern = [patterns].flat().filter(isNonNullable)

  if (!pattern.length) {
    pattern.push(PATTERN_AUTO)
  }

  pattern
    .flatMap((p) => (p === PATTERN_AUTO ? internalExpandAutoPattern() : p))
    .forEach((ptrn) => {
      if (!ptrn?.length) return

      const patternValues: string[] = []
      const isNegate = ptrn.startsWith('!')
      const pattern = isNegate ? ptrn.slice(1) : ptrn

      switch (true) {
        case pattern === PATTERN_DEPENDENCIES: {
          const deps = Object.keys(getHostPackageJsonData('dependencies') ?? {}).map((d) => `^${d}$`)
          patternValues.push(...deps)
          break
        }
        case pattern === PATTERN_DEV_DEPENDENCIES: {
          const devDeps = Object.keys(getHostPackageJsonData('devDependencies') ?? {}).map((d) => `^${d}$`)
          patternValues.push(...devDeps)
          break
        }
        case pattern === PATTERN_PEER_DEPENDENCIES: {
          const peerDeps = Object.keys(getHostPackageJsonData('peerDependencies') ?? {}).map((d) => `^${d}$`)
          patternValues.push(...peerDeps)
          break
        }
        case pattern === PATTERN_RELATIVES:
          patternValues.push(...RELATIVE_MODULES_RE_SOURCES)
          break
        default: {
          const regExp = makeRe(pattern, { optimizationLevel: 0 })
          regExp && patternValues.push(regExp.source)
        }
      }

      if (isNegate) {
        externals.push(...patternValues)
      } else {
        internals.push(...patternValues)
      }
    })

  const patternsReSource = [
    internals.length ? `^(?!(?:${internals.join('|')}))` : null,
    externals.length ? `^(?:${externals.join('|')})` : null,
  ]
    .filter(isNonNullable)
    .join('|')

  return patternsReSource.length ? new RegExp(patternsReSource, ignoreCase ? 'i' : undefined) : undefined
}

export function internalExpandAutoPattern(): Exclude<LiteralPatterns, LiteralPattern<typeof PATTERN_AUTO>>[] {
  return ['![:dependencies:]', '![:peerDependencies:]']
}
