import type { MaybeArray, Maybe, MatchStringByWildcard } from '@ucode-ts/types'
import type {
  TProcdTrigger,
  TProcdTriggerEventNamesWildcard,
  TProcdJsonScript,
  TServiceInstanceConfig,
  TServiceConfig,
  TServiceRespawnConfig,
} from '@types-ubus/procd/service'
import {
  isArray,
  flatten,
  isNonNullable,
  forEach,
  forEachObject,
  startsWith,
  isNullable,
  isString,
  parseInt,
  flow,
  parseBoolean,
  entries,
} from 'ucode-lib-loudash'
import { createFlatry } from 'ucode-lib-flatry'
import { getSignalNum, type TSignal } from 'ucode-lib-sysutils'
import * as ubus from 'ubus'
import * as uci from 'uci'

const flatryUbus = createFlatry(ubus.error)
const flatryUci = createFlatry(uci.error)

export { uciLoadValidate } from './validation.uc.ts'

// # procd API:
// #
// # procd_open_service(name, [script]):
// #   Initialize a new procd command message containing a service with one or more instances
// #
// # procd_close_service()
// #   Send the command message for the service
// #
// # procd_open_instance([name]):
// #   Add an instance to the service described by the previous procd_open_service call
// #
// # procd_set_param(type, [value...])
// #   Available types:
// #     command: command line (array).
// #     respawn info: array with 3 values $fail_threshold $restart_timeout $max_fail
// #     env: environment variable (passed to the process)
// #     data: arbitrary name/value pairs for detecting config changes (table)
// #     file: configuration files (array)
// #     netdev: bound network device (detects ifindex changes)
// #     limits: resource limits (passed to the process)
// #     user: $username to run service as
// #     group: $groupname to run service as
// #     pidfile: file name to write pid into
// #     stdout: boolean whether to redirect commands stdout to syslog (default: 0)
// #     stderr: boolean whether to redirect commands stderr to syslog (default: 0)
// #     facility: syslog facility used when logging to syslog (default: daemon)
// #
// #   No space separation is done for arrays/tables - use one function argument per command line argument
// #
// # procd_close_instance():
// #   Complete the instance being prepared
// #
// # procd_running(service, [instance]):
// #   Checks if service/instance is currently running
// #
// # procd_kill(service, [instance]):
// #   Kill a service instance (or all instances)
// #
// # procd_send_signal(service, [instance], [signal])
// #   Send a signal to a service instance (or all instances)
// #

// procd_lock() {
// 	local basescript=$(readlink "$initscript")
// 	local service_name="$(basename ${basescript:-$initscript})"

// 	flock -n 1000 &> /dev/null
// 	if [ "$?" != "0" ]; then
// 		exec 1000>"$IPKG_INSTROOT/var/lock/procd_${service_name}.lock"
// 		flock 1000
// 		if [ "$?" != "0" ]; then
// 			logger "warning: procd flock for $service_name failed"
// 		fi
// 	fi
// }

// todo Проверить наличие существующей блокировки:
// const { code } = exec("flock -n /var/lock/procd_my_app.lock -c 'true'")
// const isLocked = code !== 0

const PROCD_RELOAD_DELAY = parseInt(getenv('PROCD_RELOAD_DELAY') ?? 0) || 1000
const TRACE_SYSCALLS = parseBoolean(getenv('TRACE_SYSCALLS'))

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
  return procdTrigger(eventName, ['run_script', ...flatten([command])], timeout ?? PROCD_RELOAD_DELAY)
}

export function procdReloadCmd(reloadServiceName: ISystem['services'], reloadCmdArgv?: MaybeArray<string>): string[] {
  return [`/etc/init.d/${reloadServiceName} reload`, ...filter(flatten([reloadCmdArgv]), isNonNullable)]
}

export function procdRestartCmd(restartServiceName: ISystem['services'], reloadCmdArgv?: MaybeArray<string>): string[] {
  return [`/etc/init.d/${restartServiceName} restart`, ...filter(flatten([reloadCmdArgv]), isNonNullable)]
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
    ['if', ['eq', 'interface', iface], ['run_script', ...flatten([command])]],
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
  return procdTrigger('service.data.update', ['if', ['eq', 'name', dataServiceName], ['run_script', ...flatten([command])]], timeout)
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
  return procdTrigger('config.change', ['if', ['eq', 'package', serviceName], ['run_script', ...flatten([command])]], timeout)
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
  if (isArray(serviceName)) {
    return map(serviceName, (name) => procdTriggerByConfig(name, procdReloadCmd(reloadServiceName, reloadCmdArgv)))
  }

  return procdTriggerByConfig(serviceName, procdReloadCmd(reloadServiceName, reloadCmdArgv))
}

export function procdMdnsService(serviceName: string, proto: string, port: number, ...txt: string[]): IUbusProcdServiceData['mdns'] {
  return {
    [`${serviceName}_${proto}`]: {
      service: `_${serviceName}._${proto}.local`,
      port,
      txt: flow(
        () => map(txt, (t) => trim(t)),
        (_) => filter(_, isNonNullable),
      )(),
    },
  }
}

export function procdMdns(serviceName: string, proto: string, port: number, ...txt: string[]): Pick<IUbusProcdServiceData, 'mdns'> {
  return {
    mdns: procdMdnsService(serviceName, proto, port, ...txt),
  }
}

export function procdSetConfigChanged(packageName: ISystem['packages']): void {
  const [isError, res] = flatryUbus(() =>
    ubus.connect().call('service', 'event', {
      type: 'config.change',
      data: { package: packageName },
    } as const),
  )

  if (isError) die(res)
}

type TProcdServiceStatus = {
  running: boolean
  stopped: number
  total: number
  instances: Record<ISystem['serviceInstances'], boolean>
}

export function procdStatus(service: ISystem['services']): TProcdServiceStatus {
  const status: TProcdServiceStatus = {
    running: false,
    stopped: 0,
    total: 0,
    instances: {},
  }

  const [isError, res] = flatryUbus(() =>
    ubus.connect().call('service', 'list', {
      name: service,
    }),
  )

  if (isError) die(res)

  const serviceData = res[service]
  if (!serviceData) {
    return status
  }

  forEachObject(serviceData.instances ?? {}, (key, value) => {
    const { running } = value

    status.instances[key] = running
    status.total += 1
    if (!running) {
      status.stopped += 1
    }
  })

  if (!status.total || status.total !== status.stopped) {
    status.running = true
  }

  return status
}

export function procdRunning(service: ISystem['services'], instance?: ISystem['serviceInstances']): boolean {
  const status = procdStatus(service)

  return instance ? !!status.instances[instance] : status.running

  // const [isError, res] = flatryUbus(() =>
  //   ubus.connect().call('service', 'list', {
  //     name: service,
  //   }),
  // )

  // if (isError) die(res)

  // const data = res[service]
  // if (!data?.instances) {
  //   return false
  // }

  // const instanceName = !instance || instance === '*' ? keys(data.instances)[0] : instance
  // if (!instanceName) {
  //   return false
  // }

  // return !!data.instances[instanceName]?.running
}

export function procdSendSignal(service: ISystem['services'], instance?: ISystem['serviceInstances'], signal?: TSignal): boolean {
  const [isError] = flatryUbus(() =>
    ubus.connect().call('service', 'signal', {
      name: service,
      instance,
      signal: signal ? getSignalNum(signal) : null,
    }),
  )

  return !isError
}

export function procdKill(service: ISystem['services'], instance?: ISystem['serviceInstances']): void {
  const [isError, res] = flatryUbus(() =>
    ubus.connect().call('service', 'delete', {
      name: service,
      instance,
    }),
  )

  if (isError) die(res)
}

type TMountEventNamesWildcard = MatchStringByWildcard<TProcdTriggerEventNamesWildcard, 'mount.*'>

export function procdTriggerByMount<MountEvent extends TMountEventNamesWildcard>(
  eventName: MountEvent,
  target: MaybeArray<string>,
  command: MaybeArray<string>,
  timeout?: number,
): TProcdTrigger<MountEvent> {
  const targets = flow(
    () => flatten([target]),
    (_) => map(_, (item) => trim(item)),
    (_) => filter(_, isNonNullable),
  )()

  assert(!!length(targets), `'target' required`)

  return procdTrigger(
    eventName as TMountEventNamesWildcard,
    ['if', ['eq', 'device', targets], ['run_script', ...flatten([command])]],
    timeout,
  ) as TProcdTrigger<MountEvent>
}

function procdGetMountpoints(paths: MaybeArray<string>): string[] {
  const result: string[] = []

  const [isError, res] = flatryUci(() => {
    const cursor = uci.cursor()

    forEach(flatten([paths]), (p) => {
      const path = `${rtrim(p, '/')}/`

      cursor.foreach('fstab', 'mount', (section) => {
        const t = isString(section['target']) ? section['target'] : null
        if (!t) return

        const mountTarget = `${rtrim(t, '/')}/`

        if (startsWith(path, mountTarget)) {
          push(result, rtrim(mountTarget, '/'))
        }
      })
    })
  })

  if (isError) die(res)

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
    ? procdTriggerByMount('mount.add', procdGetMountpoints(path), procdReloadCmd(reloadServiceName, reloadCmdArgv))
    : null
}

export function procdInstance<T extends TServiceInstanceConfig>(config: T): T {
  return config
}

type TServiceConfigCustom = Omit<TServiceConfig, 'instances'> & {
  instances?: TServiceConfig['instances'] | TServiceInstanceConfig[]
}

export function procdService<T extends TServiceConfigCustom>({ instances: rawInstances, ...config }: T): TServiceConfig {
  let instances: NonNullable<TServiceConfig['instances']> = {}

  if (isArray(rawInstances)) {
    // fill empty names
    const key = 'instance'
    forEach(rawInstances, (instance, idx) => {
      const instanceName: ISystem['serviceInstances'] = `${key}${idx + 1}`

      instances[instanceName] = instance
    })
  } else {
    instances = rawInstances ?? {}
  }

  const [isError, res] = flatryUci(() => {
    const cursor = uci.cursor()

    return map(
      entries({
        respawn_threshold: 3600,
        respawn_timeout: 5,
        respawn_retry: 5,
      }),
      ([key, def]) => {
        const val = cursor.get_first('system', 'service', key)
        return isString(val) ? parseInt(val) : def
      },
    ) as TServiceRespawnConfig
  })

  if (isError) die(res)

  const respawnDefault = res

  forEachObject(instances, (_, instance) => {
    // set 'trace' if 'TRACE_SYSCALLS' env present
    if (TRACE_SYSCALLS && isNullable(instance.trace) && isNullable(instance.jail) && isNullable(instance.seccomp)) {
      instance.trace = true
    }

    // fill empty respawn-values
    if (!instance.respawn) {
      instance.respawn = respawnDefault
    }
  })

  return { ...config, instances }
}
