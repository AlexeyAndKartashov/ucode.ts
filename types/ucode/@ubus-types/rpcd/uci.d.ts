import type { UbusMethod, UbusMethodWithAuth } from 'ubus'
import type { TUciChangesRecord } from 'uci'
import type { Prettify, RequiredAtLeastOneProperty } from 'ucode-tsutils'

/**
 * https://git.openwrt.org/?p=project/rpcd.git;a=blob;f=uci.c;h=3cd2b829efd055e3096da1499fbf2e70f5f1850b;hb=HEAD
 */

declare global {
  interface IUbusMethods {
    uci: {
      get: IUbusMethodUciGetCommon

      /** Same as `get` but use `/var/state` directory */
      state: IUbusMethodUciGetCommon

      add: UbusMethodWithAuth<
        {
          config: TUciConfigName
          type: TUciSectionType
          name?: TUciSectionName
          values?: TUciOptions
        },
        { section: TUciSectionName }
      >

      set: UbusMethodWithAuth<
        {
          config: TUciConfigName
          values?: TUciOptions
        } & RequiredAtLeastOneProperty<{
          section?: TUciSectionName
          type?: TUciSectionType
          match?: TUciOptionsMatch
        }>
      >

      delete: UbusMethodWithAuth<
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
        )
      >

      rename: UbusMethodWithAuth<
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
          }
      >

      order: UbusMethodWithAuth<{
        config: TUciConfigName
        section: TUciSectionName[]
      }>

      changes:
        | UbusMethodWithAuth<
            null,
            {
              changes: Record<TUciConfigName, TUciChangesRecord[]>
            }
          >
        | UbusMethodWithAuth<
            {
              config: TUciConfigName
            },
            {
              changes: TUciChangesRecord[]
            }
          >

      revert: UbusMethodWithAuth<{
        config: TUciConfigName
      }>

      commit: UbusMethodWithAuth<{
        config: TUciConfigName
      }>

      apply: UbusMethodWithAuth<{
        rollback?: boolean
        timeout?: number
      }>

      confirm: UbusMethodWithAuth

      rollback: UbusMethodWithAuth

      reload_config: UbusMethod
    }
  }

  interface IUbusServiceEvents {
    /** https://git.openwrt.org/?p=project/rpcd.git;a=blob;f=uci.c;h=3d192f17a587115b81eeb3b5604d4322cdb5ead7;hb=HEAD#l1314 */
    'config.change': {
      package: TPackageName
    }
  }
}

type TUciConfigName = TPackageName
type TUciSectionName = string
type TUciSectionType = string
type TUciOptionName = string

type IUbusMethodUciGetCommon =
  | UbusMethodWithAuth<
      {
        config: TUciConfigName
        section?: undefined
        option?: undefined
        type?: TUciSectionType
        match?: TUciOptionsMatch
      },
      IUbusUciGetResPackage
    >
  | UbusMethodWithAuth<
      {
        config: TUciConfigName
        section: TUciSectionName
        option?: undefined
        type?: undefined
        match?: undefined
      },
      IUbusUciGetResSection
    >
  | UbusMethodWithAuth<
      {
        config: TUciConfigName
        section: TUciSectionName
        option: TUciOptionName
        type?: undefined
        match?: undefined
      },
      IUbusUciGetResOption
    >

type TUciSectionDump = Prettify<
  {
    '.anonymous': boolean
    '.type': TUciSectionType
    '.name': TUciSectionName
    /** only if index >= 0  */
    '.index'?: number
  } & TUciOptions
>

type TUciOptions = Record<TUciOptionName, TUciOptionValue>
type TUciOptionValue = string | string[]

type TUciOptionsMatch = Record<TUciOptionName, string>

interface IUbusUciGetResPackage {
  values: {
    [section: TUciSectionName]: TUciSectionDump
  }
}

interface IUbusUciGetResSection {
  values: TUciSectionDump
}

interface IUbusUciGetResOption {
  value: TUciOptionValue
}

// // prettier-ignore
// type TUbusChangesDump =
//   | [type: 'remove' | 'rename' | 'add' | 'list-add' | 'list-del' | 'set', sectionName: TUciSectionName, value?: string]
//   | [type: 'remove' | 'rename' | 'add' | 'list-add' | 'list-del' | 'set', sectionName: TUciSectionName, optionName: TUciOptionName, value?: string]
//   | [type: 'order', sectionName: TUciSectionName, value?: number]
//   | [type: 'order', sectionName: TUciSectionName, optionName: TUciOptionName, value?: number]
