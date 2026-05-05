import type { Maybe, PartialDeep, TUnknownObject } from '@ucode-ts/types'
import { readfile } from 'fs'
import { isNonEmpty } from 'ucode-lib-loudash'

type Board = PartialDeep<{
  model: {
    id: string
    name: string
  }
  network: Record<
    string,
    {
      device: string
      protocol: string
    }
  >
  leds: Record<
    string,
    {
      name: string
      default: string
      sysfs: string
    }
  >
  system?: {
    label_macaddr?: string
  }
}>

export function getBoard(): Maybe<Board> {
  const content = readfile('/etc/board.json')
  return content ? (json(content) as Board) : null
}

/**
 * Аналог board_name() но с использованием board.json, если /tmp/sysinfo нет
 */
export function getBoardName(): string {
  const sysinfoName = trim(readfile('/tmp/sysinfo/board_name') ?? '')
  if (isNonEmpty(sysinfoName)) return sysinfoName

  return getBoard()?.model?.id ?? 'generic'
}

/**
 * Возвращает конфигурацию конкретной сетевой роли (например, 'lan')
 */
export function getBoardNetwork(name: string): Maybe<TUnknownObject> {
  return getBoard()?.network?.[name] ?? null
}
