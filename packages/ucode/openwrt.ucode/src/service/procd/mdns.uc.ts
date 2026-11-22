/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isNonEmpty } from 'loudash.ucode'

export function procdMdnsService(serviceName: string, proto: string, port: number, ...txt: string[]): IUbusProcdServiceData['mdns'] {
  return {
    [`${serviceName}_${proto}`]: {
      service: `_${serviceName}._${proto}.local`,
      port,
      txt: filter(
        map(txt, (t) => trim(t)),
        isNonEmpty,
      ),
    },
  }
}

export function procdMdns(serviceName: string, proto: string, port: number, ...txt: string[]): Pick<IUbusProcdServiceData, 'mdns'> {
  return {
    mdns: procdMdnsService(serviceName, proto, port, ...txt),
  }
}
