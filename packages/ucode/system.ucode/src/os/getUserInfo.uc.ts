/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe } from 'loudash.ucode/types'
import { exec } from '../shell.uc.ts'

type UserInfo = { uid: number; gid: number }

let userInfo: Maybe<UserInfo> = null

export function getUserInfo(): Maybe<UserInfo> {
  if (userInfo) return userInfo

  const info = exec('echo {\\"uid\\": $(id -u), \\"gid\\": $(id -g)}', ({ code, stdout }) => {
    return code === 0 ? (json(stdout) as UserInfo) : null
  })

  userInfo = info

  return userInfo
}
