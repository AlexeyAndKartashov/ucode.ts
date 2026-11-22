/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { endsWith, includes, isArray, startsWith } from 'loudash.ucode'
import { isHostname } from '../base/hostname.uc.ts'
import { isIp4Like, isIp6Like, parseIp } from '../base/ip.uc.ts'
import { type Port, parsePort } from '../base/port.uc.ts'
import { decodeURIComponent, encodeURI, encodeURIComponent } from './encode-decode.uc.ts'

export function normalizeUrlHostname(rawHost: string): string | null {
  const h = lc(trim(rawHost))
  if (!length(h)) return null

  if (startsWith(h, '[')) {
    if (!endsWith(h, ']')) return null
    const ip6 = parseIp(substr(h, 1, length(h) - 2))
    return isIp6Like(ip6) ? `[${ip6}]` : null
  }

  if (includes(h, ':')) return null

  const ip4 = parseIp(h)
  if (isIp4Like(ip4)) return ip4

  return isHostname(h) ? h : null
}

export function normalizePath(path: string): string {
  const isAbs = startsWith(path, '/')
  const trailingSlash = length(path) > 1 && endsWith(path, '/')
  const segments = split(path, '/')
  const stack: string[] = []

  for (const seg of segments) {
    if (!length(seg) || seg === '.') continue
    if (seg === '..') {
      if (length(stack)) pop(stack)
    } else {
      push(stack, seg)
    }
  }

  let res = (isAbs ? '/' : '') + join('/', stack)
  if (trailingSlash && !endsWith(res, '/')) res += '/'
  return res || (isAbs ? '/' : '')
}

const questionHashRe = /[?#]/g
export function encodePathname(rawPath: string): string {
  return replace(encodeURI(rawPath), questionHashRe, (c) => (c === '?' ? '%3F' : '%23'))
}

export type UrlParts = {
  protocol: string | null
  username: string | null
  password: string | null
  hostname: string | null
  port: Port | null
  pathname: string
  search: string | null
  hash: string | null
  hasAuthority: boolean
}

const protoRe: RegExp = /^([a-zA-Z][a-zA-Z0-9+.-]*):/

function parseRawUrl(raw: string): UrlParts | null {
  let rest = lc(trim(raw))

  // fragment (#hash)
  let hash = null
  const hashIdx = index(rest, '#')
  if (hashIdx >= 0) {
    hash = substr(rest, hashIdx)
    rest = substr(rest, 0, hashIdx)
  }

  // query (?search)
  let search = null
  const searchIdx = index(rest, '?')
  if (searchIdx >= 0) {
    search = substr(rest, searchIdx)
    rest = substr(rest, 0, searchIdx)
  }

  // scheme (protocol:)
  let protocol = null
  const protoMatch = match(rest, protoRe)
  if (protoMatch && isArray(protoMatch)) {
    protocol = lc(protoMatch[1] as string) + ':'
    rest = substr(rest, length(protoMatch[0]!))
  }

  // authority (//user:pass@host:port)
  let username: string | null = null
  let password: string | null = null
  let hostname: string | null = null
  let port: Port | null = null
  let hasAuthority = false

  if (startsWith(rest, '//')) {
    hasAuthority = true
    rest = substr(rest, 2)
    const slashIdx = index(rest, '/')
    const authPart = slashIdx >= 0 ? substr(rest, 0, slashIdx) : rest
    rest = slashIdx >= 0 ? substr(rest, slashIdx) : ''

    const atIdx = rindex(authPart, '@')
    let hostPort = authPart
    if (atIdx >= 0) {
      const userInfo = substr(authPart, 0, atIdx)
      hostPort = substr(authPart, atIdx + 1)
      const colonIdx = index(userInfo, ':')
      if (colonIdx >= 0) {
        username = encodeURIComponent(decodeURIComponent(substr(userInfo, 0, colonIdx)))
        password = encodeURIComponent(decodeURIComponent(substr(userInfo, colonIdx + 1)))
      } else {
        username = encodeURIComponent(decodeURIComponent(userInfo))
      }
    }

    let rawHostname: string
    let rawPort = ''

    if (startsWith(hostPort, '[')) {
      const closeBracket = index(hostPort, ']')
      if (closeBracket < 0) return null
      rawHostname = substr(hostPort, 0, closeBracket + 1)
      const afterBracket = substr(hostPort, closeBracket + 1)
      if (length(afterBracket)) {
        if (!startsWith(afterBracket, ':')) return null
        rawPort = substr(afterBracket, 1)
      }
    } else {
      const colonIdx = index(hostPort, ':')
      if (colonIdx >= 0) {
        rawHostname = substr(hostPort, 0, colonIdx)
        rawPort = substr(hostPort, colonIdx + 1)
      } else {
        rawHostname = hostPort
      }
    }

    if (length(rawHostname)) {
      hostname = normalizeUrlHostname(rawHostname)
      if (!hostname) return null
    }

    if (length(rawPort)) {
      port = parsePort(rawPort)
      if (port === null) return null
    }
  }

  return {
    protocol,
    username,
    password,
    hostname,
    port,
    pathname: rest,
    search,
    hash,
    hasAuthority,
  }
}

export function buildUrlParts(rawUrl: string, rawBase?: string | null | undefined): UrlParts | null {
  const parsed = parseRawUrl(rawUrl)
  if (!parsed) return null

  let baseParts: UrlParts | null = null
  if (rawBase) {
    baseParts = buildUrlParts(rawBase)
    if (!baseParts) return null
  }

  // resolve relative URL by base
  if (!parsed.protocol) {
    if (!baseParts) return null
    parsed.protocol = baseParts.protocol

    if (!parsed.hasAuthority) {
      parsed.username = baseParts.username
      parsed.password = baseParts.password
      parsed.hostname = baseParts.hostname
      parsed.port = baseParts.port
      parsed.hasAuthority = baseParts.hasAuthority

      if (!parsed.pathname) {
        parsed.pathname = baseParts.pathname
        if (!parsed.search) {
          parsed.search = baseParts.search
        }
      } else if (!startsWith(parsed.pathname, '/')) {
        const lastSlash = rindex(baseParts.pathname, '/')
        const baseDir = lastSlash >= 0 ? substr(baseParts.pathname, 0, lastSlash + 1) : '/'
        parsed.pathname = baseDir + parsed.pathname
      }
    }
  }

  if (parsed.hasAuthority && parsed.protocol !== 'file:' && !parsed.hostname) {
    return null
  }

  // normalize and encode
  if (parsed.hasAuthority) {
    const rawPath = parsed.pathname ? parsed.pathname : '/'
    const withLeadingSlash = startsWith(rawPath, '/') ? rawPath : '/' + rawPath
    parsed.pathname = encodePathname(normalizePath(withLeadingSlash))
  } else {
    let opaque = parsed.pathname
    if (!parsed.search && !parsed.hash) {
      opaque = rtrim(opaque, ' ')
    }
    parsed.pathname = encodePathname(opaque)
  }

  // encode query
  if (parsed.search) {
    parsed.search = '?' + replace(encodeURI(substr(parsed.search, 1)), /#/g, '%23')
  }

  // encode hash
  if (parsed.hash) {
    parsed.hash = '#' + encodeURI(substr(parsed.hash, 1))
  }

  return parsed
}
