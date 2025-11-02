/**
 * https://git.openwrt.org/?p=project/luci.git;a=blob;f=modules/luci-base/ucode/sys.uc;h=35b5fcdebfaf1210be16ab1552752cb249346899;hb=HEAD
 */

declare module 'luci.sys' {
  import { Prettify, Maybe } from 'ucode-tsutils'

  export function process_list(): Array<{
    PID: string
    PPID: string
    USER: string
    STAT: string
    VSZ: string
    '%MEM': string
    '%CPU': string
    COMMAND: string
  }>

  type TConntrackItem = Prettify<
    {
      bytes: number
      packets: number
      layer3: string
      layer4: string
      timeout: number
      src: string | null
      dst: string | null
      sport: number
      dport: number
    } & {
      [k: string]: string
    }
  >

  export function conntrack_list(cb: (item: TConntrackItem) => void): true
  export function conntrack_list(): TConntrackItem[]

  export function init_list(): string[]

  export function init_index(serviceName: string): Maybe<[number, number]>

  export function init_enabled(serviceName: string): boolean

  export function init_action(serviceName: string): false | number
}
