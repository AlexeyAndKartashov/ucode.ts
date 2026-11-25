/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe, PartialDeep, TUnknownObject } from 'loudash.ucode/types'
import { readfile } from 'fs'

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

/** `board_name` */
export function getBoardName(): string {
  return trim(readfile('/tmp/sysinfo/board_name')) ?? 'generic'
}

export function getBoardNetwork(name: string): Maybe<TUnknownObject> {
  return getBoard()?.network?.[name] ?? null
}
