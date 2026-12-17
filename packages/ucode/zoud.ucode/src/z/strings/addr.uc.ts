/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import {
  isCidr,
  isCidr4Like,
  isCidr6Like,
  isHostname,
  isHostnamePort,
  isIp,
  isIp4Like,
  isIp4Prefix,
  isIp4RangeLike,
  isIp6Like,
  isIp6Prefix,
  isIp6RangeLike,
  isIpPrefix,
  isIpRange,
  isPort,
  isPortRange,
  isSockAddr,
  isSockAddr4Like,
  isSockAddr6Like,
} from 'address.ucode'
import { isString } from 'loudash.ucode'
import { custom } from '../custom.uc.ts'

declare module 'zoud.ucode' {
  interface ZoudIssues {
    PORT_INVALID: null
    PORT_RANGE_INVALID: null
    HOSTNAME_INVALID: null
    HOSTNAME_PORT_INVALID: null
    IP_INVALID: null
    IP4_INVALID: null
    IP6_INVALID: null
    IP_PREFIX_INVALID: null
    IP4_PREFIX_INVALID: null
    IP6_PREFIX_INVALID: null
    IP_RANGE_INVALID: null
    IP4_RANGE_INVALID: null
    IP6_RANGE_INVALID: null
    SOCKADDR_INVALID: null
    SOCKADDR4_INVALID: null
    SOCKADDR6_INVALID: null
    CIDR_INVALID: null
    CIDR4_INVALID: null
    CIDR6_INVALID: null
  }
}

/* @__NO_SIDE_EFFECTS__ */
export const port = () => custom(isPort, 'PORT_INVALID')
/* @__NO_SIDE_EFFECTS__ */
export const portRange = () => custom((arg) => isString(arg) && isPortRange(arg), 'PORT_RANGE_INVALID')

/* @__NO_SIDE_EFFECTS__ */
export const hostname = () => custom(isHostname, 'HOSTNAME_INVALID')
/* @__NO_SIDE_EFFECTS__ */
export const hostnamePort = () => custom((arg) => isString(arg) && isHostnamePort(arg), 'HOSTNAME_INVALID')

/* @__NO_SIDE_EFFECTS__ */
export const ip = () => custom((arg) => isString(arg) && isIp(arg), 'IP_INVALID')
/* @__NO_SIDE_EFFECTS__ */
export const ipv4 = () => custom((arg) => isString(arg) && isIp(arg) && isIp4Like(arg), 'IP4_INVALID')
/* @__NO_SIDE_EFFECTS__ */
export const ipv6 = () => custom((arg) => isString(arg) && isIp(arg) && isIp6Like(arg), 'IP6_INVALID')

/* @__NO_SIDE_EFFECTS__ */
export const ipPrefix = () => custom(isIpPrefix, 'IP_PREFIX_INVALID')
/* @__NO_SIDE_EFFECTS__ */
export const ipv4Prefix = () => custom(isIp4Prefix, 'IP4_PREFIX_INVALID')
/* @__NO_SIDE_EFFECTS__ */
export const ipv6Prefix = () => custom(isIp6Prefix, 'IP6_PREFIX_INVALID')

/* @__NO_SIDE_EFFECTS__ */
export const ipRange = () => custom(isIpRange, 'IP_RANGE_INVALID')
/* @__NO_SIDE_EFFECTS__ */
export const ipv4Range = () => custom((arg) => isIpRange(arg) && isIp4RangeLike(arg), 'IP4_RANGE_INVALID')
/* @__NO_SIDE_EFFECTS__ */
export const ipv6Range = () => custom((arg) => isIpRange(arg) && isIp6RangeLike(arg), 'IP6_RANGE_INVALID')

/* @__NO_SIDE_EFFECTS__ */
export const sockaddr = () => custom((arg) => isString(arg) && isSockAddr(arg), 'SOCKADDR_INVALID')
/* @__NO_SIDE_EFFECTS__ */
export const sockaddrv4 = () => custom((arg) => isString(arg) && isSockAddr(arg) && isSockAddr4Like(arg), 'SOCKADDR4_INVALID')
/* @__NO_SIDE_EFFECTS__ */
export const sockaddrv6 = () => custom((arg) => isString(arg) && isSockAddr(arg) && isSockAddr6Like(arg), 'SOCKADDR6_INVALID')

/* @__NO_SIDE_EFFECTS__ */
export const cidr = () => custom((arg) => isString(arg) && isCidr(arg), 'CIDR_INVALID')
/* @__NO_SIDE_EFFECTS__ */
export const cidrv4 = () => custom((arg) => isString(arg) && isCidr(arg) && isCidr4Like(arg), 'CIDR4_INVALID')
/* @__NO_SIDE_EFFECTS__ */
export const cidrv6 = () => custom((arg) => isString(arg) && isCidr(arg) && isCidr6Like(arg), 'CIDR6_INVALID')
