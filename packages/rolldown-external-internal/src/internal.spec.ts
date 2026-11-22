/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  PATTERN_AUTO,
  PATTERN_DEPENDENCIES,
  PATTERN_DEV_DEPENDENCIES,
  PATTERN_PEER_DEPENDENCIES,
  PATTERN_RELATIVES,
  internal,
  internalExpandAutoPattern,
} from './internal.ts'

describe('internal', () => {
  // it('should match all as external with no pattern', () => {
  //   const isExternalRE = internal()

  //   expect.soft(isExternalRE?.test('a.js')).toBeUndefined()
  //   expect.soft(isExternalRE?.test('./a.js')).toBeUndefined()
  //   expect.soft(isExternalRE?.test('../a.js')).toBeUndefined()
  //   expect.soft(isExternalRE?.test('module')).toBeUndefined()
  //   expect.soft(isExternalRE?.test('@ns/module')).toBeUndefined()
  //   expect.soft(isExternalRE?.test('@ns/module/nested')).toBeUndefined()
  // })

  it('should match by exact pattern', () => {
    const isExternalRE = internal(['module1', 'module2'])

    expect.soft(isExternalRE?.test('a.js')).toBe(true)
    expect.soft(isExternalRE?.test('./a.js')).toBe(true)
    expect.soft(isExternalRE?.test('../a.js')).toBe(true)
    expect.soft(isExternalRE?.test('module1')).toBe(false)
    expect.soft(isExternalRE?.test('module2')).toBe(false)
    expect.soft(isExternalRE?.test('@ns/module1')).toBe(true)
    expect.soft(isExternalRE?.test('@ns/module2')).toBe(true)
    expect.soft(isExternalRE?.test('@ns/module1/nested')).toBe(true)
    expect.soft(isExternalRE?.test('@ns/module2/nested')).toBe(true)
  })

  it('should match internals by glob pattern', () => {
    let isExternalRE = internal('*.js')

    expect.soft(isExternalRE?.test('a.js')).toBe(false)
    expect.soft(isExternalRE?.test('./a.js')).toBe(true)
    expect.soft(isExternalRE?.test('../a.js')).toBe(true)
    expect.soft(isExternalRE?.test('module')).toBe(true)
    expect.soft(isExternalRE?.test('@ns/module')).toBe(true)
    expect.soft(isExternalRE?.test('@ns/module/nested')).toBe(true)

    isExternalRE = internal('./*.js')

    expect.soft(isExternalRE?.test('a.js')).toBe(true)
    expect.soft(isExternalRE?.test('./a.js')).toBe(false)
    expect.soft(isExternalRE?.test('../a.js')).toBe(true)
  })

  it('should match internals by glob patterns', () => {
    const isExternalRE = internal(['*.js', '@ns/*', '@ns2/**', ''])

    expect.soft(isExternalRE?.test('a.js')).toBe(false)
    expect.soft(isExternalRE?.test('./a.js')).toBe(true)
    expect.soft(isExternalRE?.test('../a.js')).toBe(true)
    expect.soft(isExternalRE?.test('module')).toBe(true)
    expect.soft(isExternalRE?.test('@ns/module')).toBe(false)
    expect.soft(isExternalRE?.test('@ns/module/nested')).toBe(true)
    expect.soft(isExternalRE?.test('@ns2/module')).toBe(false)
    expect.soft(isExternalRE?.test('@ns2/module/nested')).toBe(false)
  })

  it('should match internals by glob pattern with negate', () => {
    const isExternalRE = internal(['*.js', '!*.min.js'])

    expect.soft(isExternalRE?.test('a.js')).toBe(false)
    expect.soft(isExternalRE?.test('a.min.js')).toBe(true)
    expect.soft(isExternalRE?.test('./a.js')).toBe(true)
    expect.soft(isExternalRE?.test('./a.min.js')).toBe(true)
    expect.soft(isExternalRE?.test('../a.js')).toBe(true)
    expect.soft(isExternalRE?.test('../a.min.js')).toBe(true)
  })

  it('should match internals by glob patterns with negates', () => {
    const isExternalRE = internal(['*.js', '!*.min.js', '@ns/*', '!@ns/module2'])

    expect.soft(isExternalRE?.test('a.js')).toBe(false)
    expect.soft(isExternalRE?.test('a.min.js')).toBe(true)
    expect.soft(isExternalRE?.test('./a.js')).toBe(true)
    expect.soft(isExternalRE?.test('./a.min.js')).toBe(true)
    expect.soft(isExternalRE?.test('../a.js')).toBe(true)
    expect.soft(isExternalRE?.test('../a.min.js')).toBe(true)

    expect.soft(isExternalRE?.test('@ns/module1')).toBe(false)
    expect.soft(isExternalRE?.test('@ns/module2')).toBe(true)
  })

  it(`should match internals by '${PATTERN_RELATIVES}'`, () => {
    const isExternalRE = internal(['[:relatives:]'])

    expect.soft(isExternalRE?.test('a.js')).toBe(true)
    expect.soft(isExternalRE?.test('a.min.js')).toBe(true)
    expect.soft(isExternalRE?.test('module')).toBe(true)
    expect.soft(isExternalRE?.test('@ns/module')).toBe(true)
    expect.soft(isExternalRE?.test('./a.js')).toBe(false)
    expect.soft(isExternalRE?.test('./a.min.js')).toBe(false)
    expect.soft(isExternalRE?.test('../a.js')).toBe(false)
    expect.soft(isExternalRE?.test('../a.min.js')).toBe(false)
    expect.soft(isExternalRE?.test('/a.min.js')).toBe(false)
    expect.soft(isExternalRE?.test('D:/a.min.js')).toBe(false)
  })

  it(`should match internals by '!${PATTERN_RELATIVES}'`, () => {
    const isExternalRE = internal(['![:relatives:]'])

    expect.soft(isExternalRE?.test('a.js')).toBe(false)
    expect.soft(isExternalRE?.test('a.min.js')).toBe(false)
    expect.soft(isExternalRE?.test('module')).toBe(false)
    expect.soft(isExternalRE?.test('@ns/module')).toBe(false)
    expect.soft(isExternalRE?.test('./a.js')).toBe(true)
    expect.soft(isExternalRE?.test('./a.min.js')).toBe(true)
    expect.soft(isExternalRE?.test('../a.js')).toBe(true)
    expect.soft(isExternalRE?.test('../a.min.js')).toBe(true)
    expect.soft(isExternalRE?.test('/a.js')).toBe(true)
    expect.soft(isExternalRE?.test('/a.min.js')).toBe(true)
    expect.soft(isExternalRE?.test('D:/a.min.js')).toBe(true)
  })

  it(`should match internals by '${PATTERN_RELATIVES}' with other negative patterns`, () => {
    const isExternalRE = internal(['[:relatives:]', '!./*.min.js'])

    expect.soft(isExternalRE?.test('a.js')).toBe(true)
    expect.soft(isExternalRE?.test('a.min.js')).toBe(true)
    expect.soft(isExternalRE?.test('module')).toBe(true)
    expect.soft(isExternalRE?.test('@ns/module')).toBe(true)
    expect.soft(isExternalRE?.test('./a.js')).toBe(false)
    expect.soft(isExternalRE?.test('./a.min.js')).toBe(true)
    expect.soft(isExternalRE?.test('../a.js')).toBe(false)
    expect.soft(isExternalRE?.test('../a.min.js')).toBe(false)
    expect.soft(isExternalRE?.test('/a.js')).toBe(false)
    expect.soft(isExternalRE?.test('/a.min.js')).toBe(false)
    expect.soft(isExternalRE?.test('D:/a.min.js')).toBe(false)
  })

  describe(`dependencies from host's package.json`, () => {
    const packageJsonCwd = join(import.meta.dirname, '__fixtures__')

    it(`should match by '${PATTERN_DEPENDENCIES}'`, () => {
      const isExternalRE = internal(['[:dependencies:]'], { packageJsonCwd })

      expect.soft(isExternalRE?.test('dep-a')).toBe(false)
      expect.soft(isExternalRE?.test('dep-b')).toBe(false)
      expect.soft(isExternalRE?.test('dep-c')).toBe(true)
      expect.soft(isExternalRE?.test('devDep-a')).toBe(true)
      expect.soft(isExternalRE?.test('devDep-b')).toBe(true)
      expect.soft(isExternalRE?.test('devDep-c')).toBe(true)
      expect.soft(isExternalRE?.test('peerDep-a')).toBe(true)
      expect.soft(isExternalRE?.test('peerDep-b')).toBe(true)
      expect.soft(isExternalRE?.test('peerDep-c')).toBe(true)
    })

    it(`should match by '!${PATTERN_DEPENDENCIES}'`, () => {
      const isExternalRE = internal(['![:dependencies:]'], { packageJsonCwd })

      expect.soft(isExternalRE?.test('dep-a')).toBe(true)
      expect.soft(isExternalRE?.test('dep-b')).toBe(true)
      expect.soft(isExternalRE?.test('dep-c')).toBe(false)
      expect.soft(isExternalRE?.test('devDep-a')).toBe(false)
      expect.soft(isExternalRE?.test('devDep-b')).toBe(false)
      expect.soft(isExternalRE?.test('devDep-c')).toBe(false)
      expect.soft(isExternalRE?.test('peerDep-a')).toBe(false)
      expect.soft(isExternalRE?.test('peerDep-b')).toBe(false)
      expect.soft(isExternalRE?.test('peerDep-c')).toBe(false)
    })

    it(`should match by '${PATTERN_DEV_DEPENDENCIES}'`, () => {
      const isExternalRE = internal(['[:devDependencies:]'], {
        packageJsonCwd,
      })

      expect.soft(isExternalRE?.test('dep-a')).toBe(true)
      expect.soft(isExternalRE?.test('dep-b')).toBe(true)
      expect.soft(isExternalRE?.test('dep-c')).toBe(true)
      expect.soft(isExternalRE?.test('devDep-a')).toBe(false)
      expect.soft(isExternalRE?.test('devDep-b')).toBe(false)
      expect.soft(isExternalRE?.test('devDep-c')).toBe(true)
      expect.soft(isExternalRE?.test('peerDep-a')).toBe(true)
      expect.soft(isExternalRE?.test('peerDep-b')).toBe(true)
      expect.soft(isExternalRE?.test('peerDep-c')).toBe(true)
    })

    it(`should match by '!${PATTERN_DEV_DEPENDENCIES}'`, () => {
      const isExternalRE = internal(['![:devDependencies:]'], {
        packageJsonCwd,
      })

      expect.soft(isExternalRE?.test('dep-a')).toBe(false)
      expect.soft(isExternalRE?.test('dep-b')).toBe(false)
      expect.soft(isExternalRE?.test('dep-c')).toBe(false)
      expect.soft(isExternalRE?.test('devDep-a')).toBe(true)
      expect.soft(isExternalRE?.test('devDep-b')).toBe(true)
      expect.soft(isExternalRE?.test('devDep-c')).toBe(false)
      expect.soft(isExternalRE?.test('peerDep-a')).toBe(false)
      expect.soft(isExternalRE?.test('peerDep-b')).toBe(false)
      expect.soft(isExternalRE?.test('peerDep-c')).toBe(false)
    })

    it(`should match by '${PATTERN_PEER_DEPENDENCIES}'`, () => {
      const isExternalRE = internal(['[:peerDependencies:]'], {
        packageJsonCwd,
      })

      expect.soft(isExternalRE?.test('dep-a')).toBe(true)
      expect.soft(isExternalRE?.test('dep-b')).toBe(true)
      expect.soft(isExternalRE?.test('dep-c')).toBe(true)
      expect.soft(isExternalRE?.test('devDep-a')).toBe(true)
      expect.soft(isExternalRE?.test('devDep-b')).toBe(true)
      expect.soft(isExternalRE?.test('devDep-c')).toBe(true)
      expect.soft(isExternalRE?.test('peerDep-a')).toBe(false)
      expect.soft(isExternalRE?.test('peerDep-b')).toBe(false)
      expect.soft(isExternalRE?.test('peerDep-c')).toBe(true)
    })

    it(`should match by '!${PATTERN_PEER_DEPENDENCIES}'`, () => {
      const isExternalRE = internal(['![:peerDependencies:]'], {
        packageJsonCwd,
      })

      expect.soft(isExternalRE?.test('dep-a')).toBe(false)
      expect.soft(isExternalRE?.test('dep-b')).toBe(false)
      expect.soft(isExternalRE?.test('dep-c')).toBe(false)
      expect.soft(isExternalRE?.test('devDep-a')).toBe(false)
      expect.soft(isExternalRE?.test('devDep-b')).toBe(false)
      expect.soft(isExternalRE?.test('devDep-c')).toBe(false)
      expect.soft(isExternalRE?.test('peerDep-a')).toBe(true)
      expect.soft(isExternalRE?.test('peerDep-b')).toBe(true)
      expect.soft(isExternalRE?.test('peerDep-c')).toBe(false)
    })
  })

  it(`should match by ${PATTERN_AUTO}`, () => {
    const packageJsonCwd = join(import.meta.dirname, '__fixtures__')

    const isExternalByNoPatternRE = internal(null, { packageJsonCwd })
    const isExternalByAutoPatternRE = internal('[:auto:]', { packageJsonCwd })
    const isExternalByAutoExpandedRE = internal(internalExpandAutoPattern(), {
      packageJsonCwd,
    })

    ;[
      'a.js',
      './a.js',
      '../a.js',
      '/a.js',
      'D:/a.min.js',
      'module',
      '@ns/module',
      'dep-a',
      'dep-b',
      'dep-c',
      'devDep-a',
      'devDep-b',
      'devDep-c',
      'peerDep-a',
      'peerDep-b',
      'peerDep-c',
    ].forEach((mod) => {
      expect.soft(isExternalByNoPatternRE?.test(mod)).toBe(isExternalByAutoPatternRE?.test(mod))
      expect.soft(isExternalByAutoPatternRE?.test(mod)).toBe(isExternalByAutoExpandedRE?.test(mod))
    })
  })
})
