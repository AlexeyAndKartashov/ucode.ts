/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import type { TProcdJsonScript, TProcdTrigger, TProcdTriggerEventNamesWildcard } from '@types-ubus/procd/service'
import type { MatchStringByWildcard, Maybe, MaybeArray } from 'loudash.ucode/types'
import { forEach, isArray, isNonNullable, isString, parseInt, startsWith, toArray } from 'loudash.ucode'
import { uci } from 'ucode-mod/uci'

const PROCD_RELOAD_DELAY = parseInt(getenv('PROCD_RELOAD_DELAY') ?? 0) || 1000

export function procdTrigger<const E extends TProcdTriggerEventNamesWildcard>(
  eventName: E,
  jsonScript: TProcdJsonScript<E>,
  timeout?: number,
): TProcdTrigger<E> {
  return [eventName, jsonScript, timeout ?? PROCD_RELOAD_DELAY]
}

export function procdRawTrigger<const E extends TProcdTriggerEventNamesWildcard>(
  eventName: E,
  command: MaybeArray<string>,
  timeout?: number,
): TProcdTrigger<E> {
  return procdTrigger(eventName, ['run_script', ...toArray(command)], timeout ?? PROCD_RELOAD_DELAY)
}

export function procdReloadCmd(reloadServiceName: ISystem['services'], reloadCmdArgv?: MaybeArray<string>): string[] {
  return [`/etc/init.d/${reloadServiceName}`, 'reload', ...filter(toArray(reloadCmdArgv), isNonNullable)]
}

export function procdRestartCmd(restartServiceName: ISystem['services'], reloadCmdArgv?: MaybeArray<string>): string[] {
  return [`/etc/init.d/${restartServiceName}`, 'restart', ...filter(toArray(reloadCmdArgv), isNonNullable)]
}

type TInterfaceEventNamesWildcard = MatchStringByWildcard<TProcdTriggerEventNamesWildcard, 'interface.*'>

export function procdTriggerByInterface<InterfaceEvent extends TInterfaceEventNamesWildcard>(
  eventName: InterfaceEvent,
  iface: ISystem['interfaces'],
  command: MaybeArray<string>,
  timeout?: number,
): TProcdTrigger<InterfaceEvent> {
  return procdTrigger(
    eventName as TInterfaceEventNamesWildcard,
    ['if', ['eq', 'interface', iface], ['run_script', ...toArray(command)]],
    timeout,
  ) as TProcdTrigger<InterfaceEvent>
}

export function procdReloadTriggerByInterface(
  reloadServiceName: ISystem['services'],
  iface: ISystem['interfaces'],
  reloadCmdArgv?: MaybeArray<string>,
): TProcdTrigger<'interface.*'> {
  return procdTriggerByInterface('interface.*', iface, procdReloadCmd(reloadServiceName, reloadCmdArgv))
}

export function procdTriggerByData(
  dataServiceName: keyof IUbusProcdServiceData,
  command: MaybeArray<string>,
  timeout?: number,
): TProcdTrigger<'service.data.update'> {
  return procdTrigger('service.data.update', ['if', ['eq', 'name', dataServiceName], ['run_script', ...toArray(command)]], timeout)
}

export function procdReloadTriggerByData(
  reloadServiceName: ISystem['services'],
  dataServiceName: keyof IUbusProcdServiceData,
  reloadCmdArgv?: MaybeArray<string>,
): TProcdTrigger<'service.data.update'> {
  return procdTriggerByData(dataServiceName, procdReloadCmd(reloadServiceName, reloadCmdArgv))
}

export function procdTriggerByConfig(
  serviceName: ISystem['services'],
  command: MaybeArray<string>,
  timeout?: number,
): TProcdTrigger<'config.change'> {
  return procdTrigger('config.change', ['if', ['eq', 'package', serviceName], ['run_script', ...toArray(command)]], timeout)
}

export function procdReloadTriggerByConfig(
  reloadServiceName: ISystem['services'],
  serviceName: ISystem['services'],
  reloadCmdArgv?: MaybeArray<string>,
): TProcdTrigger<'config.change'>
export function procdReloadTriggerByConfig(
  reloadServiceName: ISystem['services'],
  serviceName: ISystem['services'][],
  reloadCmdArgv?: MaybeArray<string>,
): TProcdTrigger<'config.change'>[]
export function procdReloadTriggerByConfig(
  reloadServiceName: ISystem['services'],
  serviceName: MaybeArray<ISystem['services']>,
  reloadCmdArgv?: MaybeArray<string>,
): MaybeArray<TProcdTrigger<'config.change'>> {
  const triggers = map(toArray(serviceName), (name) => procdTriggerByConfig(name, procdReloadCmd(reloadServiceName, reloadCmdArgv)))

  return isArray(serviceName) ? triggers : triggers[0]!
}

type TMountEventNamesWildcard = MatchStringByWildcard<TProcdTriggerEventNamesWildcard, 'mount.*'>

export function procdTriggerByMount<MountEvent extends TMountEventNamesWildcard>(
  eventName: MountEvent,
  target: MaybeArray<string>,
  command: MaybeArray<string>,
  timeout?: number,
): TProcdTrigger<MountEvent> {
  const targets = filter(
    map(toArray(target), (item) => trim(item)),
    isNonNullable,
  )

  assert(!!length(targets), '`target` required')

  return procdTrigger(
    eventName as TMountEventNamesWildcard,
    ['if', ['eq', 'device', targets], ['run_script', ...toArray(command)]],
    timeout,
  ) as TProcdTrigger<MountEvent>
}

function procdGetMountpoints(paths: MaybeArray<string>): string[] {
  const result: string[] = []

  const cursor = uci.cursor()

  forEach(toArray(paths), (p) => {
    const path = `${rtrim(p, '/')}/`

    cursor?.foreach('fstab', 'mount', (section) => {
      const t = isString(section['target']) ? section['target'] : null
      if (!t) return

      const mountTarget = `${rtrim(t, '/')}/`

      if (startsWith(path, mountTarget)) {
        push(result, rtrim(mountTarget, '/'))
      }
    })
  })

  return uniq(result)
}

export function procdRestartTriggerByMount(
  restartServiceName: ISystem['services'],
  path: MaybeArray<string>,
  restartCmdArgv?: MaybeArray<string>,
): Maybe<TProcdTrigger<'mount.add'>> {
  const mountpoints = procdGetMountpoints(path)

  // prettier-ignore
  return length(mountpoints)
    ? procdTriggerByMount('mount.add', mountpoints, procdRestartCmd(restartServiceName, restartCmdArgv))
    : null
}

export function procdReloadTriggerByMount(
  reloadServiceName: ISystem['services'],
  path: MaybeArray<string>,
  reloadCmdArgv?: MaybeArray<string>,
): Maybe<TProcdTrigger<'mount.add'>> {
  const mountpoints = procdGetMountpoints(path)

  // prettier-ignore
  return length(mountpoints)
    ? procdTriggerByMount('mount.add', mountpoints, procdReloadCmd(reloadServiceName, reloadCmdArgv))
    : null
}
