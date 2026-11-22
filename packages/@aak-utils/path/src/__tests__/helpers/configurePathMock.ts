/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { keys, omit } from 'remeda'
import { vi } from 'vitest'
import { cwdMock } from './cwdMock.ts'

interface IMockState {
  platform: 'win32' | 'posix'
}

const WIN32_CWD = 'C:\\Users\\admin\\projects'
const POSIX_CWD = '/home/users/admin/projects'

const mockState = vi.hoisted(() => ({ platform: 'posix' }) as IMockState)

let isLocked = false

export function configurePathMock(opts: IMockState & { cwd?: string }): void {
  if (isLocked) {
    throw new Error('Can only be called once per file.')
  }
  isLocked = true

  const { platform, cwd } = opts

  Object.assign(mockState, { platform })

  cwdMock(
    cwd ? cwd
    : platform === 'win32' ? WIN32_CWD
    : POSIX_CWD,
  )

  vi.mock('node:path', async (importOriginal) => {
    const actual = await importOriginal<typeof import('node:path')>()
    const isWin = () => mockState.platform === 'win32'
    const getters = ['sep', 'delimiter'] satisfies (keyof typeof actual.win32)[]
    const methods = keys(omit(actual.win32, getters)).filter((key) => typeof actual.win32[key] === 'function')

    const pathMocks = {
      ...actual,
      ...Object.fromEntries(
        methods.map((method) => {
          return [
            method,
            (...args: unknown[]) => {
              const implementation = isWin() ? actual.win32 : actual.posix
              const fn = implementation[method]
              if (typeof fn !== 'function') throw new TypeError(`Expected ${method} to be a path method.`)
              return Reflect.apply(fn, implementation, args)
            },
          ]
        }),
      ),
    }
    getters.forEach((key) =>
      Object.defineProperty(pathMocks, key, {
        get: () => (isWin() ? actual.win32[key] : actual.posix[key]),
      }),
    )

    return Object.assign(pathMocks, { default: pathMocks })
  })
}
