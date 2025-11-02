import type { UbusMethodWithAuth } from 'ubus'
import type { TUnknownObject, Prettify } from 'ucode-tsutils'

/**
 * https://git.openwrt.org/?p=project/rpcd.git;a=blob;f=file.c;h=f14b274f0adb3cc60f81ccf2fc169e3f40d749fc;hb=HEAD#l1036
 */

declare global {
  interface IUbusMethods {
    file: {
      read: UbusMethodWithAuth<
        {
          path: string
          base64?: boolean
        },
        {
          data: string
        }
      >

      write: UbusMethodWithAuth<{
        path: string
        data: string
        append?: boolean
        mode?: number
        base64?: boolean
      }>

      list: UbusMethodWithAuth<
        {
          path: string
        },
        {
          entries: TStatResponse<{ name: string }>[]
        }
      >

      lstat: UbusMethodWithAuth<
        {
          path: string
        },
        TStatResponse<{ path: string }>
      >

      stat: UbusMethodWithAuth<
        {
          path: string
        },
        TStatResponse<{ path: string }>
      >

      md5: UbusMethodWithAuth<
        {
          path: string
        },
        { md5: string }
      >

      remove: UbusMethodWithAuth<{
        path: string
      }>

      exec: UbusMethodWithAuth<
        {
          command: string
          params?: string[]
          env?: Record<string, string>
        },
        unknown
      >
    }
  }
}

interface IFileStat {
  type: string
  size: number
  mode: number
  atime: number
  mtime: number
  ctime: number
  inode: number
  uid: number
  gid: number
}

type TStatResponse<T extends TUnknownObject = {}> = Prettify<T & IFileStat>
