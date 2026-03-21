/**
 * https://gitlab.com/openconnect/ocserv/-/blob/acf8c5bc6a9c2d889e7b9aac3b4ec1dcba36a12a/src/config.c
 * https://gitlab.com/openconnect/ocserv/-/blob/acf8c5bc6a9c2d889e7b9aac3b4ec1dcba36a12a/doc/sample.config
 */

import type { FixOptionals, MaybeArray } from 'ucode-tsutils'
import { mapJoinNonEmpty, toArray } from 'loudash'
import type { TOcservFeatures, TOcservFeaturesForAllSettings, TValue } from './types.d.ts'
import { ocservConfigMainSpec, type TOcservConfigMain } from './config.main.uc.ts'
import { ocservConfigVhostSpec, type TOcservConfigVhost } from './config.vhost.uc.ts'
import { config, type CfgSpec } from './render.uc.ts'

export type { TOcservFeatures, TOcservFeaturesForAllSettings } from './types.d.ts'
export type * from './components/server.d.ts'
export type * from './components/vpn.d.ts'
export type * from './config.main.uc.ts'
export type * from './config.vhost.uc.ts'
export type * from './config.personal.uc.ts'

/**
 * ocserv 1.3.0
 */

// prettier-ignore
export type TOcservConfig<F extends TOcservFeatures> =
  & TOcservConfigMain<F>
  & {
    vhosts: MaybeArray<
      & { name: TValue<'www.example.com'> }
      & TOcservConfigVhost<F>
    >
  }

export type TOcservConfigWithAllFeatures = TOcservConfig<TOcservFeaturesForAllSettings>

export type TOcservConfigKeysPersistent /* <F extends Pick<TConfigFeatures, 'OCSERV_WORKER_PROCESS'>> */ =
  | 'auth'
  | 'enable_auth'
  | 'acct'
  | 'listen_host'
  | 'udp_listen_host'
  | 'listen_netns'
  | 'tcp_port'
  | 'udp_port'
  | 'run_as_user'
  | 'run_as_group'
  // | 'server_cert'
  // | 'server_key'
  | 'debug_no_secmod_stats'
  // | 'dh_params'
  | 'pin_file'
  | 'srk_pin_file'
  // | 'ca_cert'
  // | (F['OCSERV_WORKER_PROCESS'] extends true ? never : 'key_pin' | 'srk_pin')
  | 'key_pin'
  | 'srk_pin'
  | 'socket_file'
  | 'occtl_socket_file'
  | 'chroot_dir'
  | 'server_stats_reset_time'
  | 'pid_file'
  | 'sec_mod_scale'
  | 'log_level'

// type TOcservConfigKeysPersistentTest = Satisfies<
//   TOcservConfigKeysPersistent /* <TConfigFeaturesAll> | TConfigPersistentSettings<TConfigFeaturesNone> */,
//   KeyofUnion<TOcservConfigMain<TOcservFeaturesForAllSettings>>
// >

export const ocservConfigKeysPersistent = keys<Record<TOcservConfigKeysPersistent, null>>({
  acct: null,
  auth: null,
  chroot_dir: null,
  debug_no_secmod_stats: null,
  enable_auth: null,
  key_pin: null,
  listen_host: null,
  listen_netns: null,
  log_level: null,
  occtl_socket_file: null,
  pid_file: null,
  pin_file: null,
  run_as_group: null,
  run_as_user: null,
  sec_mod_scale: null,
  server_stats_reset_time: null,
  socket_file: null,
  srk_pin: null,
  srk_pin_file: null,
  tcp_port: null,
  udp_listen_host: null,
  udp_port: null,
})

// prettier-ignore
export type TOcservConfigKeysFilesReloadable =
  | 'server_cert'
  | 'server_key'
  | 'dh_params'
  | 'ca_cert'
  | 'crl'
  | 'ocsp_response'

// type TOcservConfigKeysFilesReloadableTest = Satisfies<
//   TOcservConfigKeysPersistent,
//   KeyofUnion<TOcservConfigMain<TOcservFeaturesForAllSettings>>
// >

export const ocservConfigKeysFilesReloadable = keys<Record<TOcservConfigKeysFilesReloadable, null>>({
  ca_cert: null,
  crl: null,
  dh_params: null,
  ocsp_response: null,
  server_cert: null,
  server_key: null,
})

export const ocservConfigSpec: CfgSpec<TOcservConfigWithAllFeatures> = {
  ...ocservConfigMainSpec,
  vhosts: (_, vhosts) =>
    mapJoinNonEmpty(toArray(vhosts), ({ name, ...vhost }) => join('\n', [`[vhost:${name}]`, config(vhost, ocservConfigVhostSpec)]), '\n\n'),
}

export function renderOcservConfig<F extends TOcservFeatures>(_features: F, cfg: FixOptionals<TOcservConfig<F>>): string {
  // @ts-expect-error
  return config(cfg, ocservConfigSpec)
}
