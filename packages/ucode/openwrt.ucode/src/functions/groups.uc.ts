/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe, RequiredAtLeastOneProperty } from 'loudash.ucode/types'
import { includes, isEmpty, isNonEmpty, isNonNullable, isNullable, mapJoinNonEmpty, parseInt } from 'loudash.ucode'
import { exec } from 'system.ucode'
import { fs } from 'ucode-mod/fs'
import { getInstRoot, withSystemLock } from './misc.uc.ts'

export type Group = {
  name: string
  pass: string
  gid: number
  users: string[]
}

export function parseGroupLine(line: string): Group {
  const [name = '', pass = '', gid = '', users = ''] = split(trim(line), ':')

  return {
    name,
    pass,
    gid: parseInt(gid),
    users: filter(split(users, ','), isNonEmpty),
  }
}

export function defineGroup(group: Partial<Group> & Pick<Group, 'name' | 'gid'>): Group {
  return {
    pass: 'x',
    users: [],
    ...group,
  }
}

export function serializeGroup(group: Partial<Group>): string {
  const { name = '', pass = '', gid = '', users = [] } = group

  return join(':', [name, pass, gid, join(',', users)])
}

export function everyGroup(iteratee: (group: Group) => boolean): boolean {
  const fd = fs.open(`${getInstRoot()}/etc/group`, 'r')
  if (!fd) return die(fs.error())

  let retVal = true

  let line: Maybe<string>
  while (isNonNullable((line = fd.read('line')))) {
    if (!iteratee(parseGroupLine(line))) {
      retVal = false
      break
    }
  }

  fd.close()

  return retVal
}

type GroupFilter = RequiredAtLeastOneProperty<GroupFilterMatch>
type GroupFilterMatch = Pick<Group, 'name' | 'gid'>

function isGroupMatched(filter: GroupFilter, group: GroupFilterMatch): boolean {
  const { name, gid } = filter
  const isNameEmpty = isEmpty(name)
  const isGidEmpty = isEmpty(gid)

  return (!isNameEmpty || !isGidEmpty) && (isNameEmpty || group.name === name) && (isGidEmpty || group.gid === gid)
}

export function findGroup(filter: GroupFilter): Maybe<Group> {
  let res: Maybe<Group> = null

  everyGroup((group) => {
    if (isGroupMatched(filter, group)) {
      res = group
      return false
    }
    return true
  })

  return res
}

/** `group_exists` */
export function isGroupExists(name: string): boolean {
  return !!findGroup({ name })
}

/** `group_add` */
export function groupAdd(group: Partial<Group> & Pick<Group, 'name'>): number {
  const groupFile = `${getInstRoot()}/etc/group`

  if (!fs.access(groupFile, 'w')) die(fs.error())

  return withSystemLock('/var/lock/group', () => {
    let gidExisted: Maybe<number> = null
    const gids: number[] = []
    let nextGid = 32768

    everyGroup((g) => {
      if (g.name === group.name) {
        gidExisted = g.gid
        return false
      } else if (g.gid >= nextGid) {
        push(gids, g.gid)
      }

      return true
    })

    if (isNonNullable(gidExisted)) {
      return gidExisted
    }

    while (includes(gids, nextGid)) {
      nextGid++
    }

    const fd = fs.open(groupFile, 'a')

    if (!fd?.write(sprintf('%s\n', serializeGroup(defineGroup({ ...group, gid: nextGid }))))) {
      die(fs.error())
    }

    fd.close()

    return nextGid
  })
}

export function groupSave(filter: GroupFilter, data: Maybe<Group>): void {
  const root = getInstRoot()
  const groupFile = `${root}/etc/group`

  if (!fs.access(groupFile, 'w')) die(fs.error())

  return withSystemLock('/var/lock/passwd', () => {
    const content = fs.readfile(groupFile)
    if (isNullable(content)) die(fs.error())

    const result =
      mapJoinNonEmpty(
        split(content, '\n'),
        (line) => {
          const group = parseGroupLine(line)

          if (!isGroupMatched(filter, group)) return line

          return data ? serializeGroup(data) : null
        },
        '\n',
      ) + '\n'

    if (content == result) return

    const fd = fs.open(groupFile, 'w')

    if (!fd?.write(result)) die(fs.error())

    fd.close()

    if (isEmpty(root) && fs.access('/usr/sbin/selinuxenabled', 'x') && exec(['/usr/sbin/selinuxenabled']).code === 0) {
      exec(['restorecon', '/etc/group'])
    }
  })
}

export function groupRemove(filter: GroupFilter): void {
  groupSave(filter, null)
}

/** `group_add_user` */
export function groupAddUser(groupName: string, userName: string): boolean {
  const group = findGroup({ name: groupName })
  if (!group) {
    return false
  }

  if (includes(group.users, userName)) {
    return true
  }

  push(group.users, userName)

  groupSave(group, group)

  return true
}

export function groupRemoveUser(groupName: string, userName: string): boolean {
  const group = findGroup({ name: groupName })
  if (!group) {
    return false
  }

  if (!includes(group.users, userName)) {
    return true
  }

  group.users = filter(group.users, (user) => user !== userName)

  groupSave(group, group)

  return true
}
