import type { OptionalProp } from 'ucode-tsutils'
import type { Cidr4Like, Cidr6Like, HostnameLike, Ip6PrefixLike } from 'ip-utils'
import type {
  Multiline,
  TValue,
  TValueBoolean,
  TValueIp,
  TValueIp4,
  TValueIp6,
  TValueNumeric,
  TValueRestrictPorts,
  TValueRoute,
} from '../types.d.ts'

export type TOcservConfigVpnNet = {
  /**
   * The name to use for the tun device
   *
   * @default 'vpns'
   */
  device: TValue<'vpns'>
  /**
   * MTU discovery (DPD must be enabled)
   */
  try_mtu_discovery?: TValueBoolean
  /**
   * Prior to leasing any IP from the pool ping it to verify that
   * it is not in use by another (unrelated to this server) host.
   * Only set to true, if there can be occupied addresses in the
   * IP range for leases.
   */
  ping_leases?: TValueBoolean
}

// prettier-ignore
export type TOcservConfigVhostVpnNet =
  & TOcservNetConfig
  & {
    /**
     * The default domain to be advertised. Multiple domains (functional on
     * openconnect clients) can be provided in a space separated list.
     */
    default_domain?: Multiline<
      TValue<'example.com' | 'example.com one.example.com'>
    >
    /**
     * The NBNS server (if any)
     */
    nbns?: Multiline<TValueIp>
    /**
     * The NBNS IPv4 server (if any)
     */
    ipv4_nbns?: Multiline<TValueIp4>
    /**
     * The NBNS IPv6 server (if any)
     */
    ipv6_nbns?: Multiline<TValueIp6>
    /**
     * The advertised DNS server.
     */
    dns?: Multiline<TValueIp>
    /**
     * The advertised DNS IPv4 server.
     */
    ipv4_dns?: Multiline<TValueIp4>
    /**
     * The advertised DNS IPv6 server.
     */
    ipv6_dns?: Multiline<TValueIp6>
    /**
     * Whether to tunnel all DNS queries via the VPN. This is the default
     * when a default route is set.
     */
    tunnel_all_dns?: TValueBoolean
    /**
     * The domains over which the provided DNS should be used. Use
     * multiple lines for multiple domains.
     */
    split_dns?: Multiline<TValue<HostnameLike>>
    /**
     * Use this option to set a link MTU value to the incoming
     * connections. Unset to use the default MTU of the TUN device.
     * Note that the MTU is negotiated using the value set and the
     * value sent by the peer.
     */
    mtu?: TValueNumeric<1420>
    /**
     * The number of packets (of MTU size) that are available in
     * the output buffer. The default is low to improve latency.
     * Setting it higher will improve throughput.
     */
    output_buffer?: TValueNumeric<10>
    /**
     * Unset to enable bandwidth restrictions (in bytes/second). The
     * setting here is global, but can also be set per user or per group.
     * The RX direction refers to received data on the server from the
     * VPN client, and the TX refers to transmitted data by the server
     * to the client.
     */
    rx_data_per_sec?: TValueNumeric<40000>
    /** @see `tx_data_per_sec` */
    tx_data_per_sec?: TValueNumeric<40000>
    /**
     * Whether the generated IPs will be predictable, i.e., IP stays the
     * same for the same user when possible.
     *
     * @default true
     */
    predictable_ips?: TValueBoolean
    /**
     * Routes to be forwarded to the client. If you need the
     * client to forward routes to the server, you may use the
     * `config-per-user`/`config-per-group` or even connect and disconnect scripts.
     *
     * To set the server as the default gateway for the client just
     * comment out all routes from the server, or use the special keyword
     * `default`.
     */
    route?: Multiline<
      | 'default'
      | TValueRoute
    >
    /**
     * Subsets of the routes above that will not be routed by the server.
     */
    no_route?: Multiline<TValueRoute>
    /**
     * If set, the script `/usr/libexec/ocserv-fw` will be called to restrict
     * the user to its allowed routes and prevent him from accessing
     * any other routes. In case of `default`-route, the `no-routes` are restricted.
     * All the routes applied by ocserv can be reverted using
     * `/usr/libexec/ocserv-fw --removeall`.
     * This option can be set globally or in the per-user configuration.
     *
     * Works only with `iptables`.
     *
     * @see https://gitlab.com/openconnect/ocserv/-/issues/397
     */
    restrict_user_to_routes?: TValueBoolean
    /**
     * This option implies `restrict-user-to-routes` set to true. If set, the
     * script `/usr/libexec/ocserv-fw` will be called to restrict the user to
     * access specific ports in the network. This option can be set globally
     * or in the per-user configuration.
     *
     * Works only with `iptables`.
     *
     * @see https://gitlab.com/openconnect/ocserv/-/issues/397
     */
    restrict_user_to_ports?: Multiline<TValueRestrictPorts>
    /**
     * When set to true, all client's iroutes are made visible to all
     * connecting clients except for the ones offering them. This option
     * only makes sense if `config-per-user` is set.
     */
    expose_iroutes?: TValueBoolean
    append_routes?: TValueBoolean
    /**
     * Set the protocol-defined priority (SO_PRIORITY) for packets to
     * be sent. That is a number from 0 to 6 with 0 being the lowest
     * priority. Alternatively this can be used to set the IP Type-
     * Of-Service, by setting it to a hexadecimal number (e.g., 0x20).
     * This can be set per user/group or globally.
     */
    net_priority?:
      | TValueNumeric<3, 0 | 1 | 2 | 3 | 4 | 5 | 6>
      | TValue<'0x01', `0x${string}`>
  }

// prettier-ignore
export type TOcservNetConfig =
  | TOcservNet4Config & TOcservNet6Config
  | (TOcservNet4Config & OptionalProp<TOcservNet6Config, 'ipv6_network'>)
  | (TOcservNet6Config & OptionalProp<TOcservNet4Config, 'ipv4_network'>)

export type TOcservNet4Config =
  | {
      /**
       * The pool of addresses that leases will be given from.
       *
       * If the leases are given via Radius, or via the `explicit-ip` per-user config option
       * then these network values should contain a network with at least a single
       * address that will remain under the full control of ocserv (that is
       * to be able to assign the local part of the tun device address).
       * Note that, you could use addresses from a subnet of your LAN network if you
       * enable [proxy arp in the LAN interface](http://ocserv.openconnect-vpn.net/recipes-ocserv-pseudo-bridge.html);
       * in that case it is recommended to set ping-leases to true.
       */
      ipv4_network: TValue<Cidr4Like>
      ipv4_netmask?: null
    }
  | {
      /**
       * The pool of addresses that leases will be given from.
       *
       * If the leases are given via Radius, or via the `explicit-ip` per-user config option
       * then these network values should contain a network with at least a single
       * address that will remain under the full control of ocserv (that is
       * to be able to assign the local part of the tun device address).
       * Note that, you could use addresses from a subnet of your LAN network if you
       * enable [proxy arp in the LAN interface](http://ocserv.openconnect-vpn.net/recipes-ocserv-pseudo-bridge.html);
       * in that case it is recommended to set ping-leases to true.
       */
      ipv4_network: TValue<Ip4Example>
      ipv4_netmask: TValue<Ip4MaskExample>
    }

// prettier-ignore
export type TOcservNet6Config =
  & (
    | {
        /**
         * The IPv6 subnet that leases will be given from.
         */
        ipv6_network: TValue<Cidr6Like>
        ipv6_prefix?: null
      }
    | {
        /**
         * The IPv6 subnet that leases will be given from.
         */
        ipv6_network: TValue<Ip6Like>
        ipv6_prefix: Ip6PrefixLike
      }
  )
  & {
      /**
       * Specify the size of the network to provide to clients. It is
       * generally recommended to provide clients with a /64 network in
       * IPv6, but any subnet may be specified. To provide clients only
       * with a single IP use the prefix 128.
       *
       * `ipv6_prefix` should be less then `ipv6_subnet_prefix`
       *
       * @default 128
       */
      ipv6_subnet_prefix?: TValueNumeric<Ip6PrefixLike>
    }
