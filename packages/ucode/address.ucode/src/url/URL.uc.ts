/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Brand, Writeable } from 'loudash.ucode/types'
import { isNonNullable, isPlainObject, isString, startsWith, toString } from 'loudash.ucode'
import { type Port, parsePort } from '../index.uc.ts'
import { type URLSearchParams, _entries, _fromString, _sync as _spSync, newURLSearchParams } from './URLSearchParams.uc.ts'
import { encodeURI, encodeURIComponent } from './encode-decode.uc.ts'
import { type UrlParts, buildUrlParts, encodePathname, normalizePath, normalizeUrlHostname } from './utils.uc.ts'

const _sync: unique symbol = Symbol('sync')
const _syncSp: unique symbol = Symbol('syncSp')
const _apply: unique symbol = Symbol('apply')

/**
 * The **`URL`** interface is used to parse, construct, normalize, and encode URL.
 *
 * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL)
 */
export interface URL {
  [_sync]<Self extends URL>(this: Self): Self
  [_syncSp]<Self extends URL>(this: Self): Self
  [_apply]<Self extends URL>(this: Self, parts: UrlParts): Self

  /**
   * The **`hash`** property of the URL interface is a string containing a `'#'` followed by the fragment identifier of the URL.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL/hash)
   */
  readonly hash: string | null
  setHash<Self extends URL>(this: Self, hash: string): Self
  /**
   * The **`host`** property of the URL interface is a string containing the host, which is the URL.hostname, and then, if the port of the URL is nonempty, a `':'`, followed by the URL.port of the URL.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL/host)
   */
  readonly host: string | null
  setHost<Self extends URL>(this: Self, host: string): Self
  /**
   * The **`hostname`** property of the URL interface is a string containing either the domain name or IP address of the URL.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL/hostname)
   */
  readonly hostname: string | null
  setHostname<Self extends URL>(this: Self, hostname: string): Self
  /**
   * The **`href`** property of the URL interface is a string containing the whole URL.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL/href)
   */
  readonly href: string
  setHref<Self extends URL>(this: Self, href: string): Self

  /**
   * The **`origin`** read-only property of the URL interface returns a string containing the Unicode serialization of the origin of the represented URL.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL/origin)
   */
  readonly origin: string | null
  /**
   * The **`password`** property of the URL interface is a string containing the password component of the URL.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL/password)
   */
  readonly password: string | null
  setPassword<Self extends URL>(this: Self, password: string): Self
  /**
   * The **`pathname`** property of the URL interface represents a location in a hierarchical structure.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL/pathname)
   */
  readonly pathname: string
  setPathname<Self extends URL>(this: Self, pathname: string): Self
  /**
   * The **`port`** property of the URL interface is a string containing the port number of the URL.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL/port)
   */
  readonly port: Port | null
  setPort<Self extends URL>(this: Self, port: number | string | null): Self
  /**
   * The **`protocol`** property of the URL interface is a string containing the protocol or scheme of the URL, including the final `':'`.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL/protocol)
   */
  readonly protocol: string
  setProtocol<Self extends URL>(this: Self, protocol: string): Self
  /**
   * The **`search`** property of the URL interface is a search string, also called a _query string_, that is a string containing a `'?'` followed by the parameters of the URL.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL/search)
   */
  readonly search: string | null
  setSearch<Self extends URL>(this: Self, search: string): Self
  /**
   * The **`searchParams`** read-only property of the access to the [MISSING: httpmethod('GET')] decoded query arguments contained in the URL.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL/searchParams)
   */
  readonly searchParams: URLSearchParams | null
  /**
   * The **`username`** property of the URL interface is a string containing the username component of the URL.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL/username)
   */
  readonly username: string | null
  setUsername<Self extends URL>(this: Self, username: string): Self
  /**
   * The **`toJSON()`** method of the URL interface returns a string containing a serialized version of the URL, although in practice it seems to have the same effect as ```js-nolint toJSON() ``` None.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL/toJSON)
   */
  toJSON(): string
  tostring(): string
  toString(): string
}

const protoRe: RegExp = /^[a-z][a-z0-9+.-]*$/

function isFileProto(pr: string | null): boolean {
  return pr === 'file:'
}

const UrlProto = {
  protocol: '',
  username: null,
  password: null,
  hostname: null,
  port: null,
  host: null,
  pathname: '',
  search: null,
  hash: null,
  origin: null,
  href: '',
  searchParams: null,

  setSearch(val) {
    const str = toString(val)
    const clean = replace(str, /^\?/, '')

    const self: Writeable<URL> = this
    self.search = length(clean) ? '?' + replace(encodeURI(clean), /#/g, '%23') : ''

    return this[_sync]()[_syncSp]()
  },

  setHref(href) {
    const parts = buildUrlParts(toString(href), null)

    assert(parts !== null, 'Invalid URL')

    return this[_apply](parts)
  },

  setProtocol(val) {
    const clean = lc(rtrim(toString(val), ':'))
    if (!match(clean, protoRe)) return this

    const nextProto = clean + ':'
    if (isFileProto(nextProto) && (this.username || this.password || this.port)) return this

    const self: Writeable<URL> = this

    self.protocol = nextProto

    return this[_sync]()
  },

  setUsername(val) {
    if (!this.hostname || isFileProto(this.protocol)) return this

    const self: Writeable<URL> = this

    self.username = encodeURIComponent(toString(val))

    return this[_sync]()
  },

  setPassword(val) {
    if (!this.hostname || isFileProto(this.protocol)) return this

    const self: Writeable<URL> = this

    self.password = encodeURIComponent(toString(val))

    return this[_sync]()
  },

  setHostname(val) {
    const hostname = normalizeUrlHostname(toString(val))
    if (!hostname || isFileProto(this.protocol)) return this

    const self: Writeable<URL> = this

    self.hostname = hostname

    return this[_sync]()
  },

  setHost(val) {
    const str = trim(toString(val))
    if (!str || isFileProto(this.protocol)) return this

    let rawHost: string
    let rawPort: string | null = null

    if (startsWith(str, '[')) {
      const closeIdx = index(str, ']')
      if (closeIdx < 0) return this
      rawHost = substr(str, 0, closeIdx + 1)
      const rest = substr(str, closeIdx + 1)
      if (length(rest)) {
        if (!startsWith(rest, ':')) return this
        rawPort = substr(rest, 1)
      }
    } else {
      const colonIdx = index(str, ':')
      if (colonIdx >= 0) {
        rawHost = substr(str, 0, colonIdx)
        rawPort = substr(str, colonIdx + 1)
      } else {
        rawHost = str
      }
    }

    const hostname = normalizeUrlHostname(rawHost)
    if (!hostname || isFileProto(this.protocol)) return this

    const self: Writeable<URL> = this

    self.hostname = hostname

    if (rawPort !== null) {
      this.setPort(rawPort)
    } else {
      this[_sync]()
    }

    return this
  },

  setPort(val) {
    const self: Writeable<URL> = this

    if (!self.hostname || isFileProto(self.protocol)) return this

    self.port = val !== null ? parsePort(val) : null

    return this[_sync]()
  },

  setPathname(val) {
    const self: Writeable<URL> = this

    if (isFileProto(self.protocol) && !self.hostname) return this

    const str = toString(val)

    if (self.hostname) {
      const withSlash = startsWith(str, '/') ? str : '/' + str
      self.pathname = encodePathname(normalizePath(withSlash))
    } else {
      self.pathname = encodePathname(str)
    }

    return this[_sync]()
  },

  setHash(val) {
    const self: Writeable<URL> = this

    const str = toString(val)
    const clean = replace(str, /^#/, '')
    self.hash = length(clean) ? '#' + encodeURI(clean) : ''

    return this[_sync]()
  },

  [_sync]() {
    const self: Writeable<URL> = this

    self.host = self.hostname ? self.hostname + (self.port !== null ? ':' + self.port : '') : ''

    if (self.protocol === 'blob:') {
      const inner = self.pathname ? buildUrlParts(self.pathname, null) : null
      if (inner && inner.hostname && inner.protocol !== 'file:') {
        self.origin = inner.protocol + '//' + inner.hostname + (isNonNullable(inner.port) ? ':' + inner.port : '')
      } else {
        self.origin = null
      }
    } else if (self.host && self.protocol !== 'file:') {
      self.origin = self.protocol + '//' + self.host
    } else {
      self.origin = null
    }

    const hasHost = self.hostname || self.protocol === 'file:'

    let authority = ''
    if (hasHost) {
      authority = '//'
      if (self.username || self.password) {
        authority += self.username
        if (self.password) authority += ':' + self.password
        authority += '@'
      }
      authority += self.host
    }

    self.href = self.protocol + authority + self.pathname + (self.search ?? '') + (self.hash ?? '')

    self.hash ||= null
    self.hostname ||= null
    self.password ||= null
    self.search ||= null
    self.searchParams ||= null
    self.username ||= null

    return this
  },

  [_syncSp]() {
    const self: Writeable<URL> = this

    self.searchParams = newURLSearchParams(self.search)

    const sp = self.searchParams

    const origSync = sp[_spSync]
    sp[_spSync] = function () {
      call(origSync, sp)
      const serialized = sp.toString()
      self.search = length(serialized) ? '?' + serialized : ''
      self[_sync]()
    }

    return this
  },

  [_apply](parts) {
    const self: Writeable<URL> = this

    self.protocol = parts.protocol || ''
    self.username = parts.username
    self.password = parts.password
    self.hostname = parts.hostname
    self.port = parts.port
    self.pathname = parts.pathname
    self.search = parts.search === '?' ? '' : parts.search
    self.hash = parts.hash === '#' ? '' : parts.hash

    return this[_sync]()[_syncSp]()
  },

  tostring() {
    return this.toString()
  },

  toString() {
    return this.href ?? ''
  },

  toJSON() {
    return this.href ?? '""'
  },
} satisfies Omit<URL, 'parse' | 'canParse'>

export function isURL(arg: unknown): arg is URL {
  return isPlainObject(arg) && _sync in arg
}

export function newURL(url: string | URL, base?: string | URL | null): URL {
  const rawUrl = isURL(url) ? url.href : toString(url)
  // prettier-ignore
  const rawBase = isNonNullable(base)
    ? isURL(base) ? base.href : toString(base)
    : null

  const parts = rawUrl ? buildUrlParts(rawUrl, rawBase) : null
  assert(isNonNullable(parts), 'Invalid URL')

  const inst = proto({}, UrlProto) as URL
  return inst[_apply](parts)
}

export const URL = {
  /**
   * The **`URL.canParse()`** static method of the URL interface returns a boolean indicating whether or not an absolute URL, or a relative URL combined with a base URL, are parsable and valid.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL/canParse_static)
   */
  canParse(url: string | URL, base?: string | URL | null): boolean {
    const rawUrl = isURL(url) ? url.href : toString(url)
    // prettier-ignore
    const rawBase = isNonNullable(base)
      ? isURL(base) ? base.href : toString(base)
      : null

    return rawUrl ? !!buildUrlParts(rawUrl, rawBase) : false
  },

  /**
   * The **`URL.parse()`** static method of the URL interface returns a newly created URL object representing the URL defined by the parameters.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URL/parse_static)
   */
  parse(url: string | URL, base?: string | URL | null): URL | null {
    const rawUrl = isURL(url) ? url.href : toString(url)
    // prettier-ignore
    const rawBase = isNonNullable(base)
      ? isURL(base) ? base.href : toString(base)
      : null

    const parts = rawUrl ? buildUrlParts(rawUrl, rawBase) : null
    if (!parts) return null

    const inst = proto({}, UrlProto) as URL
    return inst[_apply](parts)
  },
}

export type Url = Brand<string, 'Url'>

export function isUrl(arg: unknown): arg is Url {
  return isString(arg) && URL.canParse(arg)
}
