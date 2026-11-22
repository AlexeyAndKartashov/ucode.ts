/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { glob, lstat, symlink, unlink } from 'fs'
import { arrayItemsGuard, assign, isInteger, isNumber, omit, padStart } from 'loudash.ucode'
import { sigCode } from 'system.ucode'
import { getInstRoot } from '../functions.uc.ts'
import { resolveServiceName } from './resolveServiceName.ts'
import type { CommandsHelp, ServiceCommand, TServiceMeta } from './types.ts'

// prettier-ignore
export type TSimpleService = Readonly<
  & TServiceMeta
  & {
    /**
     * @min 0
     * @max 99
     */
    START?: number | null
    /**
     * @min 0
     * @max 99
     */
    STOP?: number | null

    disable: ServiceCommand
    enable: ServiceCommand
    enabled: ServiceCommand

    boot: ServiceCommand
    start: ServiceCommand
    reload: ServiceCommand
    restart: ServiceCommand
    stop: ServiceCommand
    shutdown: ServiceCommand
  }
>

// prettier-ignore
export type TSimpleServiceDefinitionBase =
  & Required<
      Pick<TSimpleService, 'start'>
    >
  & Partial<
      Pick<TSimpleService, 'START' | 'STOP' | 'disable' | 'enable' | 'enabled' | 'boot' | 'reload' | 'restart' | 'stop' | 'shutdown'>
    >

// prettier-ignore
export type TSimpleServiceDefinition =
  & TSimpleServiceDefinitionBase
  & { [K in Exclude<keyof TSimpleService, keyof TSimpleServiceDefinitionBase>]?: never }

export const getSimpleService = (
  definition?: TSimpleServiceDefinition,
): {
  service: TSimpleService
  commands: CommandsHelp<TSimpleService>
} => {
  const service: TSimpleService = {
    NAME: resolveServiceName(),
    START: null,
    STOP: null,

    rcLn() {
      const IPKG_INSTROOT = getInstRoot()

      return {
        glob: `${IPKG_INSTROOT}/etc/rc.d/[SK][0-9][0-9]${this.NAME}`,
        target: `../init.d/${this.NAME}`,
        // prettier-ignore
        start: isNumber(this.START)
          ? (
              assert(isInteger(this.START) && this.START >= 0 && this.START <= 99, 'START should be integer >= 0 and <= 99'),
              `${IPKG_INSTROOT}/etc/rc.d/S${padStart(this.START, 2, '0')}${this.NAME}`
            )
          : null,
        // prettier-ignore
        stop: isNumber(this.STOP)
          ? (
              assert(isInteger(this.STOP) && this.STOP >= 0 && this.STOP <= 99, 'STOP should be integer >= 0 and <= 99'),
              `${IPKG_INSTROOT}/etc/rc.d/K${padStart(this.STOP, 2, '0')}${this.NAME}`
            )
          : null,
      }
    },

    boot(...args) {
      return this.start(...args)
    },

    start() {
      return true
    },

    stop() {
      return true
    },

    shutdown() {
      return this.stop()
    },

    disable(): boolean {
      for (const file of glob(this.rcLn().glob)) {
        unlink(file)
      }

      return true
    },

    enable() {
      let success = false

      this.disable()

      const ln = this.rcLn()

      if (ln.start) {
        symlink(ln.target, ln.start) && (success = true)
      }

      if (ln.stop) {
        symlink(ln.target, ln.stop) && (success = true)
      }

      return success
    },

    enabled() {
      const ln = this.rcLn()

      return (!ln.start || lstat(ln.start)?.type === 'link') && (!ln.stop || lstat(ln.stop)?.type === 'link')
    },

    restart(...args) {
      signal(sigCode('TERM'), 'ignore')

      try {
        this.stop(...args)
      } finally {
        signal(sigCode('TERM'), 'default')
        // eslint-disable-next-line no-unsafe-finally
        return this.start(...args)
      }
    },

    reload(...args) {
      return this.restart(...args)
    },
  }

  if (definition) {
    assign(
      service,
      omit(definition, arrayItemsGuard<Exclude<keyof TSimpleService, keyof TSimpleServiceDefinitionBase>>()(['NAME', 'rcLn'])),
    )
  }

  const commands = {
    boot: null,
    shutdown: null,
    start: 'Start the service',
    stop: 'Stop the service',
    restart: 'Restart the service',
    reload: 'Reload configuration files (or restart if service does not implement reload)',
    enable: 'Enable service autostart',
    disable: 'Disable service autostart',
    enabled: 'Check if service is started on boot',
  } satisfies CommandsHelp<TSimpleService>

  return {
    service,
    commands,
  }
}
