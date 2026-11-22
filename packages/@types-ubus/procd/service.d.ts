/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/// <reference types="@types-owrt/owrt" />
/// <reference path="./globals.d.ts" />
import type {
  Expects,
  ExplicitKeys,
  IsExtends,
  LiteralUnion,
  MatchStringByWildcard,
  PartialNullable,
  PartialNullableDeep,
  Prettify,
  Pretty,
  StringWithWildcardVariants,
  TUnknownObject,
  UnionToIntersection,
} from '@aak-core/types'
import type { TJsonScript } from '@types-owrt/libubox20240329/json-script'
import type { TSignalCode } from '@types-owrt/owrt/types'
import type { DeclareHandler, NormalizeHandlerArgs, TUnknownArgs } from '@types-ubus/ubus/types'

export interface IUbusMethodsService {
  /**
   * https://git.openwrt.org/?p=project/procd.git;a=blob;f=service/service.c;h=831f075a33f0f3387cde258ad6e36b8125bafcaf;hb=HEAD#l1065
   *
   * https://git.openwrt.org/?p=project/procd.git;a=blob;f=service/instance.c;h=b611c0f68b04c7bc66f029947ff34c4e745abf05;hb=HEAD
   */
  service: {
    set: DeclareHandler<TProcdServiceConfig, null>

    add: DeclareHandler<TProcdServiceConfig, null>

    list: DeclareHandler<
      {
        name?: ISystem['services']
        verbose?: boolean
      },
      { [serviceName: ISystem['services']]: TUbusServiceDump }
    >

    delete: DeclareHandler<
      {
        name: ISystem['services']
        instance?: ISystem['serviceInstances']
      },
      null
    >

    signal: DeclareHandler<
      {
        name: ISystem['services']
        instance?: ISystem['serviceInstances']
        /** @default 1 (SIGHUP) */
        signal?: TSignalCode
      },
      null
    >

    /** `vlist_update(&s->instances)` */
    update_start: DeclareHandler<
      {
        [name: ISystem['services']]: string
      },
      null
    >

    /** `vlist_flush(&s->instances)` */
    update_complete: DeclareHandler<
      {
        [name: ISystem['services']]: string
      },
      null
    >

    /**
     * It's possible to extends events list (with data) by extends global `IUbusProcdServiceEvents` interface
     */
    event: TUbusMethodServiceEventMethods

    /** Dump validate rules */
    validate: DeclareHandler<
      {
        package: ISystem['packages']
        type: string
      },
      {
        [package in ISystem['packages']]: {
          [type: string]: TUbusServiceValidateRules
        }
      }
    >

    get_data: DeclareHandler<
      {
        name?: ISystem['services']
        instance?: ISystem['serviceInstances']
        type?: string
      },
      {
        [service: ISystem['services']]: {
          /** '*' if data set to service directly */
          [instance: ISystem['serviceInstances']]: IUbusProcdServiceData
        }
      }
    >

    /** todo: unexists in 24.10 */
    set_data: DeclareHandler<
      {
        name: ISystem['services']
        instance?: ISystem['serviceInstances']
        data: IUbusProcdServiceData
      },
      null
    >

    /** start or stop service instances */
    state: DeclareHandler<
      {
        name: ISystem['services']
        spawn: boolean
      },
      null
    >

    watchdog: DeclareHandler<
      {
        name: ISystem['services']
        instance: ISystem['serviceInstances']
        mode?: TProcdServiceWatchdogMode
        timeout?: number
      },
      {
        name: ISystem['services']
        instance: ISystem['serviceInstances']
        mode: TProcdServiceWatchdogMode
        timeout: number
      }
    >
  }
}

export interface IUbusNotificationsService {
  /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=service/service.c;h=831f075a33f0f3387cde258ad6e36b8125bafcaf;hb=HEAD#l759 */
  service: Prettify<
    // prettier-ignore
    & {
      // notifications from service events
      [K in keyof IUbusProcdServiceEvents]: DeclareHandler<IUbusProcdServiceEvents[K], null>
    }
    & {
      /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=service/service.c;h=831f075a33f0f3387cde258ad6e36b8125bafcaf;hb=HEAD#l783 */
      'event.trigger': DeclareHandler<TUbusMethodServiceEventArgs, null>

      /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=service/service.c;h=831f075a33f0f3387cde258ad6e36b8125bafcaf;hb=HEAD#l477 */
      'service.start': DeclareHandler<{ service: ISystem['services'] }, null>

      /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=service/service.c;h=831f075a33f0f3387cde258ad6e36b8125bafcaf;hb=HEAD#l473 */
      'container.start': DeclareHandler<{ service: ISystem['services'] }, null>

      /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=service/service.c;h=831f075a33f0f3387cde258ad6e36b8125bafcaf;hb=HEAD#l1131 */
      'service.stop': DeclareHandler<{ service: ISystem['services'] }, null>

      /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=service/service.c;h=831f075a33f0f3387cde258ad6e36b8125bafcaf;hb=HEAD#l1128 */
      'container.stop': DeclareHandler<{ service: ISystem['services'] }, null>

      /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=service/instance.c;h=831f075a33f0f3387cde258ad6e36b8125bafcaf;hb=HEAD#l696 */
      'instance.start': DeclareHandler<{ service: ISystem['services']; instance: ISystem['serviceInstances'] }, null>

      /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=service/instance.c;h=831f075a33f0f3387cde258ad6e36b8125bafcaf;hb=HEAD#l847 */
      'instance.stop': DeclareHandler<{ service: ISystem['services']; instance: ISystem['serviceInstances'] }, null>

      /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=service/instance.c;h=831f075a33f0f3387cde258ad6e36b8125bafcaf;hb=HEAD#l867 */
      'instance.fail': DeclareHandler<{ service: ISystem['services']; instance: ISystem['serviceInstances'] }, null>

      /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=service/instance.c;h=831f075a33f0f3387cde258ad6e36b8125bafcaf;hb=HEAD#l1128 */
      'instance.respawn': DeclareHandler<{ service: ISystem['services']; instance: ISystem['serviceInstances'] }, null>
    }
  >
}

// prettier-ignore
type IUbusServiceEventsTest = Expects<
  keyof IUbusProcdServiceEvents extends infer EventName
  ? EventName extends keyof IUbusProcdServiceEvents
    ? IsExtends<IUbusProcdServiceEvents[EventName], TUnknownObject>
    : never
  : true
>

// prettier-ignore
export type TUbusMethodServiceEventArgs =
  keyof IUbusProcdServiceEvents extends infer K
    ? K extends keyof IUbusProcdServiceEvents
      ? {
          type: K
          data: IUbusProcdServiceEvents[K]
        }
      : never
    : never

// prettier-ignore
type BuildUbusMethodFromServiceEvents<T extends TUnknownArgs> = T extends any
  ? DeclareHandler<T, null>
  : never

export type TUbusMethodServiceEventMethods = BuildUbusMethodFromServiceEvents<TUbusMethodServiceEventArgs>

// prettier-ignore
export type TUbusServiceEventsFromUbusNotifications =
  Prettify<
    UnionToIntersection<
      ExplicitKeys<IUbusNotifications> extends infer ObjectName
        ? ObjectName extends keyof IUbusNotifications
          ? IUbusNotifications[ObjectName] extends infer ObjectNotifications
            ? {
                [K in keyof ObjectNotifications]:
                  ObjectNotifications[K] extends { args: infer Args }
                    ? NormalizeHandlerArgs<Args>
                    : never
              }
            : never
          : never
        : never
    >
  >

export interface TUbusServiceEventsInner {
  'service.data.update': {
    name: ISystem['services']
  }
  'instance.update': {}
}

export type TProcdTriggerEvents = Prettify<TUbusServiceEventsInner & IUbusProcdServiceEvents & TUbusServiceEventsFromUbusNotifications>

export type TProcdTrigger<EventName extends TProcdTriggerEventNamesWildcard = TProcdTriggerEventNamesWildcard> = [
  type: EventName,
  script: TProcdJsonScript<EventName>,
  timeout?: number,
]

export type TProcdTriggerEventNames = keyof TProcdTriggerEvents
export type TProcdTriggerEventNamesWildcard = StringWithWildcardVariants<TProcdTriggerEventNames>

// prettier-ignore
export type TProcdTriggerEventData<EventName extends TProcdTriggerEventNamesWildcard> =
  EventName extends any
    ? TProcdTriggerEvents[MatchStringByWildcard<TProcdTriggerEventNames, EventName>]
    : never

// prettier-ignore
export type TProcdTriggerEventDataKeys<EventName extends TProcdTriggerEventNamesWildcard> =
  EventName extends any
    ? ExplicitKeys<TProcdTriggerEventData<EventName>>
    : never

export type TProcdJsonScript<EventName extends TProcdTriggerEventNamesWildcard> = TJsonScript<
  ['run_script', ...command: string[]],
  TProcdTriggerEventDataKeys<EventName>
>

export type TUbusServiceDump = {
  /** on `verbose: true` */
  triggers?: TProcdTrigger[]
  /** on `verbose: true` */
  validate?: TUbusServiceValidate[]
  autostart?: false
  data?: IUbusProcdServiceData
  instances?: {
    [instanceName: ISystem['serviceInstances']]: TProcdServiceInstanceDump
  }
}

export type TUbusServiceValidate = {
  package: ISystem['packages']
  type: string
  rules: TUbusServiceValidateRules
}

/**
 *
 * @source
 *
 * https://git.openwrt.org/?p=project/ubox.git;a=blob;f=validate/validate.c;h=ffea1d521316829a0e774fbf106c29a6091488e2;hb=HEAD#l895
 *
 * https://git.openwrt.org/?p=project/ubox.git;a=blob;f=validate/cli.c;h=1fc7b08f8185d86743ddc9cbf1b21139f9980b58;hb=HEAD#l34
 *
 * @examples
 *
 * https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/base-files/files/etc/init.d/system#L8
 *
 * https://github.com/openwrt/packages/blob/openwrt-24.10/net/mbusd/files/mbusd.init#L44
 *
 * https://github.com/openwrt/packages/blob/openwrt-24.10/net/pbr/files/etc/init.d/pbr#L2436
 *
 * https://github.com/openwrt/packages/blob/openwrt-24.10/net/aria2/files/aria2.init#L86
 *
 * https://github.com/openwrt/packages/blob/openwrt-24.10/utils/rtty/files/rtty.init#L9
 *
 * https://github.com/openwrt/packages/blob/openwrt-24.10/net/ntpd/files/ntpd.init#L22
 *
 * https://github.com/openwrt/packages/blob/openwrt-24.10/net/addrwatch/files/addrwatch.init#L8
 */
export type TUbusServiceValidateRules = Record<string, string>

// prettier-ignore
export type TProcdServiceInstanceDump = Prettify<
  & Pick<
      IProcdServiceInstanceConfigBase,
      | 'env'
      | 'data'
      | 'limits'
      | 'netdev'
      | 'reload_signal'
      | 'capabilities'
      | 'pidfile'
      | 'user'
      | 'group'
      | 'extroot'
      | 'overlaydir'
      | 'tmpoverlaysize'
    >
  & {
    errors?: IProcdServiceInstanceConfigBase['error']
    /** on `verbose: true` */
    triggers?: IProcdServiceInstanceConfigBase['triggers']
    seccomp?: TProcdServiceInstanceConfig['seccomp']
    term_timeout: number
    trace?: true
    no_new_privs?: true
    respawn?: {
      threshold: number
      timeout: number
      retry: number
    }
    watchdog?: {
      mode: number
      timeout: number
    }
  }
  & (
      | {
          running: true
          pid: number
          exit_code?: undefined
        }
      | {
          running: false
          pid?: undefined
          exit_code: number
        }
    )
  & (
    | (
        & {
          command: string[]
          bundle?: undefined
          jail?: Pick<TProcdServiceInstanceConfigJail, 'name' | 'console' /*  | 'mount' | 'setns' */> &
            Pick<TProcdServiceInstanceConfigJail, 'hostname' | 'procfs' | 'sysfs' | 'ubus' | 'log' | 'ronly' | 'netns' | 'userns' | 'cgroupsns'>
          // https://github.com/openwrt/procd/pull/23
        }
        & Pick<TProcdServiceInstanceConfigJail, 'mount' | 'setns'>
      )
    | (
        & {
          command?: undefined
          bundle: string
          jail?: Pick<TProcdServiceInstanceConfigJail, 'name' | 'console' /*  | 'mount' | 'setns' */> &
            Pick<TProcdServiceInstanceConfigJail, 'pidfile' | 'immediately'>
          // https://github.com/openwrt/procd/pull/23
        }
        & Pick<TProcdServiceInstanceConfigJail, 'mount' | 'setns'>
      )
    )
>

export type TProcdServiceConfig = PartialNullable<{
  name: ISystem['services']
  // script?: string // not using
  /** `true` by default */
  autostart?: boolean
  triggers?: TProcdTrigger[]
  validate?: TUbusServiceValidate[]
  instances?: {
    [instanceName: ISystem['serviceInstances']]: TProcdServiceInstanceConfig
  }
  data?: IUbusProcdServiceData
}>

/**
 * @link https://openwrt.org/docs/guide-developer/procd-init-scripts#service_parameters
 */
// prettier-ignore
export type TProcdServiceInstanceConfig = PartialNullableDeep<
  & IProcdServiceInstanceConfigBase
  & (
    | {
        /**
         * Sets the command vector (`argv`) used to execute the process.
         *
         * Trigger restart if changed
         */
        command: string[]
        bundle?: undefined
      }
    | {
        command?: undefined
        /** Trigger restart if changed */
        bundle: string // for jail mode
      }
  )
  & (
    | {
        trace?: false
        /**
         * @link https://openwrt.org/docs/guide-developer/procd-init-scripts#service_jails
         *
         * Trigger restart if changed (set or unset)
         */
        jail?: TProcdServiceInstanceConfigJail
        /**
         * Specifies file path to read seccomp filter rules from, the file should be JSON formatted like the [seccomp object of the OCI run-time spec](https://github.com/opencontainers/runtime-spec/blob/master/config-linux.md#seccomp)
         *
         * Trigger restart if changed
         */
        seccomp?: string
      }
    | {
        /** Trigger restart if changed */
        trace: true
        jail?: undefined
        seccomp?: undefined
      }
  )
>

/**
 * @link https://openwrt.org/docs/guide-developer/procd-init-scripts#service_jails
 *
 */
export interface TProcdServiceInstanceConfigJail {
  /** Trigger restart if changed */
  name?: string
  /** Trigger restart if changed */
  hostname?: string
  /** Mount `/proc` in jail */
  procfs?: boolean
  /** Mount `/sys` in jail */
  sysfs?: boolean
  /** Allow jailed service to access ubus */
  ubus?: boolean
  /** Allow jailed service to access udebug */
  udebug?: boolean
  /** Allow jailed service to log to syslog */
  log?: boolean
  /** Re-mount jail rootfs read-only */
  ronly?: boolean
  /**
   * Values:
   * - '1' ('-w')
   * - any ('-r')
   *
   * Trigger restart if changed
   */
  mount?: {
    [path: string]: LiteralUnion<'1'>
  }
  /** Run jailed process in new network namespace */
  netns?: boolean
  /** Run jailed process in new user namespace */
  userns?: boolean
  /** Run jailed process in new cgroups namespace */
  cgroupsns?: boolean
  /** Set up console accessible with `ujail-console` */
  console?: boolean
  /** Do not fall back to run without jail in case jail could not be set up */
  requirejail?: boolean
  /** Trigger restart if changed */
  immediately?: boolean
  /** Trigger restart if changed */
  pidfile?: string
  /** Trigger restart if changed */
  setns?: Array<{
    pid: number
    namespaces: string[]
  }>
}

export interface IProcdServiceInstanceConfigBase {
  /**
   * Sets a number of environment variables in `key=value` notation exported to the spawned process.
   *
   * Trigger restart if changed
   */
  env?: Record<string, string>

  /**
   * Sets arbitrary user data in `key=value` notation to the ubus service state.
   *
   * This is mainly used to store additional meta data with spawned services, such as mDNS announcements or firewall rules which may be picked up by other services.
   *
   * Trigger `service.data.update` event if changed
   */
  data?: IUbusProcdServiceData

  /**
   * Passes a list of Linux network device names to procd to be monitored for changes.
   *
   * Upon starting a service, the interface index of each network device name is resolved and stored as part of procd's in-memory service state.
   * When a service reload request is processed and the interface index of any of the associated network devices changed or if the list itself changed,
   * the running service state is invalidated and procd will restart the associated process or deliver a UNIX signal to it, depending on how the service was set up.
   *
   * Trigger restart if changed
   */
  netdev?: string[]

  /**
   * Passes a list of file names to procd to be monitored for changes.
   *
   * Upon starting a service, the content of each passed file is checksummed and stored as part of procd's in-memory service state.
   * When a service reload request is processed and the checksum of one of the associated files changed, or the list of files itself changed,
   * the running service state is invalidated and procd will restart the associated process or deliver a UNIX signal to it, depending on how the service was set up.
   *
   * Trigger restart if changed
   */
  file?: string[]

  /**
   * @link https://openwrt.org/docs/guide-developer/procd-init-scripts#specifying_triggers
   */
  triggers?: TProcdTrigger[]

  /**
   * A series of three consecutive numbers which set the respawn `threshold`, the respawn `timeout` and the respawn `retry` respectively.
   *
   * The `timeout` specifies the amount of seconds to wait before a service restart attempt, the `retry` value controls how many restart attempts
   * will be made before a service is considered crashed and the `threshold` value in seconds controls the time frame in which the restart attempts
   * are counted towards the retry limit.
   *
   * For example a `threshold` of `300` with a `retry` value of `10` will cause procd to consider the service to be crashed if the associated UNIX process
   * terminated more than `10` times within a time frame of `5` minutes.
   * No further restart attempts will be made for such crashed services unless an explicit restart is performed.
   *
   * Setting the `retry` value to `0` will cause `procd` to try restarting the service indefinitely.
   *
   * Trigger restart if changed
   *
   * @default [3600, 5, 5]
   */
  respawn?: TProcdServiceRespawnConfig

  /**
   * Set the scheduling priority of the spawned process.
   *
   * Valid values range from `-20` (most favorable) to `19` (least favorable).
   *
   * Trigger restart if changed
   */
  nice?: number

  /**
   * Set ulimit values in `key=value` notation for the spawned process.
   *
   * Two numeric values, separated by blank space, are expected for `RLIMIT`: the first value represents the soft limit and the other the hard limit;
   * e.g.: `procd_set_param limits nofile="10000 20000"` the `unlimited` value can be used in cases where `ulimit -{parameter} unlimited` works, for example for the `core` parameter.
   *
   * Trigger restart if changed
   */
  limits?: Record<
    | 'as' // RLIMIT_AS
    | 'core' // RLIMIT_CORE
    | 'cpu' // RLIMIT_CPU
    | 'data' // RLIMIT_DATA
    | 'fsize' // RLIMIT_FSIZE
    | 'memlock' // RLIMIT_MEMLOCK
    | 'nofile' // RLIMIT_NOFILE
    | 'nproc' // RLIMIT_NPROC
    | 'rss' // RLIMIT_RSS
    | 'stack' // RLIMIT_STACK
    | 'nice' // RLIMIT_NICE
    | 'rtprio' // RLIMIT_RTPRIO
    | 'msgqueue' // RLIMIT_MSGQUEUE
    | 'sigpending', // RLIMIT_SIGPENDING
    `${number} ${number}` | 'unlimited'
  >

  /**
   * Passes a list of `ubus` namespaces to watch - `procd` will subcribe to each namespace and wait for incoming `ubus` events
   * which are then forwarded to registered JSON script triggers for evaluation.
   */
  watch?: Array<keyof IUbusNotifications>

  /**
   * Passes one or more free formed error strings to `procd`.
   *
   * The error strings are stored as part of the in-memory service state and are exposed verbatim in ubus for use by other tools.
   * This facility is mainly useful to allow init scripts to signal configuration errors or other transient issues preventing a successful start up.
   * If any error string is passed to `procd`, no attempt will be made to actually spawn the associated UNIX process of the service but the service instance itself is still registered in `procd`.
   *
   * Trigger restart if changed
   */
  error?: string[]

  /**
   * Specifies the name of the user to spawn the process as.
   *
   * `procd` will look up the given name in `/etc/passwd` and set the `effective uid` and `primary gid` of the spawned process accordingly.
   * If omitted, the process is spawned as `root` (uid `0`, gid `0`)
   *
   * Trigger restart if changed
   */
  user?: string

  /**
   * Specifies the name of the user's group to spawn the process as.
   *
   * `procd` will look up the given name in `/etc/group` and set the `effective gid` of the spawned process accordingly.
   * If omitted, the process is spawned as `user`'s `primary gid` (or gid `0` if `user` is omitted)
   *
   * Trigger restart if changed
   */
  group?: string

  /**
   * If set to `1`, instruct `procd` to relay the spawned process' `stdout` to the system log.
   *
   * The `stdout` will be fed line-wise to `syslog(3)` using the basename of the first command argument as identity, `LOG_INFO` as priority and `LOG_DAEMON` as facility.
   */
  stdout?: boolean

  /**
   * If set to `1`, instruct `procd` to relay the spawned process' `stderr` to the system log.
   *
   * The `stderr` will be fed line-wise to `syslog(3)` using the basename of the first command argument as identity, `LOG_ERR` as priority and `LOG_DAEMON` as facility.
   */
  stderr?: boolean

  /**
   * Instructs `ujail` to not allow privilege elevation.
   *
   * Sets the ujail `-c` parameter when `true`.
   *
   * Trigger restart if changed
   */
  no_new_privs?: boolean

  /**
   * Specifies file path to read capability set, the file should be JSON formatted like the [capabilities object of the OCI run-time spec](https://github.com/opencontainers/runtime-spec/blob/master/config.md#linux-process)
   *
   * Trigger restart if changed
   */
  capabilities?: string

  /**
   * Instructs `procd` to write the `PID` of the spawned process into the specified file path.
   *
   * While `procd` itself does not use or require `PID` files to track spawned processes, this option is useful for sitation
   * where knowledge of the `PID` is required, e.g. for monitoring or control client software.
   *
   * Trigger restart if changed
   */
  pidfile?: string

  /**
   * Instructs `procd` to handle process reloads by delivering a UNIX signal instead of terminating the running process and spawning it again.
   *
   * This is useful for programs that provide extensive native configuration reload handling which allows for updated configurations to be applied on the fly
   * without the need to restart the process.
   * Note that this parameter only makes sense in conjunction with fixed command lines.
   *
   * When a reload signal is specified, any updated command line will be ignored since the running process is retained and not executed again.
   *
   * Valid values for this parameter are UNIX signal names as listed by `kill -l`.
   *
   * Trigger restart if changed
   */
  reload_signal?: TSignalCode

  /**
   * Specifies the amount of seconds to wait for a clean process exit after delivering the `TERM` signal.
   *
   * If the process fails to completely exit within the specified time frame, the process is forcibly terminated using an uncatchable `KILL` signal.
   * Services with expensive shutdown operations, such as database systems, should set the term_timeout parameter to sufficiently large value.
   *
   * Trigger restart if changed
   *
   * @default 5 (seconds)
   */
  term_timeout?: number

  /** Trigger restart if changed */
  facility?:
    | 'auth' // LOG_AUTH
    | 'authpriv' // LOG_AUTHPRIV
    | 'cron' // LOG_CRON
    | 'daemon' // LOG_DAEMON
    | 'ftp' // LOG_FTP
    | 'kern' // LOG_KERN
    | 'lpr' // LOG_LPR
    | 'mail' // LOG_MAIL
    | 'mark' // INTERNAL_MARK		/* INTERNAL */
    | 'news' // LOG_NEWS
    | 'security' // LOG_AUTH		/* DEPRECATED */
    | 'syslog' // LOG_SYSLOG
    | 'user' // LOG_USER
    | 'uucp' // LOG_UUCP
    | 'local0' // LOG_LOCAL0
    | 'local1' // LOG_LOCAL1
    | 'local2' // LOG_LOCAL2
    | 'local3' // LOG_LOCAL3
    | 'local4' // LOG_LOCAL4
    | 'local5' // LOG_LOCAL5
    | 'local6' // LOG_LOCAL6
    | 'local7' // LOG_LOCAL7

  /** Trigger restart if changed */
  extroot?: string

  /** Trigger restart if changed */
  overlaydir?: string

  /** Trigger restart if changed */
  tmpoverlaysize?: string

  /**
   * Trigger restart if changed
   *
   * @default [0, 30]
   */
  watchdog?: TProcdServiceWatchdogConfig
}

export type TProcdServiceRespawnConfig = [threshold: number, timeout: number, retry: number]

export type TProcdServiceWatchdogConfig = [mode: TProcdServiceWatchdogMode, timeout?: number]

export type TProcdServiceWatchdogMode =
  | 0 // INSTANCE_WATCHDOG_MODE_DISABLED
  | 1 // INSTANCE_WATCHDOG_MODE_PASSIVE
  | 2 // INSTANCE_WATCHDOG_MODE_ACTIVE

/**
 * #### `fstools/blockd.c`
 *
 * ```typescript
 * send_block_notification () {
 *   ubus_notify(obj: 'block', type: `mount.${'add' | 'ready' | 'remove'}`, msg: { device?: string, taget?: string })
 * }
 * ```
 *
 * #### `netifd/ubus.c`
 *
 * ```typescript
 * netifd_ubus_interface_event() {
 *   ubus_send_event(id: 'network.interface', data: { action: 'ifup' | 'ifdown', interface: string })
 * }
 * ```
 *
 * ```typescript
 * netifd_ubus_interface_notify() {
 *   ubus_notify(obj: 'network.interface',            type: 'interface.update' | 'interface.down', msg: { interface: string } & TIfaceStatusDump)
 *   ubus_notify(obj: `network.interface.${ISystem['interfaces']}`, type: 'interface.update' | 'interface.down', msg: { interface: string } & TIfaceStatusDump)
 * }
 * ```
 *
 * #### `rpcd/uci.c`
 *
 * ```typescript
 * rpc_uci_trigger_event() {
 *   ubus_invoke('service', 'event', msg: { type: 'config.change', data: { package: string } })
 * }
 * ```
 *
 * #### `procd/service/service.c`
 *
 * ```typescript
 * // `ubus_invoke('service', 'event', msg: { type: 'config.change', data: { package: string } })` =>
 * service_handle_event(msg) {
 *   const { type: event, data } = msg
 *
 *   trigger_event(event, data)
 *
 *   ubus_notify('service', 'event.trigger', { type: event, ...msg }) // ...msg?
 *
 *   if (event === 'config.change' && !!data.package) {
 *     ubus_notify(obj: 'service', type: 'config.change', msg: { config: data.package })
 *   }
 * }
 * ```
 *
 * ##### `procd/service/trigger.c`
 *
 * ```typescript
 * trigger_event(type, data) {
 *   allRegisteredTriggersInAllServices.forEach(trigger => {
 *     if (trigger.name === type || isMatchedByWildcard(trigger.name, type)) {
 *       json_script_run(trigger.jsonScript)
 *     }
 *   })
 * }
 * ```
 *
 * ===
 *
 * ```typescript
 *  function trigger_match(event: string, match: string): boolean  {
 *    const wildcardPos = match.indexOf('.*')
 *    return wildcardPos >= 0
 *      ? event.slice(0, wildcardPos) === match.slice(0, wildcardPos)
 *      : event === match
 *  }
 *
 *  const triggeredEvents: string[] = ['interface.update', 'interface.down']
 *  const registeredTriggers: string[] = ['interface.*.up', 'interface.*', 'interface.update']
 *
 *  triggeredEvents.forEach(triggeredEvent => {
 *    registeredTriggers.forEach(registeredTrigger => {
 *      if (trigger_match(triggeredEvent, registeredTrigger))  {
 *        console.log(triggeredEvent, registeredTrigger)
 *      }
 *    })
 *  })
 *
 * // interface.update interface.*.up
 * // interface.update interface.*
 * // interface.update interface.update
 * // interface.down interface.*.up
 * // interface.down interface.*
 * ```
 */
type _ = void
