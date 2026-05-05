import { flatryUbus } from 'ucode-lib-flatry/ubus'
import { arrayItemsGuard, assign, isFunction, omit } from 'ucode-lib-loudash'
import { ubus } from 'ucode-mod/ubus'
import { type TProcdServiceConfigLoose, defineProcdServiceConfig } from './procd/configs.uc.ts'
import { procdLock } from './procd/locks.uc.ts'
import { procdGetRunning, procdGetStatus, procdSendKill } from './procd/requests.uc.ts'
import { type TSimpleService, getSimpleService } from './simple.uc.ts'
import type { Args, CommandReturnType, CommandsHelp, ServiceCommand, TServiceMeta } from './types.ts'

export type TProcdServiceConfigLooseUnnamed = Omit<TProcdServiceConfigLoose, 'name'>

// prettier-ignore
export type TProcdServiceMethods<C extends TProcdServiceConfigLooseUnnamed = TProcdServiceConfigLooseUnnamed> =
  & Omit<TSimpleService, 'start' | 'stop' | 'reload'>
  & {
    startService(...args: Args): C | void | null | undefined
    serviceStarted?(): CommandReturnType
    stopService(...args: Args): CommandReturnType
    serviceStopped?(): CommandReturnType
    reloadService?(...args: Args): CommandReturnType
    statusService?(...args: Args): CommandReturnType
    serviceRunning(...args: Args): CommandReturnType

    start: ServiceCommand<Args<'instance'>>
    stop: ServiceCommand<Args<'instance'>>
    reload: ServiceCommand<Args<'instance'>>
    trace: ServiceCommand<Args<'instance'>>
    running: ServiceCommand<Args<'instance'>>
    status: ServiceCommand<Args<'instance'>>
    info: ServiceCommand<[]>
  }

// prettier-ignore
export type TProcdService<C extends TProcdServiceConfigLooseUnnamed = TProcdServiceConfigLooseUnnamed> = Readonly<
  & TServiceMeta
  & TProcdServiceMethods<C>
>

// prettier-ignore
export type TProcdServiceDefinitionBase<C extends TProcdServiceConfigLooseUnnamed = TProcdServiceConfigLooseUnnamed> =
  & Required<
    Pick<TProcdService<C>, 'startService'>
  >
  & Partial<
    Pick<TProcdService<C>, 'START' | 'STOP' | 'disable' | 'enable' | 'enabled' | 'boot' | 'shutdown' | 'restart' | 'serviceStarted' | 'stopService' | 'serviceStopped' | 'serviceRunning' | 'reloadService' | 'statusService'>
  >

// prettier-ignore
export type TProcdServiceDefinition<C extends TProcdServiceConfigLooseUnnamed = TProcdServiceConfigLooseUnnamed> =
  & TProcdServiceDefinitionBase<C>
  & { [K in Exclude<keyof TProcdService, keyof TProcdServiceDefinitionBase>]?: never }

export const getProcdService = (
  definition?: TProcdServiceDefinition,
): {
  service: TProcdService
  commands: CommandsHelp<TProcdService>
} => {
  let TRACE_SYSCALLS = false

  const { service: serviceSimple, commands: commandsSimple } = getSimpleService()

  const service: TProcdService = {
    ...serviceSimple,

    startService() {},
    stopService() {},

    serviceRunning(...args) {
      const [instance] = args ?? []

      return procdGetRunning(this.NAME, instance)
    },

    start(...args) {
      procdLock(this.NAME)

      const serviceData = this.startService(...args)
      if (serviceData) {
        const [instance] = args

        const method = instance ? 'add' : 'set'
        const req = defineProcdServiceConfig({ ...serviceData, name: this.NAME }, { TRACE_SYSCALLS })

        const [isError, res] = flatryUbus(() => ubus.connect()?.call('service', method, req))
        if (isError) die(res)
      }

      return this.serviceStarted?.()
    },

    trace(...args) {
      TRACE_SYSCALLS = true
      return this.start(...args)
    },

    stop(...args) {
      procdLock(this.NAME)

      this.stopService(...args)

      const [instance] = args
      procdSendKill(this.NAME, instance)

      return this.serviceStopped?.()
    },

    reload(...args) {
      if (isFunction(this.reloadService)) {
        procdLock(this.NAME)

        return this.reloadService(...args)
      } else {
        return this.start(...args)
      }
    },

    running(...args) {
      return this.serviceRunning(...args)
    },

    info() {
      const [isError, res] = flatryUbus(() =>
        ubus.connect()?.call('service', 'list', {
          name: this.NAME,
          verbose: true,
        }),
      )

      if (isError) die(res)

      sprintf('%.J\n', res)
    },

    status(...args) {
      if (isFunction(this.statusService)) {
        return this.statusService(...args)
      } else {
        const [instance] = args
        const { status, exitCode } = procdGetStatus(this.NAME, instance)

        printf('%s\n', status)

        return exitCode
      }
    },
  }

  if (definition) {
    assign(
      service,
      omit(
        definition,
        arrayItemsGuard<Exclude<keyof TProcdService, keyof TProcdServiceDefinitionBase>>()([
          'NAME',
          'rcLn',
          'info',
          'reload',
          'running',
          'start',
          'status',
          'stop',
          'trace',
        ]),
      ),
    )
  }

  const commands = {
    ...commandsSimple,
    running: 'Check if service is running',
    status: 'Service status',
    trace: 'Start with syscall trace',
    info: 'Dump procd service info',
  } satisfies CommandsHelp<TProcdService>

  return {
    service,
    commands,
  }
}
