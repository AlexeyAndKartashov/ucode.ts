import * as ubus from 'ubus'
import { flatryUbus } from 'ucode-lib-flatry/ubus'
import { filterObject } from 'ucode-lib-loudash'
import { type TSignal, getSignalNum } from 'ucode-lib-sys'

export function procdSetConfigChanged(packageName: ISystem['packages']): void {
  const [isError, res] = flatryUbus(() =>
    ubus.connect()?.call('service', 'event', {
      type: 'config.change',
      data: { package: packageName },
    }),
  )

  if (isError) die(res)
}

export function procdGetStatus(
  serviceName: ISystem['services'],
  instanceName?: ISystem['serviceInstances'],
): { status: string; exitCode: number } {
  const [isError, res] = flatryUbus(() =>
    ubus.connect()?.call('service', 'list', {
      name: serviceName,
    }),
  )

  if (isError) die(res)

  let status: string
  let exitCode = 0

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

export function procdGetRunning(serviceName: ISystem['services'], instanceName?: ISystem['serviceInstances']): boolean {
  const [isError, res] = flatryUbus(() =>
    ubus.connect()?.call('service', 'list', {
      name: serviceName,
    }),
  )

  if (isError) die(res)

  const serviceData = res?.[serviceName]
  const instances = serviceData?.instances ?? {}

  instanceName = instanceName ? instanceName : keys(instances)[0]

  return !!instanceName && !!instances[instanceName]?.running
}

export function procdSendSignal(service: ISystem['services'], instance?: ISystem['serviceInstances'], signal: TSignal = 'SIGHUP'): void {
  const [isError, res] = flatryUbus(() =>
    ubus.connect()?.call('service', 'signal', {
      name: service,
      instance,
      signal: signal ? getSignalNum(signal) : null,
    }),
  )

  if (isError) die(res)
}

export function procdSendKill(service: ISystem['services'], instance?: ISystem['serviceInstances']): void {
  const [isError, res] = flatryUbus(() =>
    ubus.connect()?.call('service', 'delete', {
      name: service,
      instance,
    }),
  )

  if (isError) die(res)
}
