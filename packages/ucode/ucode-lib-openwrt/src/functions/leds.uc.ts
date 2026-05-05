import type { Maybe } from '@ucode-ts/types'
import { open, readfile } from 'fs'
import { cursor } from 'uci'
import { isEmpty, isNonEmpty, isNonNullable, isNullable, parseBoolean } from 'ucode-lib-loudash'
import { basename, join } from 'ucode-lib-path'
import { getBoard } from './board.uc.ts'

/**
 * Read binary 32-bit number from Device Tree (big-endian)
 */
function readDtInt(path: string): Maybe<number> {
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

export function getDtLedPath(id: string): Maybe<string> {
  const nodePath = join(DT_BASE, 'aliases', `led-${id}`)
  const ledPath = readfile(nodePath)

  return ledPath ? join(DT_BASE, trim(ledPath, '\0')) : null
}

export function getDtLedColorFunc(ledPath: string): Maybe<string> {
  const func = trim(readfile(join(ledPath, 'function')) ?? '', '\0')
  let idx = readDtInt(join(ledPath, 'color'))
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

export function getDtLed(id: string): Maybe<string> {
  const ledPath = getDtLedPath(id)
  if (isEmpty(ledPath)) {
    return null
  }

  return (
    trim(readfile(join(ledPath, 'label')) ?? '', '\0') ||
    trim(readfile(join(ledPath, 'chan-name')) ?? '', '\0') ||
    getDtLedColorFunc(ledPath) ||
    basename(ledPath)
  )
}

export function ledSetAttr(led: Maybe<string>, attr: string, value: string | number): boolean {
  if (isNullable(led)) return false

  const path = `/sys/class/leds/${led}/${attr}`
  const fd = open(path, 'w')

  const res = !!fd?.write(value)
  fd?.close()

  return res
}

export function ledTimer(led: Maybe<string>, delayOn: number, delayOff: number): void {
  if (isNullable(led)) return

  ledSetAttr(led, 'trigger', 'timer')
  ledSetAttr(led, 'delay_on', delayOn)
  ledSetAttr(led, 'delay_off', delayOff)
}

export function ledOn(led: Maybe<string>): void {
  if (isNullable(led)) return

  ledSetAttr(led, 'trigger', 'none')
  ledSetAttr(led, 'brightness', 255)
}

export function ledOff(led: Maybe<string>): void {
  if (isNullable(led)) return

  ledSetAttr(led, 'trigger', 'none')
  ledSetAttr(led, 'brightness', 0)
}

export function statusLedRestoreTrigger(led: Maybe<string>): boolean {
  if (isNullable(led)) return false

  const ledPath = getDtLedPath(led)
  const trigger = ledPath ? trim(readfile(join(ledPath, 'linux,default-trigger')) ?? '', '\0') : null
  const ledName = getDtLed(led)

  if (!ledName || !trigger) {
    return false
  }

  return ledSetAttr(ledName, 'trigger', trigger)
}

export function getStatusLed(): Maybe<string> {
  const uci = cursor()
  if (uci) {
    const systemLeds = uci.get_all('system')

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

export function statusLedSetTimer(delayOn: number, delayOff: number): void {
  ledTimer(getStatusLed(), delayOn, delayOff)
}

export function statusLedSetHeartbeat(): void {
  ledSetAttr(getStatusLed(), 'trigger', 'heartbeat')
}

export function statusLedOn(): void {
  ledOn(getStatusLed())
}

export function statusLedOff(): void {
  ledOff(getStatusLed())
}

export function statusLedBlinkSlow(): void {
  ledTimer(getStatusLed(), 1000, 1000)
}

export function statusLedBlinkFast(): void {
  ledTimer(getStatusLed(), 100, 100)
}

export function statusLedBlinkPreinit(): void {
  ledTimer(getStatusLed(), 100, 100)
}

export function statusLedBlinkFailsafe(): void {
  ledTimer(getStatusLed(), 50, 50)
}

export function statusLedBlinkPreinitRegular(): void {
  ledTimer(getStatusLed(), 200, 200)
}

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
