/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ucode/ucode" />

/**
 * https://git.openwrt.org/?p=project/luci.git;a=blob;f=modules/luci-base/src/lib/luci.c/luci.c;h=e6860e727d99635d6bfdf3b968b33af47ca42f7c;hb=HEAD
 */

declare module 'luci.core' {
  import type { Maybe } from '@ucode-ts/types'
  import type { TSignalCode } from '@types-owrt/owrt/types'

  /**
   * load catalog with translations
   */
  export function load_catalog(lang?: Maybe<string>, dir?: Maybe<string>): boolean

  /**
   * Close catalog with translations
   */
  export function close_catalog(lang?: Maybe<string>): true

  /**
   * Change catalog with translations
   */
  export function change_catalog(lang: string): boolean

  /**
   * Get all translations
   */
  export function get_translations(
    cb: (
      /** uint64 */
      key: number,
      val: string,
    ) => void,
  ): true

  /**
   * Translate by key
   */
  export function translate(key: string, ctx?: Maybe<string>): Maybe<string>

  /**
   * Translate by key with plural
   */
  export function ntranslate(count: number, skey: string, pkey: string, ctx?: Maybe<string>): Maybe<string>

  /**
   * Hash function from http://www.azillionmonkeys.com/qed/hash.html
   */
  export function hash(key: string, init?: Maybe<number>): number

  /**
   * Info about user from `/etc/shadow`
   */
  export function getspnam(username: string): Maybe<{
    /** Username */
    namp: string
    /** Encrypted password */
    pwdp: string
    /** Last password change, UTC (`uint64`) */
    lstchg: number
    /** Minimum password age in days (`uint64`) */
    min: number
    /** Maximum password age in days (`uint64`) */
    max: number
    /** Warning period (days before expiration that users are warned) (`uint64`) */
    warn: number
    /** Inactivity period (days after a password expires that the account is disabled) (`uint64`) */
    inact: number
    /** Account expiration date (date the account will expire, UTC) (`uint64`) */
    expire: number
  }>

  export function getpwnam(username: string): Maybe<{
    name: string
    passwd: string
    /** uid64 */
    uid: number
    /** uid64 */
    gid: number
    /** addition user info (contacts, etc) */
    gecos: string
    /** home dir */
    dir: string
    shell: string
  }>

  export function crypt(phrase: string, salt: string): Maybe<string>

  /**
   * Get user id
   */
  export function getuid(): string

  /**
   * Set user id
   * @param {uint64} uid
   */
  export function setuid(uid: number): boolean

  /**
   * Get user's group id
   */
  export function getgid(): string

  /**
   * Set user's group id
   * @param {uint64} gid
   */
  export function setgid(gid: number): boolean

  /**
   * Send signal to process
   */
  export function kill(pid: number, sig: TSignalCode): boolean

  /**
   * Get info about machine and os
   */
  export function uname(): Maybe<{
    sysname: string
    nodename: string
    release: string
    version: string
    machine: string
  }>

  /**
   * Get system info
   */
  export function sysinfo(): Maybe<{
    /** uint64 */
    uptime: number
    /** uint64[] */
    loads: [number, number, number]
    /** uint64 */
    totalram: number
    /** uint64 */
    freeram: number
    /** uint64 */
    sharedram: number
    /** uint64 */
    bufferram: number
    /** uint64 */
    totalswap: number
    /** uint64 */
    freeswap: number
    /** uint64 */
    procs: number
    /** uint64 */
    totalhigh: number
    /** uint64 */
    freehigh: number
    /** uint64 */
    mem_unit: number
  }>

  /**
   * Get info about a mounted file system
   */
  export function statvfs(path: string): Maybe<{
    /** uint64 */
    bsize: number
    /** uint64 */
    frsize: number
    /** uint64 */
    blocks: number
    /** uint64 */
    bfree: number
    /** uint64 */
    bavail: number
    /** uint64 */
    files: number
    /** uint64 */
    ffree: number
    /** uint64 */
    favail: number
    /** uint64 */
    fsid: number
    /** uint64 */
    flag: number
    /** uint64 */
    namemax: number
  }>
}
