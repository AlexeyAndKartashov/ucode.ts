import type { FixOptionals, KeyofUnion, PickUnion } from 'ucode-tsutils'
import { intersect, pick } from 'loudash'
import type { HostnameExample } from 'ip-utils'
import type {
  TOcservFeatures,
  TOcservFeaturesForAllSettings,
  Multiline,
  TValue,
  TValueBoolean,
  TValueIp4,
  TValueIp6,
  TValueRoute,
} from './types.d.ts'
import type { TOcservConfigVhostVpnNet } from './components/vpn.net.d.ts'
import type { TOcservConfigVhostServerNetBase } from './components/server.net.d.ts'
import type { TOcservConfigVhostServerSession, TOcservConfigVhostServerSessionBase } from './components/server.session.d.ts'
import type { TOcservConfigVhostServerProc } from './components/server.proc.d.ts'
import { config, type CfgSpec } from './render.uc.ts'
import { ocservConfigMainKeys, ocservConfigMainSpec } from './config.main.uc.ts'

export type TOcservConfigPersonal<F extends Pick<TOcservFeatures, 'ANYCONNECT_CLIENT_COMPAT'>> = PickUnion<
  TOcservConfigVhostVpnNet,
  | 'restrict_user_to_routes'
  | 'tunnel_all_dns'
  | 'route'
  | 'no_route'
  | 'split_dns'
  | 'dns'
  | 'ipv4_dns'
  | 'ipv6_dns'
  | 'nbns'
  | 'ipv4_nbns'
  | 'ipv6_nbns'
  | 'ipv4_network'
  | 'ipv4_netmask'
  | 'ipv6_network'
  | 'ipv6_subnet_prefix'
  | 'rx_data_per_sec'
  | 'tx_data_per_sec'
  | 'mtu'
  | 'net_priority'
  | 'restrict_user_to_ports'
> &
  PickUnion<
    TOcservConfigVhostServerSessionBase,
    'session_timeout' | 'dpd' | 'mobile_dpd' | 'idle_timeout' | 'mobile_idle_timeout' | 'keepalive' | 'deny_roaming' | 'max_same_clients'
  > &
  PickUnion<TOcservConfigVhostServerNetBase, 'client_bypass_protocol'> &
  (F['ANYCONNECT_CLIENT_COMPAT'] extends true ? PickUnion<TOcservConfigVhostServerSession<TOcservFeaturesForAllSettings>, 'user_profile'>
  : {}) &
  PickUnion<TOcservConfigVhostServerProc, 'cgroup' | 'stats_report_time'> & {
    /**
     * Will prevent a UDP session for that specific user or group
     */
    no_udp?: TValueBoolean
    /**
     * Allows one to add routes on the server based on a user or group.
     * The syntax depends on the input accepted
     * by the commands `route-add-cmd` and `route-del-cmd`.
     */
    iroute?: Multiline<TValueRoute>
    explicit_ipv4?: TValueIp4
    explicit_ipv6?: TValueIp6
    /**
     * Will set a hostname to override any proposed by the user
     */
    hostname?: TValue<HostnameExample>
  }

export type TOcservConfigPersonalWithAllFeatures = TOcservConfigPersonal<TOcservFeaturesForAllSettings>

export type TOcservConfigPersonalKeysNames = KeyofUnion<TOcservConfigPersonalWithAllFeatures>

export const ocservConfigPersonalKeys = keys<Record<TOcservConfigPersonalKeysNames, null>>({
  cgroup: null,
  client_bypass_protocol: null,
  deny_roaming: null,
  dns: null,
  dpd: null,
  explicit_ipv4: null,
  explicit_ipv6: null,
  hostname: null,
  idle_timeout: null,
  ipv4_dns: null,
  ipv4_nbns: null,
  ipv4_netmask: null,
  ipv4_network: null,
  ipv6_dns: null,
  ipv6_nbns: null,
  ipv6_network: null,
  ipv6_subnet_prefix: null,
  iroute: null,
  keepalive: null,
  max_same_clients: null,
  mobile_dpd: null,
  mobile_idle_timeout: null,
  mtu: null,
  nbns: null,
  net_priority: null,
  no_route: null,
  no_udp: null,
  restrict_user_to_ports: null,
  restrict_user_to_routes: null,
  route: null,
  rx_data_per_sec: null,
  session_timeout: null,
  split_dns: null,
  stats_report_time: null,
  tunnel_all_dns: null,
  tx_data_per_sec: null,
  user_profile: null,
})

export const ocservConfigPersonalSpec: CfgSpec<TOcservConfigPersonalWithAllFeatures> = {
  ...pick(ocservConfigMainSpec, intersect(ocservConfigMainKeys, ocservConfigPersonalKeys)),
}

export function renderOcservConfigPersonal<F extends TOcservFeatures>(_features: F, cfg: FixOptionals<TOcservConfigPersonal<F>>): string {
  // @ts-expect-error
  return config(cfg, ocservConfigPersonalSpec)
}
