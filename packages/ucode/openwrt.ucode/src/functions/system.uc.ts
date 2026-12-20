/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Brand, Maybe } from 'loudash.ucode/types'
import { sha256_file } from 'digest'
import { allocArray, find, includes, isNonEmpty, isNonNullable, isNullable, isString, mapJoin } from 'loudash.ucode'
import { console, exec, isExecutable } from 'system.ucode'
import { fs } from 'ucode-mod/fs'
import { getBoard } from './board.uc.ts'
import { findMmcPart, findMtdIndex, findMtdPart } from './storage.uc.ts'

export type MacAddr = Brand<string, 'MacAddr'>

/** `get_mac_binary` */
export function getMacBinary(path: Maybe<undefined | string>, offset = 0): Maybe<MacAddr> {
  if (!path || offset < 0) return null

  let buf: Maybe<string> = null

  const file = fs.open(path, 'r')
  if (!file) {
    console.warn(`get_mac_binary: file ${path} not found!`)
    return null
  }

  if (file.seek(offset)) {
    buf = file.read(6)
    file.close()
  }

  if (!buf || length(buf) < 6) return null

  return mapJoin(allocArray(6), (_, idx) => sprintf('%02x', ord(buf, idx)), ':') as MacAddr
}

/**
 * `get_mac_label_dt`
 *
 * Extract MAC-address from Device Tree
 */
export function getMacLabelDt(): Maybe<MacAddr> {
  const basepath = '/proc/device-tree'

  const macdevice = trim(fs.readfile(`${basepath}/aliases/label-mac-device`))
  if (!macdevice) return null

  return getMacBinary(`${basepath}/${macdevice}/mac-address`) ?? getMacBinary(`${basepath}/${macdevice}/local-mac-address`) ?? null
}

/**
 * `get_mac_label_json`
 *
 * Read MAC-address from board.json
 */
export function getMacLabelJson(): Maybe<MacAddr> {
  const macaddr = getBoard()?.system?.label_macaddr
  return (macaddr as MacAddr) ?? null
}

/**
 * `get_mac_label`
 *
 * Get MAC-address
 */
export function getMacLabel(): Maybe<MacAddr> {
  return getMacLabelDt() ?? getMacLabelJson() ?? null
}

const macStripCharsRe = /["[:space:].:-]/g
const macInvalidCharsRe = /[^a-fA-F0-9]/

/**
 * `macaddr_canonicalize`
 *
 * `aabbccddeeff`, `aa.bb.cc.dd.ee.ff`, `aa-bb-cc-dd-ee-ff` => `00:11:22:aa:bb:cc`
 */
export function macAddrCanonicalize(mac: Maybe<undefined | string>): Maybe<MacAddr> {
  if (!mac) return null

  const str = replace(mac, macStripCharsRe, '')

  if (length(str) !== 12 || match(str, macInvalidCharsRe)) return null

  return mapJoin(allocArray(6), (_, idx) => lc(substr(str, idx * 2, 2)), ':') as MacAddr
}

/**
 * `dt_is_enabled`
 *
 * Check device status in Device Tree
 */
export function dtIsEnabled<T extends Maybe<undefined | string>>(path: T): T extends null | undefined ? false : boolean
export function dtIsEnabled(path: Maybe<undefined | string>): boolean {
  if (!path) return false

  return includes(trim(fs.readfile(`/proc/device-tree/${path}/status`)), 'okay')
}

/**
 * `find_mtd_chardev`
 *
 * Find path to char device by MTD part name
 */
export function findMtdCharDev(name: Maybe<undefined | string>): Maybe<string> {
  if (!name) return null

  const index = findMtdIndex(name)
  if (index === null) return null

  const prefix = '/dev/mtd'
  const isDir = fs.stat('/dev/mtd')?.type === 'directory'

  return isDir ? `${prefix}/${index}` : `${prefix}${index}`
}

const lineWhiteSpacesRe = /[[:space:]]/g

/**
 * `get_mac_ascii`
 *
 * Extract MAC from MTD char device
 */
export function getMacAscii(part: Maybe<undefined | string>, key: string): Maybe<MacAddr> {
  if (!part || !key) return null

  const fd = fs.open(part, 'r')
  if (!fd) die(fs.error())

  let macDirty = null
  let line: Maybe<string>

  while (isNullable(macDirty) && isNonNullable((line = fd.read('line')))) {
    // prettier-ignore
    macDirty = match(
      replace(line, lineWhiteSpacesRe, ''),
      regexp(`^${key}=([a-fA-F0-9\\.: -]+)`)
    )?.[1] ?? null
  }

  fd.close()

  return isString(macDirty) ? macAddrCanonicalize(macDirty) : null
}

/** `mtd_get_mac_ascii` */
export function mtdGetMacAscii(mtdName: Maybe<undefined | string>, key: string): Maybe<MacAddr> {
  if (!mtdName || !key) return null

  const part = findMtdPart(mtdName)

  if (!part) {
    console.warn(`mtdGetMacAscii: partition ${mtdName} not found!`)
    return null
  }

  return getMacAscii(mtdName, key)
}

/**
 * Read uint32 number from binary file by offset.
 * Is replace of dd + hexdump
 */
function readUint32(path: string, offset: number): Maybe<UInt32> {
  const file = fs.open(path, 'r')
  if (!file) die(fs.error())

  if (!file.seek(offset)) die(fs.error())

  const buf = file.read(4)
  file.close()

  if (!buf || length(buf) < 4) return null

  // Little Endian
  return (ord(buf, 0)! | (ord(buf, 1)! << 8) | (ord(buf, 2)! << 16) | (ord(buf, 3)! << 24)) as UInt32
}

/** `mtd_get_mac_encrypted_arcadyan` */
export function mtdGetMacEncryptedArcadyan(mtdName: Maybe<undefined | string>): Maybe<MacAddr> {
  if (!mtdName) return null

  const part = findMtdPart(mtdName)
  if (!part) {
    console.warn(`mtdGetMacEncryptedArcadyan: partition ${mtdName} not found!`)
    return null
  }

  const size = readUint32(part, 9)
  if (!size) return null

  const iv = '00000000000000000000000000000000'
  const key = '2A4B303D7644395C3B2B7053553C5200'

  let decryptCmd: string
  if (isExecutable('uencrypt')) {
    decryptCmd = `uencrypt -d -n -k ${key} -i ${iv}`
  } else if (isExecutable('openssl')) {
    decryptCmd = `openssl aes-128-cbc -d -nopad -K ${key} -iv ${iv}`
  } else {
    console.warn('mtdGetMacEncryptedArcadyan: Neither uencrypt nor openssl found!')
    return null
  }

  // prettier-ignore
  const output = exec(
    `dd if=${part} bs=1 count=${size} skip=256 2>/dev/null | ${decryptCmd} 2>/dev/null`,
    ({ stdout }) => trim(stdout.read('all')),
  )

  // prettier-ignore
  const macDirty = find(
    split(output ?? '', '\n'),
    line => includes(line, 'mac')
  )

  return macDirty ? macAddrCanonicalize(substr(macDirty, 4)) : null
}

/**
 * `mtd_get_mac_encrypted_deco`
 *
 * TP-Link Deco
 */
export function mtdGetMacEncryptedDeco(mtdName: Maybe<undefined | string>): Maybe<MacAddr> {
  if (!mtdName) return null

  if (!fs.stat(mtdName)) {
    console.warn(`mtdGetMacEncryptedDeco: file ${mtdName} not found!`)
    return null
  }

  const tplinkKey = '3336303032384339'

  // prettier-ignore
  const key = exec(
    `dd if=${mtdName} bs=1 skip=16 count=8 2>/dev/null | uencrypt -n -d -k ${tplinkKey} -c des-ecb | hexdump -v -n 8 -e '1/1 "%02x"'`,
    ({ stdout }) => trim(stdout.read('all'))
  )
  if (!key) return null

  // prettier-ignore
  const macAddr = exec(
    `dd if=${mtdName} bs=1 skip=32 count=8 2>/dev/null | uencrypt -n -d -k ${key} -c des-ecb | hexdump -v -n 6 -e '5/1 "%02x:" 1/1 "%02x"'`,
    ({ stdout }) => trim(stdout.read('all'))
  )

  return macAddr ? (macAddr as MacAddr) : null
}

/** `mtd_get_mac_uci_config_ubi` */
export function mtdGetMacUciConfigUbi(): never {
  die('mtdGetMacUciConfigUbi: not implemented')
}
/** `mtd_get_mac_binary_ubi` */
export function mtdGetMacBinaryUbi(): never {
  die('mtdGetMacBinaryUbi: not implemented')
}

/**
 * `mtd_get_part_size`
 *
 * Size of MTD part in bytes
 */
export function mtdGetPartSize(partName: Maybe<undefined | string>): Maybe<number> {
  if (!partName) return null

  const file = fs.open('/proc/mtd', 'r')
  if (!file) die(fs.error())

  let result: Maybe<number> = null

  let line: string | null
  while (isNullable(result) && isNonNullable((line = file.read('line')))) {
    const [_dev, size, _erasesize, name] = filter(split(' ', line), isNonEmpty)
    if (partName === trim(name, '"') && isNonNullable(size)) {
      result = hex(size)
    }
  }

  file.close()

  return result
}

/**
 * `mtd_get_mac_text`
 *
 * Read MAC as string from MTD part by offset
 */
export function mtdGetMacText(mtdName: Maybe<undefined | string>, offset = 0, len = 17): Maybe<MacAddr> {
  if (!mtdName || offset < 0 || len < 0) return null

  const part = findMtdPart(mtdName)
  if (!part) {
    console.warn(`mtdGetMacText: partition ${mtdName} not found!`)
    return null
  }

  const size = mtdGetPartSize(mtdName)
  if (!size || offset + len > size) return null

  const file = fs.open(part, 'r')
  if (!file) return null

  file.seek(offset)
  const macDirty = file.read(len)
  file.close()

  return macAddrCanonicalize(macDirty)
}

/** `mtd_get_mac_binary` */
export function mtdGetMacBinary(mtdName: Maybe<undefined | string>, offset = 0): Maybe<MacAddr> {
  if (!mtdName || offset < 0) return null

  const part = findMtdPart(mtdName)
  return getMacBinary(part, offset)
}

/** `mmc_get_mac_ascii` */
export function mmcGetMacAscii(partName: Maybe<undefined | string>, key: string): Maybe<MacAddr> {
  if (!partName || !key) return null

  const part = findMmcPart(partName)
  if (!part) {
    console.warn(`mmcGetMacAscii: partition ${partName} not found!`)
    return null
  }
  return getMacAscii(part, key)
}

/** `mmc_get_mac_binary` */
export function mmcGetMacBinary(partName: Maybe<undefined | string>, offset = 0): Maybe<MacAddr> {
  if (!partName || offset < 0) return null

  const part = findMmcPart(partName)
  return getMacBinary(part, offset)
}

/**
 * MAC -> number (48 bit)
 */
export function macToNum(mac: MacAddr): number {
  return hex(replace(mac, /:/g, ''))
}

/**
 * number -> MAC
 */
export function numToMac(num: number): MacAddr {
  // 48 bit mask with format
  return macAddrCanonicalize(sprintf('%012x', num & 0xffffffffffff))!
}

/**
 * `macaddr_add`
 *
 * Sum MAC with number.
 * Useful for determine MAC for different interfaces (LAN, WAN, Wi-Fi)
 */
export function macAddrAdd(mac: Maybe<undefined | MacAddr>, val: number): Maybe<MacAddr> {
  if (!mac) return null

  const num = macToNum(mac)
  // $((0x${nic} + val & 0xffffff))

  const oui = num & 0xffffff000000
  const nic = (num & 0xffffff) + val

  return numToMac(oui | (nic & 0xffffff))
}

/**
 * `macaddr_geteui`
 *
 * Извлекает последние 3 байта MAC-адреса с заданным разделителем.
 * Пример: "aa:bb:cc:dd:ee:ff" -> "dd:ee:ff"
 */
export function macAddrGetEui<T extends Maybe<undefined | string>>(mac: T, sep?: string): T extends null | undefined ? null : string
export function macAddrGetEui(mac: Maybe<undefined | string>, sep: string = ':'): Maybe<string> {
  if (!isString(mac)) return null

  const dd = substr(mac, 9, 11)
  const ee = substr(mac, 12, 14)
  const ff = substr(mac, 15, 17)

  return `${dd}${sep}${ee}${sep}${ff}`
}

/** `macaddr_setbit` */
export function macAddrSetBit(mac: Maybe<undefined | MacAddr>, bit = 0): Maybe<MacAddr> {
  if (!mac || bit < 0) return null

  if (bit <= 0 || bit > 48) return null
  const num = macToNum(mac)
  const mask = 2 ** (48 - bit)
  return numToMac(num | mask)
}

/** `macaddr_unsetbit` */
export function macAddrUnsetBit(mac: Maybe<undefined | MacAddr>, bit = 0): Maybe<MacAddr> {
  if (!mac || bit <= 0 || bit > 48) return null

  const num = macToNum(mac)
  const mask = 2 ** (48 - bit)
  return numToMac(num & ~mask)
}

/**
 * `macaddr_setbit_la`
 *
 * Set Locally Administered (LAA) bit (7th bit of 1st byte)
 */
export function macAddrSetBitLa<T extends Maybe<undefined | MacAddr>>(mac: T): T extends null | undefined ? null : MacAddr
export function macAddrSetBitLa(mac: Maybe<undefined | MacAddr>): Maybe<MacAddr> {
  if (!mac) return null
  return macAddrSetBit(mac, 7)
}

/**
 * `macaddr_unsetbit_mc`
 *
 * Unset Multicast (MC) bit (1st bit of 1st byte)
 */
export function macAddrUnsetBitMc<T extends Maybe<undefined | MacAddr>>(mac: T): T extends null | undefined ? null : MacAddr
export function macAddrUnsetBitMc(mac: Maybe<undefined | MacAddr>): Maybe<MacAddr> {
  if (!mac) return null
  return macAddrUnsetBit(mac, 8)!
}

/** `macaddr_generate_from_mmc_cid` */
export function macAddrGenerateFromMmcCid<T extends Maybe<undefined | string>>(mmcDev: T): T extends null | undefined ? null : string
export function macAddrGenerateFromMmcCid(mmcDev: Maybe<undefined | string>): Maybe<string> {
  if (!mmcDev) return null

  const sdHash = sha256_file(`/sys/class/block/${mmcDev}/device/cid`)
  const macBase = macAddrCanonicalize(substr(sdHash, 0, 12))!

  return macAddrUnsetBitMc(macAddrSetBitLa(macBase))
}

/**
 * Generate MAC with correct `LAA=1`, `MC=0`
 */
export function macAddrRandom(): MacAddr {
  const rand = getMacBinary('/dev/urandom', 0)!
  return macAddrUnsetBitMc(macAddrSetBitLa(rand))
}
