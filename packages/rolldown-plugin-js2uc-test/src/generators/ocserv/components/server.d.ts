import type { TValue, TOcservFeatures } from '../types.d.ts'
import type { TOcservConfigServerSession, TOcservConfigVhostServerSession } from './server.session.d.ts'
import type { TOcservConfigServerNet, TOcservConfigVhostServerNet } from './server.net.d.ts'
import type { TOcservConfigServerProc, TOcservConfigVhostServerProc } from './server.proc.d.ts'

export type * from './server.session.d.ts'
export type * from './server.net.d.ts'
export type * from './server.proc.d.ts'

// prettier-ignore
export type TOcservConfigServer<F extends TOcservFeatures> =
  & TOcservConfigServerProc<F>
  & TOcservConfigServerNet
  & TOcservConfigServerSession<F>
  & {
    /**
     * The system command to use to setup a route.
     *
     * - `%{R}` will be replaced with the route/mask;
     * - `%{RI}` with the route in CIDR format;
     * - `%{D}` with the (tun) device.
     *
     * The following example is from linux systems.
     * `%{R}` should be something like `192.168.2.0/255.255.255.0` and `%{RI}`- `192.168.2.0/24` (the argument of `iroute`).
     */
    route_add_cmd?: TValue<'ip route add %{R} dev %{D}'>
    /** @see `route_add_cmd` */
    route_del_cmd?: TValue<'ip route delete %{R} dev %{D}'>
    /**
     * Script to call when a client connects and obtains an IP.
     *
     * The following parameters are passed on the environment.
     * `REASON`, `VHOST`, `USERNAME`, `GROUPNAME`, `DEVICE`, `IP_REAL` (the real IP of the client),
     * `REMOTE_HOSTNAME` (the remotely advertised hostname), `IP_REAL_LOCAL`
     * (the local interface IP the client connected), `IP_LOCAL`
     * (the local IP in the P-t-P connection), `IP_REMOTE` (the VPN IP of the client),
     * `IPV6_LOCAL` (the IPv6 local address if there are both IPv4 and IPv6
     * assigned), `IPV6_REMOTE` (the IPv6 remote address), `IPV6_PREFIX`, and
     * `ID` (a unique numeric ID); `REASON` may be `connect` or `disconnect`.
     *
     * In addition the following variables `OCSERV_ROUTES` (the applied routes for this
     * client), `OCSERV_NO_ROUTES`, `OCSERV_DNS` (the DNS servers for this client),
     * will contain a space separated list of routes or DNS servers. A version
     * of these variables with the `4` or `6` suffix will contain only the IPv4 or
     * IPv6 values.
     *
     * The connect script must return zero as exit code, or the
     * client connection will be refused.
     *
     * The disconnect script will receive the additional values: `STATS_BYTES_IN`,
     * `STATS_BYTES_OUT`, `STATS_DURATION` that contain a 64-bit counter of the bytes
     * output from the tun device, and the duration of the session in seconds.
     */
    connect_script?: TValue<'/usr/bin/myscript'>
    /** @see `connect_script` */
    disconnect_script?: TValue<'/usr/bin/myscript'>
    /**
     * This script is to be called when the client's advertised hostname becomes
     * available. It will contain REASON with "host-update" value and the
     * variable REMOTE_HOSTNAME in addition to the connect variables.
     */
    host_update_script?: TValue
  }

// prettier-ignore
export type TOcservConfigVhostServer<F extends TOcservFeatures> =
  & TOcservConfigVhostServerProc
  & TOcservConfigVhostServerNet<F>
  & TOcservConfigVhostServerSession<F>
  & {
    /**
     * Configuration files that will be applied per user connection or
     * per group. Each file name on these directories must match the username
     * or the groupname.
     */
    config_per_user?: TValue<'/etc/ocserv/config-per-user/'>
    /** @see `config_per_user` */
    config_per_group?: TValue<'/etc/ocserv/config-per-group/'>
    /**
     * When `config-per-xxx` is specified and there is no group or user that
     * matches, then utilize the following configuration.
     */
    default_user_config?: TValue<'/etc/ocserv/defaults/user.conf'>
    /** @see `default_user_config` */
    default_group_config?: TValue<'/etc/ocserv/defaults/group.conf'>
  }
