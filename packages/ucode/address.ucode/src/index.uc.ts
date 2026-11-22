/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

export * from './base/ip.uc.ts'
export * from './base/ipPrefix.uc.ts'
export * from './base/ipRange.uc.ts'
export * from './base/port.uc.ts'
export * from './base/portRange.uc.ts'
export * from './base/sockAddr.uc.ts'
export * from './base/hostname.uc.ts'
export * from './base/hostnamePort.uc.ts'
export * from './base/cidr.uc.ts'

export * from './utils/ip.uc.ts'
export * from './utils/cidr.uc.ts'

export { decodeURI, decodeURIComponent, encodeURI, encodeURIComponent } from './url/encode-decode.uc.ts'
export { newURLSearchParams, type URLSearchParams } from './url/URLSearchParams.uc.ts'
export { newURL, isURL, isUrl, URL, type Url } from './url/URL.uc.ts'
