/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import { filterObject } from 'loudash.ucode'
import { SIG, type TSignalArg, sigCode } from 'system.ucode'
import { ubus } from 'ucode-mod/ubus'

export function procdSetConfigChanged(packageName: ISystem['packages']): void {
  const [err] = ubus.flatry(() =>
    ubus.connect()?.call('service', 'event', {
      type: 'config.change',
      data: { package: packageName },
    }),
  )

  if (err) die(err)
}

export function procdGetStatus(
  serviceName: ISystem['services'],
  instanceName?: ISystem['serviceInstances'] | null,
): { status: string; exitCode: number } {
  const [err, res] = ubus.flatry(() =>
    ubus.connect()?.call('service', 'list', {
      name: serviceName,
    }),
  )

  if (err) die(err)

  let status: string
  let exitCode: number

  const data = res?.[serviceName]
  if (!data) {
    status = 'inactive'
    exitCode = 3
  } else if (!length(data.instances ?? {}) && !instanceName) {
    status = 'active with no instances'
    exitCode = 0
  } else {
    // prettier-ignore
    const instances = instanceName
      ? filterObject(data.instances ?? {}, key => key === instanceName)
      : data.instances ?? {}

    let total = 0
    let running = 0
    let stopped = 0

    for (const name in instances) {
      const instance = instances[name]
      if (!instance) continue

      total += 1

      if (instance.running) {
        running += 1
      } else {
        stopped += 1
      }
    }

    if (total) {
      if (running && !stopped) {
        status = 'running'
        exitCode = 0
      } else if (running) {
        status = `running (${running}/${total})`
        exitCode = 0
      } else {
        status = 'not running'
        exitCode = 5
      }
    } else {
      status = `unknown instance ${instanceName}`
      exitCode = 4
    }
  }

  return { status, exitCode }
}

export function procdGetRunning(serviceName: ISystem['services'], instanceName?: ISystem['serviceInstances'] | null): boolean {
  const [err, res] = ubus.flatry(() =>
    ubus.connect()?.call('service', 'list', {
      name: serviceName,
    }),
  )

  if (err) die(err)

  const serviceData = res?.[serviceName]
  const instances = serviceData?.instances ?? {}

  instanceName = instanceName ? instanceName : keys(instances)[0]

  return !!instanceName && !!instances[instanceName]?.running
}

export function procdSendSignal(
  service: ISystem['services'],
  instance?: ISystem['serviceInstances'] | null,
  signal: TSignalArg = SIG.HUP,
): void {
  const [err] = ubus.flatry(() =>
    ubus.connect()?.call('service', 'signal', {
      name: service,
      instance,
      signal: signal ? sigCode(signal) : null,
    }),
  )

  if (err) die(err)
}

export function procdSendKill(service: ISystem['services'], instance?: ISystem['serviceInstances'] | null): void {
  const [err] = ubus.flatry(() =>
    ubus.connect()?.call('service', 'delete', {
      name: service,
      instance,
    }),
  )

  if (err) die(err)
}
