/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe } from 'loudash.ucode/types'
import { open, readfile } from 'fs'
import { isEmpty, isNonEmpty, isNonNullable, isNullable, parseBoolean } from 'loudash.ucode'
import { basename, join } from 'path.ucode'
import { uci } from 'ucode-mod/uci'
import { getBoard } from './board.uc.ts'

/**
 * Read binary 32-bit number from Device Tree (big-endian)
 */
export function readDtInt(path: Maybe<undefined | string>): Maybe<number> {
  if (isNullable(path)) return null

  const data = readfile(path)
  if (!data || length(data) < 4) {
    return null
  }

  const o1 = ord(data, 0)
  const o2 = ord(data, 1)
  const o3 = ord(data, 2)
  const o4 = ord(data, 3)

  if (isNullable(o1) || isNullable(o2) || isNullable(o3) || isNullable(o4)) {
    return null
  }

  return (o1 << 24) | (o2 << 16) | (o3 << 8) | o4
}

const DT_BASE = '/proc/device-tree'

/** `get_dt_led_path` */
export function getDtLedPath(id: Maybe<undefined | string>): Maybe<string> {
  if (isNullable(id)) return null

  const nodePath = join(DT_BASE, 'aliases', `led-${id}`)
  const ledPath = readfile(nodePath)

  return ledPath ? join(DT_BASE, trim(ledPath, '\0')) : null
}

/** `get_dt_led_color_func` */
export function getDtLedColorFunc(ledPath: string): Maybe<string> {
  const func = trim(readfile(join(ledPath, 'function')) ?? '', '\0')
  const idx = readDtInt(join(ledPath, 'color'))
  const enumVal = readDtInt(join(ledPath, 'function-enumerator'))

  if (isEmpty(idx) && isEmpty(func)) {
    return null
  }

  let label = ''
  if (isNonNullable(idx)) {
    const colors = [
      'white',
      'red',
      'green',
      'blue',
      'amber',
      'violet',
      'yellow',
      'ir',
      'multicolor',
      'rgb',
      'purple',
      'orange',
      'pink',
      'cyan',
      'lime',
    ]
    label = colors[idx] ?? ''
  }

  label += `:${func}`
  label += isNonEmpty(enumVal) ? `-${enumVal}` : ''

  return label
}

/** `get_dt_led` */
export function getDtLed(id: string): Maybe<string> {
  const ledPath = getDtLedPath(id)
  if (isEmpty(ledPath)) return null

  return (
    trim(readfile(join(ledPath, 'label')) ?? '', '\0') ||
    trim(readfile(join(ledPath, 'chan-name')) ?? '', '\0') ||
    getDtLedColorFunc(ledPath) ||
    basename(ledPath)
  )
}

/** `led_set_attr` */
export function ledSetAttr(led: Maybe<undefined | string>, attr: string, value: string | number): boolean {
  if (isNullable(led)) return false

  const path = `/sys/class/leds/${led}/${attr}`
  const fd = open(path, 'w')

  if (!fd?.write(value)) return false

  fd.close()

  return true
}

/** `led_timer` */
export function ledTimer(led: Maybe<undefined | string>, delayOn: number, delayOff: number): void {
  if (isNullable(led)) return

  ledSetAttr(led, 'trigger', 'timer')
  ledSetAttr(led, 'delay_on', delayOn)
  ledSetAttr(led, 'delay_off', delayOff)
}

/** `led_on` */
export function ledOn(led: Maybe<undefined | string>): void {
  if (isNullable(led)) return

  ledSetAttr(led, 'trigger', 'none')
  ledSetAttr(led, 'brightness', 255)
}

/** `led_off` */
export function ledOff(led: Maybe<undefined | string>): void {
  if (isNullable(led)) return

  ledSetAttr(led, 'trigger', 'none')
  ledSetAttr(led, 'brightness', 0)
}

/** `status_led_restore_trigger` */
export function statusLedRestoreTrigger(led: Maybe<undefined | string>): boolean {
  if (isNullable(led)) return false

  const ledPath = getDtLedPath(led)
  const trigger = ledPath ? trim(readfile(join(ledPath, 'linux,default-trigger')) ?? '', '\0') : null
  const ledName = getDtLed(led)

  if (!ledName || !trigger) return false

  return ledSetAttr(ledName, 'trigger', trigger)
}

/** `get_status_led` from `/etc/diag.sh` */
export function getStatusLed(): Maybe<undefined | string> {
  const cursor = uci.cursor()
  if (!cursor) die(uci.error())

  const systemLeds = cursor.get_all('system')

  for (const section in systemLeds) {
    const config = systemLeds[section]
    if (
      config &&
      config['.type'] === 'led' &&
      config['name'] === 'DIAG' &&
      parseBoolean(config['default'] as string) &&
      isNonEmpty(config['sysfs'])
    ) {
      return config['sysfs'] as string
    }
  }

  const leds = getBoard()?.leds
  if (isNonNullable(leds)) {
    for (const key in leds) {
      const led = leds[key]
      if (!led) continue

      if (led.name === 'DIAG' && parseBoolean(led.default)) {
        return led.sysfs ?? key
      }
    }
  }

  return getDtLed('status')
}

/** `status_led_set_timer` */
export function statusLedSetTimer(delayOn: number, delayOff: number): void {
  ledTimer(getStatusLed(), delayOn, delayOff)
}

/** `status_led_set_heartbeat` */
export function statusLedSetHeartbeat(): void {
  ledSetAttr(getStatusLed(), 'trigger', 'heartbeat')
}

/** `status_led_on` */
export function statusLedOn(): void {
  ledOn(getStatusLed())
}

/** `status_led_off` */
export function statusLedOff(): void {
  ledOff(getStatusLed())
}

/** `status_led_blink_slow` */
export function statusLedBlinkSlow(): void {
  ledTimer(getStatusLed(), 1000, 1000)
}

/** `status_led_blink_fast` */
export function statusLedBlinkFast(): void {
  ledTimer(getStatusLed(), 100, 100)
}

/** `status_led_blink_preinit` */
export function statusLedBlinkPreinit(): void {
  ledTimer(getStatusLed(), 100, 100)
}

/** `status_led_blink_failsafe` */
export function statusLedBlinkFailsafe(): void {
  ledTimer(getStatusLed(), 50, 50)
}

/** `status_led_blink_preinit_regular` */
export function statusLedBlinkPreinitRegular(): void {
  ledTimer(getStatusLed(), 200, 200)
}

/** `set_state` from `/etc/diag.sh` */
export function setSystemState(state: 'preinit' | 'failsafe' | 'preinit_regular' | 'upgrade' | 'done'): void {
  switch (state) {
    case 'preinit':
      statusLedBlinkPreinit()
      break
    case 'failsafe':
      statusLedBlinkFailsafe()
      break
    case 'preinit_regular':
    case 'upgrade':
      statusLedBlinkPreinitRegular()
      break
    case 'done':
      statusLedOn()
      break
  }
}
