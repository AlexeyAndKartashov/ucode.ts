/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/// <reference types="@types-ucode/ucode-mod-resolv" preserve="true" />
import { type Result, fail, ok } from 'flatry.ucode'
import { assign, isNonNullable } from 'loudash.ucode'
import { Error } from 'system.ucode'
import { errorCleanify } from './utils/errorCleanify.uc.ts'
import { clearErrors, createError } from './utils/errors.uc.ts'

import resolv = require('resolv')

/**
 * # DNS Resolution Module
 *
 * {@link https://github.com/openwrt/openwrt/blob/9736d42141289455eb47b6088800fd384ab732be/package/utils/ucode/Makefile#L155-L157 package}
 *
 * The `resolv` module provides DNS resolution functionality for ucode, allowing
 * you to perform DNS queries for various record types and handle responses.
 *
 * Functions can be individually imported and directly accessed using the
 * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import#named_import named import}
 * syntax:
 *
 *   ```
 *   import { query } from 'resolv';
 *
 *   let result = query('example.com', { type: ['A'] });
 *   ```
 *
 * Alternatively, the module namespace can be imported
 * using a wildcard import statement:
 *
 *   ```
 *   import * as resolv from 'resolv';
 *
 *   let result = resolv.query('example.com', { type: ['A'] });
 *   ```
 *
 * Additionally, the resolv module namespace may also be imported by invoking
 * the `ucode` interpreter with the `-lresolv` switch.
 *
 * ## Record Types
 *
 * The module supports the following DNS record types:
 *
 * | Type    | Description                    |
 * |---------|--------------------------------|
 * | `A`     | IPv4 address record            |
 * | `AAAA`  | IPv6 address record            |
 * | `CNAME` | Canonical name record          |
 * | `MX`    | Mail exchange record           |
 * | `NS`    | Name server record             |
 * | `PTR`   | Pointer record (reverse DNS)   |
 * | `SOA`   | Start of authority record      |
 * | `SRV`   | Service record                 |
 * | `TXT`   | Text record                    |
 * | `ANY`   | Any available record type      |
 *
 * ## Response Codes
 *
 * DNS queries can return the following response codes:
 *
 * | Code        | Description                               |
 * |-------------|-------------------------------------------|
 * | `NOERROR`   | No error, query successful                |
 * | `FORMERR`   | Format error in query                     |
 * | `SERVFAIL`  | Server failure                            |
 * | `NXDOMAIN`  | Non-existent domain                       |
 * | `NOTIMP`    | Not implemented                           |
 * | `REFUSED`   | Query refused                             |
 * | `TIMEOUT`   | Query timed out                           |
 *
 * ## Response Format
 *
 * DNS query results are returned as objects where:
 * - Keys are the queried domain names
 * - Values are objects containing arrays of records grouped by type
 * - Special `rcode` property indicates query status for failed queries
 *
 * ### Record Format by Type
 *
 * **A and AAAA records:**
 * ```javascript
 * {
 *   "example.com": {
 *     "A": ["192.0.2.1", "192.0.2.2"],
 *     "AAAA": ["2001:db8::1", "2001:db8::2"]
 *   }
 * }
 * ```
 *
 * **MX records:**
 * ```javascript
 * {
 *   "example.com": {
 *     "MX": [
 *       [10, "mail1.example.com"],
 *       [20, "mail2.example.com"]
 *     ]
 *   }
 * }
 * ```
 *
 * **SRV records:**
 * ```javascript
 * {
 *   "_http._tcp.example.com": {
 *     "SRV": [
 *       [10, 5, 80, "web1.example.com"],
 *       [10, 10, 80, "web2.example.com"]
 *     ]
 *   }
 * }
 * ```
 *
 * **SOA records:**
 * ```javascript
 * {
 *   "example.com": {
 *     "SOA": [
 *       [
 *         "ns1.example.com",      // primary nameserver
 *         "admin.example.com",    // responsible mailbox
 *         2023010101,             // serial number
 *         3600,                   // refresh interval
 *         1800,                   // retry interval
 *         604800,                 // expire time
 *         86400                   // minimum TTL
 *       ]
 *     ]
 *   }
 * }
 * ```
 *
 * **TXT, NS, CNAME, PTR records:**
 * ```javascript
 * {
 *   "example.com": {
 *     "TXT": ["v=spf1 include:_spf.example.com ~all"],
 *     "NS": ["ns1.example.com", "ns2.example.com"],
 *     "CNAME": ["alias.example.com"]
 *   }
 * }
 * ```
 *
 * **Error responses:**
 * ```javascript
 * {
 *   "nonexistent.example.com": {
 *     "rcode": "NXDOMAIN"
 *   }
 * }
 * ```
 *
 * ## Examples
 *
 * Basic A record lookup:
 *
 * ```javascript
 * import { query } from 'resolv';
 *
 * const result = query(['example.com']);
 * print(result, "\n");
 * // {
 * //   "example.com": {
 * //     "A": ["192.0.2.1"],
 * //     "AAAA": ["2001:db8::1"]
 * //   }
 * // }
 * ```
 *
 * Specific record type query:
 *
 * ```javascript
 * const mxRecords = query(['example.com'], { type: ['MX'] });
 * print(mxRecords, "\n");
 * // {
 * //   "example.com": {
 * //     "MX": [[10, "mail.example.com"]]
 * //   }
 * // }
 * ```
 *
 * Multiple domains and types:
 *
 * ```javascript
 * const results = query(
 *   ['example.com', 'google.com'],
 *   {
 *     type: ['A', 'MX'],
 *     timeout: 10000,
 *     nameserver: ['8.8.8.8', '1.1.1.1']
 *   }
 * );
 * ```
 *
 * Reverse DNS lookup:
 *
 * ```javascript
 * const ptrResult = query(['192.0.2.1'], { type: ['PTR'] });
 * print(ptrResult, "\n");
 * // {
 * //   "1.2.0.192.in-addr.arpa": {
 * //     "PTR": ["example.com"]
 * //   }
 * // }
 * ```
 *
 * @module resolv
 */
export const resolvMod = assign(errorCleanify(resolv), {
  flatry: <RetVal>(cb: () => RetVal): Result<RetVal> => {
    clearErrors(resolv.error)

    try {
      const res = cb()
      if (isNonNullable(res)) return ok(res)

      const err = createError(resolv.error())
      return err ? fail(err) : ok(res)
    } catch (err) {
      return fail(Error(err, { cause: createError(resolv.error()) }))
    }
  },
})

export { resolvMod as resolv }
