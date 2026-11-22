/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { TProcdServiceConfig, TProcdServiceInstanceConfig, TProcdServiceRespawnConfig } from '@types-ubus/procd/service'
import * as uci from 'uci'
import { entries, forEach, forEachObject, isArray, isNullable, isString, parseBoolean, parseInt } from 'loudash.ucode'

export function defineProcdServiceInstanceConfig<T extends TProcdServiceInstanceConfig>(config: T): T {
  return config
}

export type TProcdServiceConfigLoose = Omit<TProcdServiceConfig, 'instances'> & {
  instances?: TProcdServiceConfig['instances'] | TProcdServiceInstanceConfig[]
}

export function defineProcdServiceConfig<T extends TProcdServiceConfigLoose>(
  { instances: rawInstances, ...config }: T,
  opts?: { TRACE_SYSCALLS: boolean },
): TProcdServiceConfig {
  const instances: NonNullable<TProcdServiceConfig['instances']> = {}

  if (isArray(rawInstances)) {
    // fill empty names
    const key = 'instance'
    forEach(rawInstances, (instance, idx) => {
      const name: ISystem['serviceInstances'] = `${key}${idx + 1}`

      instances[name] = defineProcdServiceInstanceConfig(instance)
    })
  } else {
    forEachObject(rawInstances ?? {}, (name, instance) => {
      instances[name] = defineProcdServiceInstanceConfig(instance)
    })
  }

  const cursor = uci.cursor()
  let respawn: TProcdServiceRespawnConfig

  const TRACE_SYSCALLS = parseBoolean(getenv('TRACE_SYSCALLS'))

  forEachObject(instances, (_, instance) => {
    // fill empty respawn-values
    if (!instance.respawn) {
      respawn ??= map(
        entries({
          respawn_threshold: 3600,
          respawn_timeout: 5,
          respawn_retry: 5,
        }),
        ([key, def]) => {
          const val = cursor?.get_first('system', 'service', key)
          return isString(val) ? parseInt(val) : def
        },
      ) as TProcdServiceRespawnConfig

      instance.respawn = [...respawn]
    }

    // set 'trace' if 'TRACE_SYSCALLS' env present
    if (
      (TRACE_SYSCALLS || opts?.TRACE_SYSCALLS) &&
      isNullable(instance.trace) &&
      isNullable(instance.jail) &&
      isNullable(instance.seccomp)
    ) {
      instance.trace = true
    }
  })

  return { ...config, instances }
}
