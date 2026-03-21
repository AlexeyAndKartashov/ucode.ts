import type { Prettify } from '@aak-core/types'

export type TProcessListItem = {
  PID: string
  PPID: string
  USER: string
  STAT: string
  VSZ: string
  '%MEM': string
  '%CPU': string
  COMMAND: string
}

export type TConntrackListItem = Prettify<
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
