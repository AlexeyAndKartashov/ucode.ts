import type { Maybe } from '@ucode-ts/types'
import { lsdir, readfile, stat } from 'fs'
import { isNonNullable, isRegExp, isString, parseInt } from 'ucode-lib-loudash'

export function findMtdIndex<T extends Maybe<undefined | string>>(name: T): T extends null | undefined ? null : Maybe<number>
export function findMtdIndex(name: Maybe<undefined | string>): Maybe<number> {
  if (!isString(name)) return null

  const mtd = readfile('/proc/mtd')
  if (!mtd) return null

  for (const line of split(mtd, '\n')) {
    const idx = match(line, regexp(`^mtd(\\d+):.*"${name}"`))?.[1]

    if (isString(idx)) {
      return parseInt(idx)
    }
  }

  return null
}

export function findMtdPart<T extends Maybe<undefined | string>>(name: T): T extends null | undefined ? null : Maybe<string>
export function findMtdPart(name: Maybe<undefined | string>): Maybe<string> {
  if (!isString(name)) return null

  const index = findMtdIndex(name)
  if (!isNonNullable(index)) return null

  const isDir = stat('/dev/mtdblock')?.type === 'directory'

  return isDir ? `/dev/mtdblock/${index}` : `/dev/mtdblock${index}`
}

export function findMmcPart<T extends Maybe<undefined | string>>(
  name: T,
  rootDevPattern?: string | RegExp,
): T extends null | undefined ? null : Maybe<string>
export function findMmcPart(name: Maybe<undefined | string>, rootDevPattern: string | RegExp = 'mmcblk.*'): Maybe<string> {
  if (isNonNullable(findMtdIndex(name))) return null

  const pattern = isRegExp(rootDevPattern) ? rootDevPattern : regexp(rootDevPattern)
  for (const rootDev of lsdir('/sys/block') ?? []) {
    if (!match(rootDev, pattern)) {
      continue
    }

    for (const devName of lsdir(`/sys/block/${rootDev}`) ?? []) {
      if (!match(devName, regexp('mmcblk.*p.*'))) {
        continue
      }

      const uevent = readfile(`/sys/block/${rootDev}/${devName}/uevent`)
      const m = match(uevent ?? '', regexp(`PARTNAME=(.*)$`))

      if (m?.[1] === name) {
        return `/dev/${devName}`
      }
    }
  }

  return null
}
