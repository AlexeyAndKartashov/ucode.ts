/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { InferenceSatisfies } from 'loudash.ucode/types'
import { entries, isBoolean, isFunction, isNumber, mapJoinNonEmpty } from 'loudash.ucode'
import { console } from 'system.ucode'
import {
  type ProcdService,
  type ProcdServiceDefinition,
  type TProcdServiceConfigLooseUnnamed,
  getProcdService,
} from './service/procd.uc.ts'
import { type TSimpleService, type TSimpleServiceDefinition, getSimpleService } from './service/simple.uc.ts'
import type { CommandReturnType, HelpText, ServiceCommand } from './service/types.ts'

export type { ServiceCommand, Args, CommandReturnType } from './service/types.ts'
export * from './service/resolveServiceName.ts'
export * from './service/procd/configs.uc.ts'
export * from './service/procd/locks.uc.ts'
export * from './service/procd/mdns.uc.ts'
export * from './service/procd/requests.uc.ts'
export * from './service/procd/triggers.uc.ts'
export * from './service/procd/validation.uc.ts'

type ExtractExtraCommandsDefinition<Definition extends object, Base extends object> = {
  [K in keyof Definition as K extends keyof Base ? never
  : Definition[K] extends ServiceCommand ? K
  : never]: Definition[K]
}

export function service<
  const D extends object,
  ExtraCommands extends ExtractExtraCommandsDefinition<NoInfer<D>, TSimpleService>,
  This extends NoInfer<D> & TSimpleService,
>(
  definition: InferenceSatisfies<D, TSimpleServiceDefinition> & ThisType<This>,
  extraHelp?: null | { [K in keyof NoInfer<ExtraCommands>]?: HelpText },
): never {
  runService(false, definition as TSimpleServiceDefinition, extraHelp)
}

export function procdService<
  const D extends object,
  ProcdConfig extends TProcdServiceConfigLooseUnnamed,
  ExtraCommands extends ExtractExtraCommandsDefinition<NoInfer<D>, ProcdService<NoInfer<ProcdConfig>>>,
>(
  definition: InferenceSatisfies<D, ProcdServiceDefinition<ProcdConfig>> & ThisType<NoInfer<D> & ProcdService<ProcdConfig>>,
  extraHelp?: null | { [K in keyof NoInfer<ExtraCommands>]?: HelpText },
): never {
  runService(true, definition as ProcdServiceDefinition, extraHelp)
}

// export function service<const D extends object, ExtraCommands extends ExtractExtraCommandsDefinition<NoInfer<D>, TSimpleService>>(
//   useProcd: false,
//   definition: InferenceSatisfies<D, TSimpleServiceDefinition> & ThisType<NoInfer<D> & TSimpleService>,
//   extraHelp?: null | { [K in keyof NoInfer<ExtraCommands>]?: HelpText },
// ): never
// export function service<
//   const D extends object,
//   ProcdConfig extends TProcdServiceConfigLooseUnnamed,
//   ExtraCommands extends ExtractExtraCommandsDefinition<NoInfer<D>, ProcdService<NoInfer<ProcdConfig>>>,
// >(
//   useProcd: true,
//   definition: InferenceSatisfies<D, ProcdServiceDefinition<ProcdConfig>> & ThisType<NoInfer<D> & ProcdService<ProcdConfig>>,
//   extraHelp?: null | { [K in keyof NoInfer<ExtraCommands>]?: HelpText },
// ): never
// export function service<const D extends TSimpleServiceDefinition | ProcdServiceDefinition>(
//   useProcd: boolean,
//   definition: D,
//   extraHelp?: null | Partial<Record<string, HelpText>>,
// ): never {
function runService<const D extends TSimpleServiceDefinition | ProcdServiceDefinition>(
  useProcd: boolean,
  definition: D,
  extraHelp?: null | Partial<Record<string, HelpText>>,
): never {
  const { service, commands } =
    useProcd ? getProcdService(definition as ProcdServiceDefinition) : getSimpleService(definition as TSimpleServiceDefinition)

  function help() {
    const allCommands = {
      ...commands,
      ...(extraHelp ?? {}),
    }

    const commandsHelp = mapJoinNonEmpty(entries(allCommands), ([cmd, desc]) => (desc ? `\t${sprintf('%-16s%s', cmd, desc)}` : null), '\n')

    printf(
      '%s\n\n',
      trim(`
Syntax: ${global.SCRIPT_NAME} [command]

Available commands:
${commandsHelp}
    `),
    )
  }

  const command = global.ARGV[0]
  const args = slice(global.ARGV, 1)

  let result: CommandReturnType = 0
  if (command && command in commands) {
    // prettier-ignore
    if (
      exists(service, command) &&
      isFunction(service[command])
    ) {
      // @ts-expect-error array type vs tuple type
      result = service[command](...args)
    } else {
      console.warn(`${command}: not found`)
      result = 127
    }
  } else {
    help()
  }

  // prettier-ignore
  const exitCode: number =
    isBoolean(result) ? (result ? 0 : 1)
    : isNumber(result) ? result
    : 0

  exit(exitCode)
}
