/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
//////////////
// STRINGS
//////////////
import { escapeRegex, isNumber } from 'loudash.ucode'

export const lowercase: RegExp = /^[^A-Z]*$/
export const uppercase: RegExp = /^[^a-z]*$/

export const cuid: RegExp = /^[cC][0-9a-z]{6,}$/
export const cuid2: RegExp = /^[0-9a-z]+$/
export const ulid: RegExp = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/
export const xid: RegExp = /^[0-9a-vA-V]{20}$/
export const ksuid: RegExp = /^[A-Za-z0-9]{27}$/
export const nanoid: RegExp = /^[a-zA-Z0-9_-]{21}$/
/* @__NO_SIDE_EFFECTS__ */
export function nanoidOfLength(length: number): RegExp {
  return regexp(`^[a-zA-Z0-9_-]{${length}}$`)
}

// regex for hexadecimal strings (any length)
export const hex: RegExp = /^[0-9a-fA-F]*$/

// https://stackoverflow.com/questions/7860392/determine-if-string-is-in-base64-using-javascript
// export const base64: RegExp = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/
// export const base64url: RegExp = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/
export const base64: RegExp = /^$|^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/
export const base64url: RegExp = /^([A-Za-z0-9_-]{4})*([A-Za-z0-9_-]{2,3})?$/

// Hash regexes for different algorithms and encodings

// Helper function to create base64 regex with exact length and padding
function fixedBase64(bodyLength: number, padding: '' | '=' | '=='): RegExp {
  return regexp(`^[A-Za-z0-9+/]{${bodyLength}}${padding}$`)
}

// Helper function to create base64url regex with exact length (no padding)
function fixedBase64url(length: number): RegExp {
  return regexp(`^[A-Za-z0-9_-]{${length}}$`)
}

// MD5 (16 bytes): base64 = 24 chars total (22 + "==")
export const md5_hex: RegExp = /^[0-9a-fA-F]{32}$/
export const md5_base64: RegExp = /*@__PURE__*/ fixedBase64(22, '==')
export const md5_base64url: RegExp = /*@__PURE__*/ fixedBase64url(22)

// SHA1 (20 bytes): base64 = 28 chars total (27 + "=")
export const sha1_hex: RegExp = /^[0-9a-fA-F]{40}$/
export const sha1_base64: RegExp = /*@__PURE__*/ fixedBase64(27, '=')
export const sha1_base64url: RegExp = /*@__PURE__*/ fixedBase64url(27)

// SHA256 (32 bytes): base64 = 44 chars total (43 + "=")
export const sha256_hex: RegExp = /^[0-9a-fA-F]{64}$/
export const sha256_base64: RegExp = /*@__PURE__*/ fixedBase64(43, '=')
export const sha256_base64url: RegExp = /*@__PURE__*/ fixedBase64url(43)

// SHA384 (48 bytes): base64 = 64 chars total (no padding)
export const sha384_hex: RegExp = /^[0-9a-fA-F]{96}$/
export const sha384_base64: RegExp = /*@__PURE__*/ fixedBase64(64, '')
export const sha384_base64url: RegExp = /*@__PURE__*/ fixedBase64url(64)

// SHA512 (64 bytes): base64 = 88 chars total (86 + "==")
export const sha512_hex: RegExp = /^[0-9a-fA-F]{128}$/
export const sha512_base64: RegExp = /*@__PURE__*/ fixedBase64(86, '==')
export const sha512_base64url: RegExp = /*@__PURE__*/ fixedBase64url(86)

// export const mac = (delimiter?: string): RegExp => {
//   const escapedDelim = escapeRegex(delimiter ?? ':')
//   return regexp(`^(?:[0-9A-F]{2}${escapedDelim}){5}[0-9A-F]{2}$|^(?:[0-9a-f]{2}${escapedDelim}){5}[0-9a-f]{2}$`)
//   return regexp(`^([0-9A-F]{2}${escapedDelim}){5}[0-9A-F]{2}$|^([0-9a-f]{2}${escapedDelim}){5}[0-9a-f]{2}$`)
// }
/* @__NO_SIDE_EFFECTS__ */
export const mac = (delimiter?: string | null | undefined): RegExp => {
  const d = escapeRegex(delimiter ?? ':')

  // const patternBy2 = `^(?:(?:[0-9A-F]{2}${d}){5}[0-9A-F]{2}|(?:[0-9a-f]{2}${d}){5}[0-9a-f]{2})$`
  // const patternBy4 = `^(?:(?:[0-9A-F]{4}${d}){2}[0-9A-F]{4}|(?:[0-9a-f]{4}${d}){2}[0-9a-f]{4})$`
  const patternBy2 = `^(([0-9A-F]{2}${d}){5}[0-9A-F]{2}|([0-9a-f]{2}${d}){5}[0-9a-f]{2})$`
  const patternBy4 = `^(([0-9A-F]{4}${d}){2}[0-9A-F]{4}|([0-9a-f]{4}${d}){2}[0-9a-f]{4})$`

  return regexp(`${patternBy2}|${patternBy4}`)
}

//////////////
// URL
//////////////

// Hostname parsing separately enforces the 253-character DNS wire-format limit;
// ERE has no lookahead for expressing that whole-string constraint here.
export const domain: RegExp = /^([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/

export const httpProtocol: RegExp = /^https?$/

//////////////
// Emails
//////////////

/** Practical email validation */
// export const email: RegExp = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/
export const email: RegExp = /^([A-Za-z0-9_'+-]+\.)*[A-Za-z0-9_'+-]*[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/

/** Equivalent to the HTML5 input[type=email] validation implemented by browsers. Source: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/email */
// export const html5Email: RegExp =
//   /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
export const html5Email: RegExp =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/

/** The classic emailregex.com regex for RFC 5322-compliant emails */
export const rfc5322Email =
  //  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
  /^(([^<>()[\]\\.,;[:space:]@"]+(\.[^<>()[\]\\.,;[:space:]@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/

// /** A loose regex that allows Unicode characters, enforces length limits, and that's about it. */
// export const unicodeEmail = /^[^\s@"]{1,64}@[^\s@]{1,255}$/u
// export const idnEmail = unicodeEmail

// export const browserEmail: RegExp =
//   /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
export const browserEmail: RegExp =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
// from https://thekevinscott.com/emojis-in-javascript/#writing-a-regular-expression

//////////////
// UUID
//////////////

export const uuid =
  /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/

/** Returns a regex for validating an RFC 9562/4122 UUID. */
/* @__NO_SIDE_EFFECTS__ */
export const getUuid = (version?: number | null | undefined): RegExp => {
  return version ? regexp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : uuid
}

//////////////
// GUID
//////////////

/** A regex for any UUID-like identifier: 8-4-4-4-12 hex pattern */
export const guid: RegExp = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/

//////////////
// Other
//////////////

// https://blog.stevenlevithan.com/archives/validate-phone-number#r4-3 (regex sans spaces) E.164: leading digit must be 1-9; total digits (excluding '+') between 7-15
export const e164: RegExp = /^\+[1-9]\d{6,14}$/

// Credit card shape: 12–19 digits, optionally separated by single spaces or single hyphens. ISO/IEC 7812 caps the PAN at 19 digits; 12 is the shortest issued length (Maestro).
// export const creditCard: RegExp = /^\d(?:[ -]?\d){11,18}$/
export const creditCard: RegExp = /^\d([ -]?\d){11,18}$/

// ISO 4217 alpha codes from the SIX list, regenerated by scripts/update-iso-4217.ts
// export const currencyCode: RegExp =
//   /^(?:AED|AFN|ALL|AMD|AOA|ARS|AUD|AWG|AZN|BAM|BBD|BDT|BHD|BIF|BMD|BND|BOB|BOV|BRL|BSD|BTN|BWP|BYN|BZD|CAD|CDF|CHE|CHF|CHW|CLF|CLP|CNY|COP|COU|CRC|CUP|CVE|CZK|DJF|DKK|DOP|DZD|EGP|ERN|ETB|EUR|FJD|FKP|GBP|GEL|GHS|GIP|GMD|GNF|GTQ|GYD|HKD|HNL|HTG|HUF|IDR|ILS|INR|IQD|IRR|ISK|JMD|JOD|JPY|KES|KGS|KHR|KMF|KPW|KRW|KWD|KYD|KZT|LAK|LBP|LKR|LRD|LSL|LYD|MAD|MDL|MGA|MKD|MMK|MNT|MOP|MRU|MUR|MVR|MWK|MXN|MXV|MYR|MZN|NAD|NGN|NIO|NOK|NPR|NZD|OMR|PAB|PEN|PGK|PHP|PKR|PLN|PYG|QAR|RON|RSD|RUB|RWF|SAR|SBD|SCR|SDG|SEK|SGD|SHP|SLE|SOS|SRD|SSP|STN|SVC|SYP|SZL|THB|TJS|TMT|TND|TOP|TRY|TTD|TWD|TZS|UAH|UGX|USD|USN|UYI|UYU|UYW|UZS|VED|VES|VND|VUV|WST|XAD|XAF|XAG|XAU|XBA|XBB|XBC|XBD|XCD|XCG|XDR|XOF|XPD|XPF|XPT|XSU|XTS|XUA|XXX|YER|ZAR|ZMW|ZWG)$/
export const currencyCode: RegExp =
  /^(AED|AFN|ALL|AMD|AOA|ARS|AUD|AWG|AZN|BAM|BBD|BDT|BHD|BIF|BMD|BND|BOB|BOV|BRL|BSD|BTN|BWP|BYN|BZD|CAD|CDF|CHE|CHF|CHW|CLF|CLP|CNY|COP|COU|CRC|CUP|CVE|CZK|DJF|DKK|DOP|DZD|EGP|ERN|ETB|EUR|FJD|FKP|GBP|GEL|GHS|GIP|GMD|GNF|GTQ|GYD|HKD|HNL|HTG|HUF|IDR|ILS|INR|IQD|IRR|ISK|JMD|JOD|JPY|KES|KGS|KHR|KMF|KPW|KRW|KWD|KYD|KZT|LAK|LBP|LKR|LRD|LSL|LYD|MAD|MDL|MGA|MKD|MMK|MNT|MOP|MRU|MUR|MVR|MWK|MXN|MXV|MYR|MZN|NAD|NGN|NIO|NOK|NPR|NZD|OMR|PAB|PEN|PGK|PHP|PKR|PLN|PYG|QAR|RON|RSD|RUB|RWF|SAR|SBD|SCR|SDG|SEK|SGD|SHP|SLE|SOS|SRD|SSP|STN|SVC|SYP|SZL|THB|TJS|TMT|TND|TOP|TRY|TTD|TWD|TZS|UAH|UGX|USD|USN|UYI|UYU|UYW|UZS|VED|VES|VND|VUV|WST|XAD|XAF|XAG|XAU|XBA|XBB|XBC|XBD|XCD|XCG|XDR|XOF|XPD|XPF|XPT|XSU|XTS|XUA|XXX|YER|ZAR|ZMW|ZWG)$/

// iban electronic format: 2-letter country, check digits 02-98 (the only values `98 - remainder` can produce), 11-30 bban characters
export const iban: RegExp = /^[A-Z]{2}(0[2-9]|[1-8][0-9]|9[0-8])[A-Z0-9]{11,30}$/

//////////////
// ISO
//////////////

// const dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`
const dateSource = `((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))`

// /** Anchors a pattern source. The interpolation lives here rather than at the call site because
//  * esbuild will not drop a `@__PURE__` call whose own argument interpolates a variable, but it
//  * will drop `anchor(dateSource)`. Keeping it inline pinned `date` into every bundle. */
function anchor(source: string): RegExp {
  return regexp(`^${source}$`)
}

export const date: RegExp = /*@__PURE__*/ anchor(dateSource)

function timeSource(args?: { precision?: number | null | undefined; seconds?: boolean | null | undefined } | null | undefined) {
  // const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`
  const hhmm = `([01]\\d|2[0-3]):[0-5]\\d`
  // prettier-ignore
  const regex =
    isNumber(args?.precision)
      ? args.precision === -1
        ? `${hhmm}`
        : args.precision === 0
          ? `${hhmm}:[0-5]\\d`
          : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}`
      : args?.seconds
        // ? `${hhmm}:[0-5]\\d(?:\\.\\d+)?`
        // : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`
        ? `${hhmm}:[0-5]\\d(\\.\\d+)?`
        : `${hhmm}(:[0-5]\\d(\\.\\d+)?)?`

  return regex
}
/* @__NO_SIDE_EFFECTS__ */
export function time(
  args:
    | {
        precision?: number | null
        // local?: boolean;
      }
    | null
    | undefined,
): RegExp {
  return regexp(`^${timeSource(args)}$`)
}

// Adapted from https://stackoverflow.com/a/3143231
/* @__NO_SIDE_EFFECTS__ */
export function datetime(args?: { precision?: number | null; offset?: boolean; local?: boolean } | null | undefined): RegExp {
  const opts = ['Z']
  // if (args.offset) opts.push(`([+-]\\d{2}:\\d{2})`);
  // if (args?.offset) push(opts, `([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`)
  if (args?.offset) push(opts, `([+-]([01]\\d|2[0-3]):[0-5]\\d)`)

  // RFC 3339 mandates seconds wherever the time carries a `Z` or an offset, so only the unqualified form `local` adds may omit them
  // const qualified = `${timeSource({ precision: args?.precision, seconds: true })}(?:${join('|', opts)})`
  const qualified = `${timeSource({ precision: args?.precision, seconds: true })}(${join('|', opts)})`
  const timeRegex = args?.local ? `${qualified}|${timeSource({ precision: args.precision })}` : qualified

  // return regexp(`^${dateSource}T(?:${timeRegex})$`)
  return regexp(`^${dateSource}T(${timeRegex})$`)
}

// export const extendedDuration: RegExp =
//   /^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/

/** ISO 8601-1 duration regex. Does not support the 8601-2 extensions like negative durations or fractional/negative components. */
const durationTime = '(\\d+H)(\\d+M)?(\\d+([.,]\\d+)?S)?|(\\d+M)(\\d+([.,]\\d+)?S)?|\\d+([.,]\\d+)?S'
const durationDate = '(\\d+Y)(\\d+M)?(\\d+D)?|(\\d+M)(\\d+D)?|\\d+D'
export const duration: RegExp = regexp(`^P(\\d+W|(${durationDate})(T(${durationTime}))?|T(${durationTime}))$`)

/** Implements ISO 8601-2 extensions like explicit +- prefixes, mixing weeks with other units, and fractional/negative components. */
const extendedYear = '([-+]?\\d+Y|[-+]?\\d+[.,]\\d+Y$)'
const extendedMonth = '([-+]?\\d+M|[-+]?\\d+[.,]\\d+M$)'
const extendedWeek = '([-+]?\\d+W|[-+]?\\d+[.,]\\d+W$)'
const extendedDay = '([-+]?\\d+D|[-+]?\\d+[.,]\\d+D$)'
const extendedHour = '([-+]?\\d+H|[-+]?\\d+[.,]\\d+H$)'
const extendedMinute = '([-+]?\\d+M|[-+]?\\d+[.,]\\d+M$)'
const extendedSecond = '([-+]?\\d+([.,]\\d+)?S)'
const extendedDate = `(${extendedYear}${extendedMonth}?${extendedWeek}?${extendedDay}?|${extendedMonth}${extendedWeek}?${extendedDay}?|${extendedWeek}${extendedDay}?|${extendedDay})`
const extendedTime = `(${extendedHour}${extendedMinute}?${extendedSecond}?|${extendedMinute}${extendedSecond}?|${extendedSecond})`
export const extendedDuration: RegExp = regexp(`^[-+]?P((${extendedDate}(T${extendedTime})?)|T${extendedTime})$`)
