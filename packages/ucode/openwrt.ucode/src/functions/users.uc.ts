/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe, RequiredAtLeastOneProperty } from 'loudash.ucode/types'
import { includes, isEmpty, isNonNullable, isNullable, mapJoinNonEmpty, parseInt, startsWith } from 'loudash.ucode'
import { exec } from 'system.ucode'
import { fs } from 'ucode-mod/fs'
import { getInstRoot, withSystemLock } from './misc.uc.ts'

export type User = {
  name: string
  pass: string
  uid: number
  gid: number
  desc: string
  home: string
  shell: string
}

export function parsePasswdLine(line: string): User {
  const [name = '', pass = '', uid = '', gid = '', desc = '', home = '', shell = ''] = split(trim(line), ':')

  return {
    name,
    pass,
    uid: parseInt(uid),
    gid: parseInt(gid),
    desc,
    home,
    shell,
  }
}

export function defineUser(user: Partial<User> & Pick<User, 'name' | 'uid'>): User {
  return {
    pass: 'x',
    gid: user.uid,
    desc: user.name,
    home: `/var/run/${user.name}`,
    shell: '/bin/false',
    ...user,
  }
}

export function serializeUser(user: Partial<User>): string {
  const { name = '', pass = '', uid = '', gid = '', desc = '', home = '', shell = '' } = user
  return join(':', [name, pass, uid, gid, desc, home, shell])
}

export function everyUser(iteratee: (user: User) => boolean): boolean {
  const fd = fs.open(`${getInstRoot()}/etc/passwd`, 'r')
  if (!fd) die(fs.error())

  let res = true

  let line: Maybe<string>
  while (isNonNullable((line = fd.read('line')))) {
    if (!iteratee(parsePasswdLine(line))) {
      res = false
      break
    }
  }

  fd.close()

  return res
}

export type UserFilter = RequiredAtLeastOneProperty<UserFilterMatch>
export type UserFilterMatch = Pick<User, 'name' | 'uid'>

function isUserMatched(filter: UserFilter, user: UserFilterMatch): boolean {
  const { name, uid } = filter
  const isNameEmpty = isEmpty(name)
  const isUidEmpty = isEmpty(uid)

  return (!isNameEmpty || !isUidEmpty) && (isNameEmpty || user.name === name) && (isUidEmpty || user.uid === uid)
}

export function findUser(filter: UserFilter): Maybe<User> {
  let res: Maybe<User> = null

  everyUser((user) => {
    if (isUserMatched(filter, user)) {
      res = user
      return false
    }
    return true
  })

  return res
}

/** `user_exists` */
export function isUserExists(name: string): boolean {
  return !!findUser({ name })
}

/** `user_add` */
export function userAdd(user: Partial<User> & Pick<User, 'name'>): number {
  const root = getInstRoot()
  const passwdFile = `${root}/etc/passwd`
  const shadowFile = `${root}/etc/shadow`

  if (!fs.access(passwdFile, 'w') || !fs.access(shadowFile, 'w')) die(fs.error())

  return withSystemLock('passwd', () => {
    let uidExisted: Maybe<number> = null
    const uids: number[] = []
    let nextUid = 32768

    everyUser((u) => {
      if (u.name === user.name) {
        uidExisted = u.gid
        return false
      } else if (u.gid >= nextUid) {
        push(uids, u.gid)
      }

      return true
    })

    if (isNonNullable(uidExisted)) {
      return uidExisted
    }

    while (includes(uids, nextUid)) {
      nextUid++
    }

    const fdP = fs.open(passwdFile, 'a')

    if (!fdP?.write(sprintf('%s\n', serializeUser(defineUser({ ...user, uid: nextUid }))))) {
      die(fs.error())
    }

    fdP.close()

    const fdS = fs.open(shadowFile, 'a')
    if (!fdS?.write(`${user.name}:x:0:0:99999:7:::\n`)) {
      die(fs.error())
    }

    fdS.close()

    return nextUid
  })
}

export function userSave(filter: UserFilter, data: Maybe<User>): void {
  const root = getInstRoot()
  const passwdFile = `${root}/etc/passwd`

  if (!fs.access(passwdFile, 'w')) die(fs.error())

  return withSystemLock('passwd', () => {
    const content = fs.readfile(passwdFile)
    if (isNullable(content)) die(fs.error())

    const result =
      mapJoinNonEmpty(
        split(content, '\n'),
        (line) => {
          const user = parsePasswdLine(line)

          if (!isUserMatched(filter, user)) return line

          return data ? serializeUser(data) : null
        },
        '\n',
      ) + '\n'

    if (content == result) return

    const fd = fs.open(passwdFile, 'w')

    if (!fd?.write(result)) die(fs.error())

    fd.close()

    if (isEmpty(root) && fs.access('/usr/sbin/selinuxenabled', 'x') && exec(['/usr/sbin/selinuxenabled']).code === 0) {
      exec(['restorecon', '/etc/passwd'])
    }
  })
}

export function userRemove(filter: UserFilter): void {
  const user = findUser(filter)
  if (!user) return

  userSave(filter, null)

  const shadowFile = `${getInstRoot()}/etc/shadow`
  const content = fs.readfile(shadowFile)
  if (isNullable(content)) die(fs.error())

  const result =
    mapJoinNonEmpty(
      split(content, '\n'),
      (line) => {
        return startsWith(line, `${user.name}:`) ? null : line
      },
      '\n',
    ) + '\n'

  const fd = fs.open(shadowFile, 'w')

  if (!fd?.write(result)) die(fs.error())

  fd.close()
}
