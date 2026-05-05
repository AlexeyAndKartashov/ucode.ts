import type { Maybe, RequiredAtLeastOneProperty } from '@ucode-ts/types'
import { access, open, readfile } from 'fs'
import { includes, isEmpty, isNonEmpty, isNonNullable, mapJoinNonEmpty, parseInt } from 'ucode-lib-loudash'
import { exec } from 'ucode-lib-sys'
import { getInstRoot, withSystemLock } from './sys.uc.ts'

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
  let line = ''
  const fd = open(`${getInstRoot()}/etc/group`, 'r')

  let retVal = true
  while (length((line = fd?.read('line') ?? ''))) {
    if (!iteratee(parseGroupLine(line))) {
      retVal = false
      break
    }
  }

  fd?.close()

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

export function isGroupExists(name: string): boolean {
  return !!findGroup({ name })
}

export function groupAdd(group: Partial<Group> & Pick<Group, 'name'>): Maybe<number> {
  const groupFile = `${getInstRoot()}/etc/group`
  if (!access(groupFile, 'w')) {
    return null
  }

  return withSystemLock('/var/lock/group', () => {
    let gidExisted: Maybe<number> = null
    let gids: number[] = []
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

    const fd = open(groupFile, 'a')
    fd?.write(sprintf('%s\n', serializeGroup(defineGroup({ ...group, gid: nextGid }))))
    fd?.close()

    return nextGid
  })
}

export function groupSave(filter: GroupFilter, data: Maybe<Group>): boolean {
  const root = getInstRoot()
  const groupFile = `${root}/etc/group`

  const content = readfile(groupFile)
  if (isEmpty(content)) return false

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

  if (content == result) {
    return true
  }

  return withSystemLock('/var/lock/passwd', () => {
    const fd = open(groupFile, 'w')
    const isSuccess = !!fd?.write(result)
    fd?.close()

    if (isEmpty(root) && access('/usr/sbin/selinuxenabled', 'x') && exec(['/usr/sbin/selinuxenabled']).code === 0) {
      exec(['restorecon', '/etc/group'])
    }

    return isSuccess
  })
}

export function groupRemove(filter: GroupFilter): boolean {
  return groupSave(filter, null)
}

export function groupAddUser(groupName: string, userName: string): boolean {
  const group = findGroup({ name: groupName })
  if (!group) {
    return false
  }

  if (includes(group.users, userName)) {
    return true
  }

  push(group.users, userName)

  return groupSave(group, group)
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

  return groupSave(group, group)
}
