/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { URL, type Url } from 'address.ucode'
import { endsWith, isString, partialPrototypeOf, setPrototypeOf, toString } from 'loudash.ucode'
import { type ZoudCore, ZoudCoreProto, _check, createIssue } from '../core/core.uc.ts'
import { regexes } from '../regexes/index.uc.ts'

export const urlName = 'url'
const _protocol = Symbol('protocol')
const _hostname = Symbol('hostname')
const _normalize = Symbol('normalize')

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [urlName]: ZoudUrl
  }
  interface ZoudIssues {
    URL_INVALID: {
      hostname?: RegExp
      protocol?: RegExp
    }
  }
}

export interface ZoudUrl extends ZoudCore<Url, Url> {
  readonly name: typeof urlName

  [_hostname]?: RegExp | null | undefined
  [_protocol]?: RegExp | null | undefined
  [_normalize]: boolean | null | undefined
}

type UrlOpts = {
  hostname?: RegExp | null | undefined
  protocol?: RegExp | null | undefined
  normalize?: boolean | null | undefined
}

/** The `://` guard rejected the input before the URL constructor saw it. */
export const URL_BAD_FORMAT = 1
/** The URL parser rejected the input. */
export const URL_UNPARSEABLE = 2

export function validateURL(trimmed: string, opts: UrlOpts): URL | true | typeof URL_BAD_FORMAT | typeof URL_UNPARSEABLE {
  if (!opts.normalize && !opts.hostname && !opts.protocol) {
    return URL.canParse(trimmed) || URL_UNPARSEABLE
  }
  return parseURLObject(trimmed, opts)
}

const httpsRe = /^https?:\/\//i

/** Parses a URL while preserving the non-normalizing HTTP guard. */
export function parseURLObject(
  trimmed: string,
  opts: Pick<UrlOpts, 'protocol' | 'normalize'>,
): URL | typeof URL_BAD_FORMAT | typeof URL_UNPARSEABLE {
  // When normalize is off, require :// for http/https URLs. This prevents strings like "http:example.com" or "https:/path" from being silently accepted
  if (!opts.normalize && opts.protocol && toString(opts.protocol) === toString(regexes.httpProtocol) && !match(trimmed, httpsRe)) {
    return URL_BAD_FORMAT
  }

  return URL.parse(trimmed) ?? URL_UNPARSEABLE
}

const asciiTabOrNewline = /[\t\n\r]/g

/** The URL parser deletes every ASCII tab, LF and CR from its input before it parses, so `new URL("https://exa\nmple.com")` reports on `example.com`. Applying the same deletion to the returned value closes the half of that divergence which can move the host; the parser's other rewrite, stripping C0 controls at the edges, cannot. */
export function stripTabAndNewline(value: string): string {
  return replace(value, asciiTabOrNewline, '')
}

export function urlHostnameOk(url: URL, hostname: RegExp): boolean {
  return !!url.hostname && !!match(url.hostname, hostname)
}

export function urlProtocolOk(url: URL, protocol: RegExp): boolean {
  return !!url.protocol && !!match(endsWith(url.protocol, ':') ? substr(url.protocol, 0, -1) : url.protocol, protocol)
}

let prototype: ReturnType<typeof getStringFormatProto>

function getStringFormatProto() {
  return partialPrototypeOf<ZoudUrl>()(ZoudCoreProto)({
    [_check](ctx, failFast) {
      const { value } = ctx

      if (!isString(value)) {
        ctx.addIssue(createIssue('STRING_INVALID', { input: value }))
      } else {
        const opts: UrlOpts = {
          hostname: this[_hostname],
          protocol: this[_protocol],
          normalize: this[_normalize],
        }

        // Trim whitespace from input
        const trimmed = trim(value)
        const url = validateURL(trimmed, opts)

        if (url === URL_BAD_FORMAT || url === URL_UNPARSEABLE) {
          ctx.addIssue(createIssue('URL_INVALID', { input: value }))
        } else if (url === true) {
          ctx.value = stripTabAndNewline(trimmed)
        } else {
          if (opts.hostname && !urlHostnameOk(url, opts.hostname)) {
            ctx.addIssue(createIssue('URL_INVALID', { input: value, hostname: opts.hostname }))
            if (failFast) return
          }
          if (opts.protocol && !urlProtocolOk(url, opts.protocol)) {
            ctx.addIssue(createIssue('URL_INVALID', { input: value, protocol: opts.protocol }))
            if (failFast) return
          }

          // Set the output value based on normalize flag
          ctx.value = opts.normalize ? url.href : stripTabAndNewline(trimmed)
        }
      }
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function url(opts?: UrlOpts | null | undefined): ZoudUrl {
  prototype ??= getStringFormatProto()

  return setPrototypeOf<ZoudUrl>()(prototype)({
    name: urlName,
    [_hostname]: opts?.hostname,
    [_protocol]: opts?.protocol,
    [_normalize]: opts?.normalize,
  })
}

/* @__NO_SIDE_EFFECTS__ */
export const httpUrl = (opts?: Omit<UrlOpts, 'hostname' | 'protocol'> | null | undefined) => {
  return url({ ...opts, hostname: regexes.domain, protocol: regexes.httpProtocol })
}
