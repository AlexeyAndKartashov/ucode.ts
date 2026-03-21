import type { FixOptionals, KeyofUnion } from 'ucode-tsutils'
import { concat, guardNever, isNumber, isString, joinWithEmpty, toArray } from 'loudash'
import type { TOcservFeatures, TOcservFeaturesForAllSettings } from './types.d.ts'
import type { TOcservConfigServer } from './components/server.d.ts'
import type { TOcservConfigVpn } from './components/vpn.d.ts'
import {
  ocservConfigVhostKeys,
  ocservConfigVhostSpec,
  type TOcservConfigVhost,
  type TOcservConfigVhostKeysNames,
} from './config.vhost.uc.ts'
import { config, isOptionRenderableValue, option, type CfgSpec } from './render.uc.ts'

// prettier-ignore
export type TOcservConfigMain<F extends TOcservFeatures> =
  & TOcservConfigVhost<F>
  & TOcservConfigServer<F>
  & TOcservConfigVpn<F>

export type TOcservConfigMainWithAllFeatures = TOcservConfigMain<TOcservFeaturesForAllSettings>

export type TOcservConfigMainKeysNames = KeyofUnion<TOcservConfigMainWithAllFeatures>

export const ocservConfigMainKeysWithoutVhost = keys<Record<Exclude<TOcservConfigMainKeysNames, TOcservConfigVhostKeysNames>, null>>({
  auth_timeout: null,
  ban_points_connection: null,
  ban_points_kkdcp: null,
  ban_points_wrong_password: null,
  ban_reset_time: null,
  chroot_dir: null,
  compression_algo_priority: null,
  connect_script: null,
  device: null,
  disconnect_script: null,
  dtls_psk: null,
  host_update_script: null,
  isolate_workers: null,
  listen_proxy_proto: null,
  max_ban_score: null,
  max_clients: null,
  min_reauth_time: null,
  occtl_socket_file: null,
  ping_leases: null,
  rate_limit_ms: null,
  route_add_cmd: null,
  route_del_cmd: null,
  run_as_group: null,
  run_as_user: null,
  sec_mod_scale: null,
  server_drain_ms: null,
  server_stats_reset_time: null,
  socket_file: null,
  tcp_port: null,
  try_mtu_discovery: null,
  udp_port: null,
  use_occtl: null,
  use_utmp: null,
})

export const ocservConfigMainKeys = concat(ocservConfigMainKeysWithoutVhost, ocservConfigVhostKeys)

export const ocservConfigMainSpec: CfgSpec<TOcservConfigMainWithAllFeatures> = {
  ...ocservConfigVhostSpec,

  compression_algo_priority: (name, val) =>
    option(
      name,
      map(toArray(val), (val) => {
        if (isOptionRenderableValue(val)) return val

        const { name, prio } = val

        // prettier-ignore
        return joinWithEmpty([
          isString(name) ? name : guardNever(name),
          isNumber(prio) ? prio : guardNever(prio),
        ], ':')
      }),
    ),
}

export function renderOcservConfigMain<F extends TOcservFeatures>(_features: F, cfg: FixOptionals<TOcservConfigMain<F>>): string {
  // @ts-expect-error
  return config(cfg, ocservConfigMainSpec)
}
