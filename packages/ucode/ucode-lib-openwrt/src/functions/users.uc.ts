import type { Maybe, RequiredAtLeastOneProperty } from '@ucode-ts/types'
import { access, open, readfile } from 'fs'
import { includes, isEmpty, isNonNullable, mapJoinNonEmpty, parseInt, startsWith } from 'ucode-lib-loudash'
import { exec } from 'ucode-lib-sys'
import { getInstRoot, withSystemLock } from './sys.uc.ts'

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
  let line = ''
  const fd = open(`${getInstRoot()}/etc/passwd`, 'r')
  if (!fd) return false

  let retVal = true
  while (length((line = fd.read('line') ?? ''))) {
    if (!iteratee(parsePasswdLine(line))) {
      retVal = false
      break
    }
  }

  fd.close()

  return retVal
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

export function isUserExists(name: string): boolean {
  return !!findUser({ name })
}

export function userSave(filter: UserFilter, data: Maybe<User>): boolean {
  const root = getInstRoot()
  const passwdFile = `${root}/etc/passwd`

  const content = readfile(passwdFile)
  if (isEmpty(content)) return false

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

  if (content == result) {
    return true
  }

  return withSystemLock('passwd', () => {
    const fd = open(passwdFile, 'w')
    const isSuccess = !!fd?.write(result)
    fd?.close()

    if (isEmpty(root) && access('/usr/sbin/selinuxenabled', 'x') && exec(['/usr/sbin/selinuxenabled']).code === 0) {
      exec(['restorecon', '/etc/passwd'])
    }

    return isSuccess
  })
}

export function userAdd(user: Partial<User> & Pick<User, 'name'>): Maybe<number> {
  const root = getInstRoot()
  const passwdFile = `${root}/etc/passwd`
  const shadowFile = `${root}/etc/shadow`

  if (!access(passwdFile, 'w')) {
    return null
  }

  return withSystemLock('passwd', () => {
    let uidExisted: Maybe<number> = null
    let uids: number[] = []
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

    const fdP = open(passwdFile, 'a')
    fdP?.write(sprintf('%s\n', serializeUser(defineUser({ ...user, uid: nextUid }))))
    fdP?.close()

    const fdS = open(shadowFile, 'a')
    fdS?.write(`${user.name}:x:0:0:99999:7:::\n`)
    fdS?.close()

    return uidExisted
  })
}

export function userRemove(filter: UserFilter): boolean {
  const user = findUser(filter)
  if (!user) {
    return true
  }

  if (!userSave(filter, null)) {
    return false
  }

  const shadowFile = `${getInstRoot()}/etc/shadow`
  const content = readfile(shadowFile)
  if (isEmpty(content)) {
    return true
  }

  const result =
    mapJoinNonEmpty(
      split(content, '\n'),
      (line) => {
        return startsWith(line, `${user.name}:`) ? null : line
      },
      '\n',
    ) + '\n'

  const fd = open(shadowFile, 'w')
  fd?.write(result)
  fd?.close()

  return true
}
