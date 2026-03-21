import type { FixOptionals, KeyofUnion, UnwrapArray } from 'ucode-tsutils'
import {
  entries,
  guardNever,
  isArray,
  isBoolean,
  isNonEmpty,
  isNonNullable,
  isNullable,
  isNumber,
  isString,
  joinNonEmpty,
  mapJoinNonEmpty,
  toArray,
} from 'loudash'
import type { TOcservFeatures, TOcservFeaturesForAllSettings } from './types.d.ts'
import type { TOcservAuthPam, TOcservAuthRadius, TOcservConfigVhostServer } from './components/server.d.ts'
import type { TOcservConfigVhostVpn } from './components/vpn.d.ts'
import { config, isOptionRenderableValue, option, type CfgSpec, type TOcservOptionRenderableValue } from './render.uc.ts'

// prettier-ignore
export type TOcservConfigVhost<F extends TOcservFeatures> =
  & TOcservConfigVhostServer<F>
  & TOcservConfigVhostVpn<F>

export type TOcservConfigVhostWithAllFeatures = TOcservConfigVhost<TOcservFeaturesForAllSettings>

export type TOcservConfigVhostKeysNames = KeyofUnion<TOcservConfigVhostWithAllFeatures>

export const ocservConfigVhostKeys = keys<Record<TOcservConfigVhostKeysNames, null>>({
  acct: null,
  append_routes: null,
  auth: null,
  auto_select_group: null,
  banner: null,
  ca_cert: null,
  camouflage: null,
  camouflage_file: null,
  camouflage_headers_file: null,
  camouflage_realm: null,
  camouflage_secret: null,
  cert_group_oid: null,
  cert_user_oid: null,
  cgroup: null,
  cisco_client_compat: null,
  cisco_svc_client_compat: null,
  client_bypass_protocol: null,
  compression: null,
  config_per_group: null,
  config_per_user: null,
  cookie_timeout: null,
  crl: null,
  custom_header: null,
  debug_no_secmod_stats: null,
  default_domain: null,
  default_group_config: null,
  default_select_group: null,
  default_user_config: null,
  deny_roaming: null,
  dh_params: null,
  dns: null,
  dpd: null,
  dtls_legacy: null,
  enable_auth: null,
  expose_iroutes: null,
  idle_timeout: null,
  included_http_headers: null,
  ipv4_dns: null,
  ipv4_nbns: null,
  ipv4_netmask: null,
  ipv4_network: null,
  ipv6_dns: null,
  ipv6_nbns: null,
  ipv6_network: null,
  ipv6_prefix: null,
  ipv6_subnet_prefix: null,
  keepalive: null,
  key_pin: null,
  kkdcp: null,
  listen_host: null,
  listen_host_is_dyndns: null,
  listen_netns: null,
  log_level: null,
  match_dtls_and_tls: null,
  max_same_clients: null,
  mobile_dpd: null,
  mobile_idle_timeout: null,
  mtu: null,
  nbns: null,
  net_priority: null,
  no_compress_limit: null,
  no_route: null,
  ocsp_response: null,
  output_buffer: null,
  persistent_cookies: null,
  pid_file: null,
  pin_file: null,
  pre_login_banner: null,
  predictable_ips: null,
  proxy_url: null,
  rekey_method: null,
  rekey_time: null,
  restrict_user_to_ports: null,
  restrict_user_to_routes: null,
  route: null,
  rx_data_per_sec: null,
  select_group: null,
  select_group_by_url: null,
  server_cert: null,
  server_key: null,
  session_timeout: null,
  split_dns: null,
  srk_pin: null,
  srk_pin_file: null,
  stats_report_time: null,
  switch_to_tcp_timeout: null,
  tls_priorities: null,
  tunnel_all_dns: null,
  tx_data_per_sec: null,
  udp_listen_host: null,
  user_profile: null,
})

function renderAuthPam(pam: FixOptionals<TOcservAuthPam>): TOcservOptionRenderableValue {
  if (isOptionRenderableValue(pam)) return pam

  const { type, gid_min, ...rest } = pam
  guardNever(rest)

  // prettier-ignore
  return joinNonEmpty(
    [
      type,
      isNumber(gid_min)
        ? `[gid-min=${gid_min}]`
        : isNonNullable(gid_min) ? `[gid-min=${guardNever(gid_min)}]` : null,
    ],
    '',
  )
}

function renderAuthRadius(radius: FixOptionals<TOcservAuthRadius>): TOcservOptionRenderableValue {
  if (isOptionRenderableValue(radius)) return radius

  const { type, config, groupconfig, nas_identifier, ...rest } = radius
  guardNever(rest)

  // prettier-ignore
  const opts = joinNonEmpty(
    [
      isString(config)
        ? isNonEmpty(config) ? `config=${config}` : null
        : `config=${guardNever(config)}`,
      isBoolean(groupconfig)
        ? groupconfig ? 'groupconfig=true' : null
        : isNonNullable(groupconfig) ? `groupconfig=${guardNever(groupconfig)}` : null,
      isString(nas_identifier)
        ? isNonEmpty(nas_identifier) ? `nas-identifier=${nas_identifier}` : null
        : isNonNullable(nas_identifier) ? `nas-identifier=${guardNever(nas_identifier)}` : null,
    ],
    ',',
  )

  return joinNonEmpty([type, isNonEmpty(opts) ? `[${opts}]` : null], '')
}

function renderAuth(auth: FixOptionals<UnwrapArray<TOcservConfigVhostWithAllFeatures['auth']>>): TOcservOptionRenderableValue {
  if (isOptionRenderableValue(auth)) return auth

  const { type } = auth
  switch (type) {
    case 'certificate':
      return type

    case 'plain': {
      const { type: _, passwd, otp, stealth_users, ...rest } = auth
      guardNever(rest)

      // prettier-ignore
      const opts = joinNonEmpty(
        [
          isString(passwd)
            ? isNonEmpty(passwd) ? `passwd=${passwd}` : null
            : isNonNullable(passwd) ? `passwd=${guardNever(passwd)}` : null,
          isString(otp)
            ? isNonEmpty(otp) ? `otp=${otp}` : null
            : isNonNullable(otp) ? `otp=${guardNever(otp)}` : null,
          isString(stealth_users)
            ? isNonEmpty(stealth_users) ? `stealth-users=${stealth_users}` : null
            : isNonNullable(stealth_users) ? `stealth-users=${guardNever(stealth_users)}` : null,
        ],
        ',',
      )

      return joinNonEmpty([type, isNonEmpty(opts) ? `[${opts}]` : null], '')
    }

    case 'pam':
      return renderAuthPam(auth)

    case 'radius':
      return renderAuthRadius(auth)

    case 'gssapi':
      const { type: _, keytab, require_local_user_map, tgt_freshness_time, gid_min, ...rest } = auth
      guardNever(rest)

      // prettier-ignore
      const opts = joinNonEmpty([
        isString(keytab)
          ? isNonEmpty(keytab) ? `keytab=${keytab}` : null
          : isNonNullable(keytab) ? `keytab=${guardNever(keytab)}` : null,
        isBoolean(require_local_user_map)
          ? require_local_user_map ? 'require-local-user-map=true' : null
          : isNonNullable(require_local_user_map) ? `require-local-user-map=${guardNever(require_local_user_map)}` : null,
        isNumber(gid_min)
          ? `gid-min=${gid_min}`
          : isNonNullable(gid_min) ? `gid-min=${guardNever(gid_min)}` : null,
        isNumber(tgt_freshness_time)
          ? `tgt-freshness-time=${tgt_freshness_time}`
          : isNonNullable(tgt_freshness_time) ? `tgt-freshness-time=${guardNever(tgt_freshness_time)}` : null,
      ], ',')

      return joinNonEmpty([type, isNonEmpty(opts) ? `[${opts}]` : null], '')

    case 'oidc': {
      const { type: _, config, ...rest } = auth
      guardNever(rest)

      // prettier-ignore
      return joinNonEmpty(
        [
          type,
          isString(config)
            ? isNonEmpty(config) ? `[config=${config}]` : null
            : isNonNullable(config) ? `[config=${guardNever(config)}]` : null,
        ],
        '',
      )
    }
    default:
      return guardNever(auth)
  }
}

export const ocservConfigVhostSpec: CfgSpec<TOcservConfigVhostWithAllFeatures> = {
  auth: (name, auth) => option(name, isArray(auth) ? map(auth, renderAuth) : renderAuth(auth)),

  acct: (name, acct) =>
    option(name, () => {
      if (isOptionRenderableValue(acct)) return acct

      const { type } = acct
      switch (type) {
        case 'pam':
          return renderAuthPam(acct)
        case 'radius':
          return renderAuthRadius(acct)
        default:
          return guardNever(acct)
      }
    }),
  enable_auth: (name, enable_auth) => option(name, isArray(enable_auth) ? map(enable_auth, renderAuth) : renderAuth(enable_auth)),

  kkdcp: (name, kkdcp) =>
    option(
      name,
      map(toArray(kkdcp), (kkdcp) => {
        if (isOptionRenderableValue(kkdcp)) return kkdcp

        const { path, realm, server, ...rest } = kkdcp
        guardNever(rest)

        // prettier-ignore
        return joinNonEmpty(
          [
            isString(path)
              ? isNonEmpty(path) ? path : null
              : guardNever(path),
            isString(realm)
              ? isNonEmpty(realm) ? realm : null
              : guardNever(realm),
            isString(server)
              ? isNonEmpty(server) ? server : null
              : guardNever(server),
          ],
          ' ',
        )
      }),
    ),

  restrict_user_to_ports: (name, val) =>
    option(
      name,
      map(toArray(val), (val) => {
        if (isOptionRenderableValue(val)) return val

        const { negate, ...rest } = val

        const res = mapJoinNonEmpty(
          entries(rest),
          ([proto, port]) => {
            switch (proto) {
              case 'tcp':
              case 'udp':
              case 'icmp':
              case 'icmpv6':
              case 'sctp':
              case 'esp':
                switch (true) {
                  case isNullable(port):
                    return port
                  case isBoolean(port):
                    return port ? `${proto}()` : null
                  default:
                    return mapJoinNonEmpty(toArray(port), (port) => `${proto}(${isNumber(port) ? port : guardNever(port)})`, ', ')
                }
              default:
                return `${guardNever(proto)}(${port})`
            }
          },
          ', ',
        )

        return negate ? `!(${res})` : res
      }),
    ),

  select_group: (name, val) =>
    option(
      name,
      map(toArray(val), (val) => {
        if (isOptionRenderableValue(val)) return val

        const { name, friendly, ...rest } = val
        guardNever(rest)

        return joinNonEmpty(
          [
            name,
            // prettier-ignore
            isString(friendly)
              ? isNonEmpty(friendly) ? `[${friendly}]` : null
              : isNonNullable(friendly) ? `[${guardNever(friendly)}]` : null,
          ],
          '',
        )
      }),
    ),

  default_domain: (name, val) => option(name, joinNonEmpty(toArray(val), ' ')),

  included_http_headers: (name, val) => option(name, val, { quoteValue: false }),

  camouflage_secret: (name, val) => option(name, val, { kebabCaseName: false }),
  camouflage_realm: (name, val) => option(name, val, { kebabCaseName: false }),
  camouflage_headers_file: (name, val) => option(name, val, { kebabCaseName: false }),
  camouflage_file: (name, val) => option(name, val, { kebabCaseName: false }),
}

export function renderOcservConfigVhost<F extends TOcservFeatures>(_features: F, cfg: FixOptionals<TOcservConfigVhost<F>>): string {
  // @ts-expect-error
  return config(cfg, ocservConfigVhostSpec)
}
