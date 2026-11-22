/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Prettify, RequiredAtLeastOneProperty } from '@aak-core/types'
import type { DeclareHandler, DeclareHandlerWithAuth } from '@types-ubus/ubus/types'
import type { TUciChangesRecord } from '@types-ucode/ucode-mod-uci/types'

/**
 * https://git.openwrt.org/?p=project/rpcd.git;a=blob;f=uci.c;h=3cd2b829efd055e3096da1499fbf2e70f5f1850b;hb=HEAD
 */

export interface IUbusMethodsUci {
  uci: {
    get: IUbusMethodUciGetCommon

    /** Same as `get` but use `/var/state` directory */
    state: IUbusMethodUciGetCommon

    add: DeclareHandlerWithAuth<
      {
        config: TUciConfigName
        type: TUciSectionType
        name?: TUciSectionName
        values?: TUciOptions
      },
      { section: TUciSectionName }
    >

    set: DeclareHandlerWithAuth<
      {
        config: TUciConfigName
        values?: TUciOptions
      } & RequiredAtLeastOneProperty<{
        section?: TUciSectionName
        type?: TUciSectionType
        match?: TUciOptionsMatch
      }>,
      null
    >

    delete: DeclareHandlerWithAuth<
      {
        config: TUciConfigName
        option?: TUciOptionName
        options?: TUciOptionName[]
      } & (
        | { section: TUciSectionName }
        | RequiredAtLeastOneProperty<{
            type?: TUciSectionType
            match?: TUciOptionsMatch
          }>
      ),
      null
    >

    rename: DeclareHandlerWithAuth<
      | {
          config: TUciConfigName
          section: TUciSectionName
          option?: undefined
          name: TUciSectionName
        }
      | {
          config: TUciConfigName
          section: TUciSectionName
          option: TUciOptionName
          name: TUciOptionName
        },
      null
    >

    order: DeclareHandlerWithAuth<
      {
        config: TUciConfigName
        section: TUciSectionName[]
      },
      null
    >

    changes:
      | DeclareHandlerWithAuth<
          null,
          {
            changes: Record<TUciConfigName, TUciChangesRecord[]>
          }
        >
      | DeclareHandlerWithAuth<
          {
            config: TUciConfigName
          },
          {
            changes: TUciChangesRecord[]
          }
        >

    revert: DeclareHandlerWithAuth<
      {
        config: TUciConfigName
      },
      null
    >

    commit: DeclareHandlerWithAuth<
      {
        config: TUciConfigName
      },
      null
    >

    apply: DeclareHandlerWithAuth<
      {
        rollback?: boolean
        timeout?: number
      },
      null
    >

    confirm: DeclareHandlerWithAuth<null, null>

    rollback: DeclareHandlerWithAuth<null, null>

    reload_config: DeclareHandler<null, null>
  }
}

export interface IUbusProcdServiceEventsUci {
  /** https://git.openwrt.org/?p=project/rpcd.git;a=blob;f=uci.c;h=3d192f17a587115b81eeb3b5604d4322cdb5ead7;hb=HEAD#l1314 */
  'config.change': {
    package: ISystem['packages']
  }
}

export type TUciConfigName = ISystem['configs']
export type TUciSectionName = string
export type TUciSectionType = string
export type TUciOptionName = string

export type IUbusMethodUciGetCommon =
  | DeclareHandlerWithAuth<
      {
        config: TUciConfigName
        section?: undefined
        option?: undefined
        type?: TUciSectionType
        match?: TUciOptionsMatch
      },
      IUbusUciGetResPackage
    >
  | DeclareHandlerWithAuth<
      {
        config: TUciConfigName
        section: TUciSectionName
        option?: undefined
        type?: undefined
        match?: undefined
      },
      IUbusUciGetResSection
    >
  | DeclareHandlerWithAuth<
      {
        config: TUciConfigName
        section: TUciSectionName
        option: TUciOptionName
        type?: undefined
        match?: undefined
      },
      IUbusUciGetResOption
    >

// prettier-ignore
export type TUciSectionDump = Prettify<
  & {
    '.anonymous': boolean
    '.type': TUciSectionType
    '.name': TUciSectionName
    /** only if index >= 0  */
    '.index'?: number
  }
  & TUciOptions
>

export type TUciOptions = Record<TUciOptionName, TUciOptionValue>
export type TUciOptionValue = string | string[]

export type TUciOptionsMatch = Record<TUciOptionName, string>

export type IUbusUciGetResPackage = {
  values: {
    [section: TUciSectionName]: TUciSectionDump
  }
}

export type IUbusUciGetResSection = {
  values: TUciSectionDump
}

export type IUbusUciGetResOption = {
  value: TUciOptionValue
}
