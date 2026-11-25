/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe } from 'loudash.ucode/types'
import { isNonNullable, isNullable, isRegExp, isString, parseInt } from 'loudash.ucode'
import { fs } from 'ucode-mod/fs'

/** `find_mtd_index` */
export function findMtdIndex<T extends Maybe<undefined | string>>(name: T): T extends null | undefined ? null : Maybe<number>
export function findMtdIndex(name: Maybe<undefined | string>): Maybe<number> {
  if (!isString(name)) return null

  const mtd = fs.readfile('/proc/mtd')
  if (!mtd) return die(fs.error())

  for (const line of split(mtd, '\n')) {
    const idx = match(line, regexp(`^mtd(\\d+):.*"${name}"`))?.[1]

    if (isString(idx)) {
      return parseInt(idx)
    }
  }

  return null
}

/** `find_mtd_part` */
export function findMtdPart<T extends Maybe<undefined | string>>(name: T): T extends null | undefined ? null : Maybe<string>
export function findMtdPart(name: Maybe<undefined | string>): Maybe<string> {
  if (!isString(name)) return null

  const index = findMtdIndex(name)
  if (!isNonNullable(index)) return null

  const prefix = '/dev/mtdblock'
  const isDir = fs.stat(prefix)?.type === 'directory'

  return isDir ? `${prefix}/${index}` : `${prefix}${index}`
}

/** `find_mmc_part` */
export function findMmcPart<T extends Maybe<undefined | string>>(
  name: T,
  rootDevPattern?: string | RegExp,
): T extends null | undefined ? null : Maybe<string>
export function findMmcPart(name: Maybe<undefined | string>, rootDevPattern: string | RegExp = 'mmcblk.*'): Maybe<string> {
  if (isNonNullable(findMtdIndex(name))) return null

  const pattern = isRegExp(rootDevPattern) ? rootDevPattern : regexp(rootDevPattern)
  for (const rootDev of fs.lsdir('/sys/block') ?? []) {
    if (!match(rootDev, pattern)) {
      continue
    }

    for (const devName of fs.lsdir(`/sys/block/${rootDev}`) ?? []) {
      if (!match(devName, regexp('mmcblk.*p.*'))) continue

      const uevent = fs.readfile(`/sys/block/${rootDev}/${devName}/uevent`)
      if (isNullable(uevent)) die(fs.error())

      const m = match(uevent, regexp(`PARTNAME=(.*)$`))

      if (m?.[1] === name) {
        return `/dev/${devName}`
      }
    }
  }

  return null
}
