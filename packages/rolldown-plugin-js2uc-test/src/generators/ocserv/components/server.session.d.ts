import type { MaybeArray, RequiredAtLeastOneProperty } from 'ucode-tsutils'
import type { TOcservFeatures, Multiline, TValue, TValueBoolean, TValueNumeric } from '../types.d.ts'

// prettier-ignore
export type TOcservConfigServerSession<F extends Pick<TOcservFeatures, 'HAVE_GSSAPI'>> =
  & TOcservConfigServerSessionBase
  & (F['HAVE_GSSAPI'] extends true ? {
    /** @default 1 */
    ban_points_kkdcp?: TValueNumeric<1>
  } : {})

export type TOcservConfigServerSessionBase = {
  /**
   * The time (in seconds) that a client is allowed to stay connected prior to authentication.
   * The time after which a user will be forced to authenticate or disconnect.
   *
   * @default 1800
   */
  auth_timeout?: TValueNumeric<240>
  /**
   * The time (in seconds) that a client is not allowed to reconnect after
   * a failed authentication attempt.
   *
   * Banning clients in ocserv works with a point system. IP addresses
   * that get a score over that configured number are banned for
   * `min-reauth-time` seconds.
   *
   * @see https://gitlab.com/openconnect/ocserv/-/issues/676
   *
   * This setting should be named as `ban-time`
   */
  min_reauth_time?: TValueNumeric<300>
  /**
   * Limit the number of clients. Unset or set to zero if unknown.
   * In that case the maximum value is ~8k clients.
   */
  max_clients?: TValueNumeric<16>
  /**
   * The time (in seconds) that all score kept for a client is reset.
   *
   * @default 300
   */
  ban_reset_time?: TValueNumeric<1200>
  /**
   * Banning clients in ocserv works with a point system. IP addresses
   * that get a score over that configured number are banned for
   * `min-reauth-time` seconds. By default a wrong password attempt is 10 points,
   * a KKDCP POST is 1 point, and a connection is 1 point. Note that
   * due to different processes being involved the count of points
   * will not be real-time precise. Local subnet IPs are exempt to allow
   * services that check for process health.
   *
   * Set to zero to disable.
   *
   * @default  `ban_points_wrong_password` * 3 (`MAX_PASSWORD_TRIES`) = 30
   */
  max_ban_score?: TValueNumeric<80>
  /** @default 10 */
  ban_points_wrong_password?: TValueNumeric<10>
  /** @default 1 */
  ban_points_connection?: TValueNumeric<1>
}

// prettier-ignore
export type TOcservConfigVhostServerSession<
  F extends Pick<TOcservFeatures, TOcservAuthPlainFeatures | 'HAVE_PAM' | 'HAVE_GSSAPI' | 'HAVE_RADIUS' | 'SUPPORT_OIDC_AUTH' | 'ANYCONNECT_CLIENT_COMPAT' | 'CAMOUFLAGE_PATCH'>,
> =
  & TOcservConfigVhostServerSessionBase
  & {
    /**
     * User authentication method. To require multiple methods to be
     * used for the user to login, add multiple auth directives. The values
     * in the 'auth' directive are `AND` composed (if multiple all must
     * succeed).
     * Available options: `certificate`, `plain`, `pam`, `radius`, `gssapi`.
     * Note that authentication methods utilizing passwords cannot be
     * combined (e.g., the `plain`, `pam` or `radius` methods).
     *
     * - `certificate`:
     * This indicates that all connecting users must present a certificate.
     * The username and user group will be then extracted from it (see
     * `cert-user-oid` and `cert-group-oid`). The certificate to be accepted
     * it must be signed by the CA certificate as specified in `ca-cert` and
     * it must not be listed in the CRL, as specified by the `crl option.
     *
     * - `pam[gid-min=1000]`:
     * This enabled PAM authentication of the user. The `gid-min` option is used
     * by `auto-select-group` option, in order to select the minimum valid group ID.
     *
     * - `plain[passwd=/etc/ocserv/ocpasswd,otp=/etc/ocserv/users.otp,stealth-users=/etc/ocserv/stealth-users]`:
     * The plain option requires specifying a password file which contains entries of the following format:
     * `username:groupname1,groupname2:encoded-password`
     * One entry must be listed per line, and `ocpasswd` should be used
     * to generate password entries. The `otp` suboption allows one to specify
     * an oath password file to be used for one time passwords; the format of
     * the file is described in https://github.com/archiecobbs/mod-authn-otp/wiki/UsersFile
     * The `stealth-users` suboption allows one to specify text file with space/tab/line-separated usernames
     * on behalf of which authentication will occur when entering the password of these users.
     * Initial authentication must occur on behalf of an existing user.
     * At the time of authentication, all group-options (`select-group`, `select-group-by-url`,
     * `default-select-group`, `auto-select-group`, etc) are applied to stealth users.
     * In combination with the `otp` suboption otp-password must be entered from the original user.
     *
     * - `radius[config=/etc/radiusclient/radiusclient.conf,groupconfig=true,nas-identifier=name]`:
     * The radius option requires specifying freeradius-client configuration
     * file. If the groupconfig option is set, then `config-per-user`/`config-per-group` will be overridden,
     * and all configuration will be read from radius. That also includes the
     * `Acct-Interim-Interval`, and `Session-Timeout` values.
     * See `doc/README-radius.md` for the supported radius configuration attributes.
     *
     * - `gssapi[keytab=/etc/key.tab,require-local-user-map=true,tgt-freshness-time=900]`:
     * The gssapi option allows one to use authentication methods supported by GSSAPI,
     * such as Kerberos tickets with ocserv. It should be best used as an alternative
     * to PAM (i.e., have `pam` in `auth` and `gssapi` in `enable-auth`), to allow users with
     * tickets and without tickets to login. The default value for `require-local-user-map`
     * is `true`. The `tgt-freshness-time` if set, it would require the TGT tickets presented
     * to have been issued within the provided number of seconds. That option is used to
     * restrict logins even if the KDC provides long time TGT tickets.
     *
     * ---
     *
     * - `TAuthTypesWithMod` ([`plain`, `pam`, `radius`, `gssapi`, `oidc`](https://gitlab.com/openconnect/ocserv/-/blob/acf8c5bc6a9c2d889e7b9aac3b4ec1dcba36a12a/src/config.c#L195-216)) [can't combine](https://gitlab.com/openconnect/ocserv/-/blob/acf8c5bc6a9c2d889e7b9aac3b4ec1dcba36a12a/src/config.c#L271) with any other of `TAuthTypesWithMod`;
     * - all `auth` methods are used with `AND` logic and is considered the primary;
     * - all `enable_auth` methods are used with `OR` logic and is considered the alternative;
     * - primary `auth` merged with `enable_auth` to one array;
     * - in this array:
     *    - - [only one](https://gitlab.com/openconnect/ocserv/-/blob/acf8c5bc6a9c2d889e7b9aac3b4ec1dcba36a12a/src/config.c#L218) method with password authentication (`TAuthTypesWithPass`: [`plain`, `pam`, `radius`](https://gitlab.com/openconnect/ocserv/-/blob/acf8c5bc6a9c2d889e7b9aac3b4ec1dcba36a12a/src/vpn.h#L121)) is allowed;
     *    - - [`MAX_AUTH_METHODS`](https://gitlab.com/openconnect/ocserv/-/blob/acf8c5bc6a9c2d889e7b9aac3b4ec1dcba36a12a/src/vpn.h#L179) (`4`) methods is allowed (all `auth` methods count as `1`).
     */
    auth:
      | TOcservAuthTypesWithoutMod
      | TOcservAuthTypesWithoutMod[]
      | TOcservAuthTypesWithMod<F>
      | [TOcservAuthTypesWithMod<F>, ...TOcservAuthTypesWithoutMod[]]
      | [...TOcservAuthTypesWithoutMod[], TOcservAuthTypesWithMod<F>]
    /**
     * Specify alternative authentication methods that are sufficient
     * for authentication. That is, if set, any of the methods enabled
     * will be sufficient to login, irrespective of the main `auth` entries.
     * When multiple options are present, they are `OR` composed (any of them
     * succeeding allows login).
     *
     * @see `auth`
     */
    enable_auth?: MaybeArray<TOcservAuthTypesWithMod<F> | TOcservAuthTypesWithoutMod>
    /**
     * Accounting methods available:
     * - `radius`: can be combined with any authentication method, it provides
     *             radius accounting to available users (see also stats-report-time).
     *
     * - `pam`: can be combined with any authentication method, it provides
     *          a validation of the connecting user's name using PAM. It is
     *          superfluous to use this method when authentication is already
     *          PAM.
     *
     * Only one accounting method can be specified.
     */
    acct?: TOcservAuthAcct<F>
  }
  & (F['ANYCONNECT_CLIENT_COMPAT'] extends true ? {
    /**
     * Client profile xml. This can be used to advertise alternative servers
     * to the client. A minimal file can be:
     * ```xml
     * <?xml version="1.0" encoding="UTF-8"?>
     * <AnyConnectProfile xmlns="http://schemas.xmlsoap.org/encoding/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://schemas.xmlsoap.org/encoding/ AnyConnectProfile.xsd">
     *   <ServerList>
     *     <HostEntry>
     *       <HostName>VPN Server name</HostName>
     *       <HostAddress>localhost</HostAddress>
     *       <UserGroup>group_name</UserGroup>
     *     </HostEntry>
     *   </ServerList>
     * </AnyConnectProfile>
     * ```
     *
     * Other fields may be used by some of the CISCO clients.
     * This file must be accessible from inside the worker's chroot.
     * Note that:
     *  - enabling this option is not recommended as it will allow the
     *    worker processes to open arbitrary files (when `isolate-workers` is
     *    set to true).
     *  - This option cannot be set per-user or per-group; only the global
     *    version is being sent to client.
     */
    user_profile?: TValue
  } : {})
  & (F['HAVE_GSSAPI'] extends true ? {
    /**
     * This option allows you to specify a URL location where a client can
     * post using MS-KKDCP, and the message will be forwarded to the provided
     * KDC server. That is a translation URL between HTTP and Kerberos.
     * In MIT kerberos you'll need to add in realms:
     * ```
     *   EXAMPLE.COM = {
     *     kdc = https://ocserv.example.com/KdcProxy
     *     http_anchors = FILE:/etc/ocserv-ca.pem
     *   }
     * ```
     * In some distributions the krb5-k5tls plugin of kinit is required.
     *
     * Option is available in ocserv, when compiled with GSSAPI support.
     */
    kkdcp?: Multiline<
      | TValue<'/KdcProxy KERBEROS.REALM udp@127.0.0.1:88' | '/KdcProxy KERBEROS.REALM tcp@127.0.0.1:88' | '/KdcProxy KERBEROS.REALM tcp@[::1]:88', `${string} ${string} ${('tcp' | 'udp')}@${string}`>
      | {
        path: TValue<'/KdcProxy'>
        /** max length: `MAX_KRB_REALMS` (`16`) */
        realm: TValue<'KERBEROS.REALM'>
        server: TValue<`${'tcp' | 'udp'}@${('127.0.0.1:88' | '[::1]:88')}`, `${('tcp' | 'udp')}@${string}`>
      }
    >
  } : {})
  & (F['CAMOUFLAGE_PATCH'] extends true ? {
    /**
     * Text file with http response headers (once http header per line without any empty lines and with required trailing empty line)
     * for unauthorized requests.
     *
     * These headers will be placed instead of standard leading `HTTP/1.1 401 Unauthorized` header.
     */
    camouflage_headers_file?: TValue
    /**
     * Text file with html response for unauthorized requests.
     * It will be sent instead of standard `<html><body><h1>401 Unauthorized</h1></body></html>` content.
     */
    camouflage_file?: TValue
  } : {})

// prettier-ignore
export type TOcservConfigVhostServerSessionBase =
  {
    /**
     * The object identifier that will be used to read the user ID in the client
     * certificate. The object identifier should be part of the certificate's DN
     * Useful OIDs are:
     * - CN: `2.5.4.3`
     * - UID: `0.9.2342.19200300.100.1.1`
     * - `SAN(rfc822name)`
     *
     * Requried if `auth` has `certificate`
     *
     * @default '0.9.2342.19200300.100.1.1'
     */
    cert_user_oid?: '2.5.4.3' | '0.9.2342.19200300.100.1.1' | 'SAN(rfc822name)'
    /**
     * The object identifier that will be used to read the user group in the
     * client certificate. The object identifier should be part of the certificate's
     * DN. If the user may belong to multiple groups, then use multiple such fields
     * in the certificate's DN. Useful OIDs are:
     * - OU (organizational unit): `2.5.4.11`
     *
     * @default '2.5.4.11'
     */
    cert_group_oid?: '2.5.4.11'
    /**
     * A banner to be displayed on clients after connection
     *
     * Max length - `256`
     */
    banner?: TValue
    /**
     * A banner to be displayed on clients before connection
     */
    pre_login_banner?: TValue<'Welcome'>
    /**
     * Limit the number of identical clients (i.e., users connecting
     * multiple times). Unset or set to zero for unlimited.
     */
    max_same_clients?: TValueNumeric<2>
    /**
     * Groups that a client is allowed to select from.
     * A client may belong in multiple groups, and in certain use-cases
     * it is needed to switch between them. For these cases the client can
     * select
     *  1. during authentication via a dropdown menu
     *  2. by connecting to a url like `vpn.example.com/group_name`
     *     (when `select-group-by-url` is true)
     *
     * Add multiple entries for multiple groups. Note that the
     * groups are global and cannot be overridden per vhost.
     * The group may be followed by a user-friendly name in brackets.
     *
     * Only applied with `plain`, `pam` and `gssapi`.
     */
    select_group?: Multiline<
      | TValue<'group1' | 'group2[My special group]'>
      | {
          name: TValue<'group1'>
          friendly?: TValue<'My special group'>
        }
    >
    /**
     * Allow easy selection of the authgroup by the user by enabling
     * a URL such as `vpn.example.com/group_name` that the user can
     * connect, that will not prompt for the group. Default is disabled.
     *
     * Will enebled automatically when `cisco_client_compat` is enabled
     */
    select_group_by_url?: TValueBoolean
    /**
     * The name of the (virtual) group that if selected it would assign the user
     * to its default group.
     */
    default_select_group?: TValue<'DEFAULT'>
    /**
     * Instead of specifying manually all the allowed groups, you may instruct
     * ocserv to scan all available groups and include the full list. This
     * option will scan on startup available groups (e.g., from the password file,
     * or PAM) and offer these.
     *
     * Only applicable with `plain`, `pam` and `gssapi`
     */
    auto_select_group?: TValueBoolean
    /**
     * Keepalive in seconds
     *
     * @default 3600
     */
    keepalive?: TValueNumeric<32400>
    /**
     * If using DTLS, and no UDP traffic is received for this
     * many seconds, attempt to send future traffic over the TCP
     * connection instead, in an attempt to wake up the client
     * in the case that there is a NAT and the UDP translation
     * was deleted. If this is unset, do not attempt to use this
     * recovery mechanism.
     */
    switch_to_tcp_timeout?: TValueNumeric<25>
    /**
     * Dead peer detection in seconds.
     *
     * Note that when the client is behind a NAT this value
     * needs to be short enough to prevent the NAT disassociating
     * his UDP session from the port number. Otherwise the client
     * could have his UDP connection stalled, for several minutes.
     *
     * @default 60
     */
    dpd?: TValueNumeric<90>
    /**
     * Dead peer detection for mobile clients.
     *
     * That needs to be higher to prevent such clients being awaken too
     * often by the DPD messages, and save battery.
     * The mobile clients are distinguished from the header
     * 'X-AnyConnect-Identifier-Platform'.
     *
     * @default =`dpd`
     */
    mobile_dpd?: TValueNumeric<1800>
    /**
     * ReKey time (in seconds).
     *
     * ocserv will ask the client to refresh keys periodically once
     * this amount of seconds is elapsed. Set to zero to disable (note
     * that, some clients fail if rekey is disabled).
     *
     * @default 86400 (= `60 * 60 * 24`)
     */
    rekey_time?: TValueNumeric<172800>
    /**
     * ReKey method.
     *
     *  - `ssl`: Will perform an efficient rehandshake on the channel allowing
     *           a seamless connection during rekey.
     *  - `new-tunnel`: Will instruct the client to discard and re-establish the channel.
     *                  Use this option only if the connecting clients have issues with the ssl
     *                  option.
     *
     * @default 'new-tunnel'
     */
    rekey_method?: 'ssl' | 'new-tunnel'
    /**
     * Cookie timeout (in seconds)
     * Once a client is authenticated he's provided a cookie with
     * which he can reconnect. That cookie will be invalidated if not
     * used within this timeout value. This cookie remains valid, during
     * the user's connected time, and after user disconnection it
     * remains active for this amount of time. That setting should allow a
     * reasonable amount of time for roaming between different networks.
     *
     * The time after a disconnection the cookie is valid.
     * In seconds.
     *
     * @default 120
     */
    cookie_timeout?: TValueNumeric<300>
    /**
     * If this is enabled (not recommended) the cookies will stay
     * valid even after a user manually disconnects, and until they
     * expire. This may improve roaming with some broken clients.
     */
    persistent_cookies?: TValueBoolean
    /**
     * The time (in seconds) that a client is allowed to stay connected.
     * Unset to disable. When set a client will be disconnected after being
     * continuously connected for this amount of time, and its cookies will
     * be invalidated (i.e., re-authentication will be required).
     */
    session_timeout?: TValueNumeric<86400>
    /**
     * The time (in seconds) that a client is allowed to stay idle (no traffic)
     * before being disconnected. Unset to disable.
     */
    idle_timeout?: TValueNumeric<1200>
    /**
     * The time (in seconds) that a mobile client is allowed to stay idle (no
     * traffic) before being disconnected. Unset to disable.
     *
     * @default -1
     */
    mobile_idle_timeout?: TValueNumeric<2400>
    /**
     * Whether roaming is allowed, i.e., if true a cookie is
     * restricted to a single IP address and cannot be reused
     * from a different IP.
     */
    deny_roaming?: TValueBoolean
    /**
     * This option allows one to forward a proxy. The special keywords `%{U}`
     * and `%{G}`, if present will be replaced by the username and group name.
     */
    proxy_url?: TValue<'http://example.com/' | 'http://example.com/%{G}/%{U}'>
    /**
     * Option to allow sending arbitrary custom headers to the client after
     * authentication and prior to VPN tunnel establishment. You shouldn't
     * need to use this option normally; if you do and you think that
     * this may help others, please send your settings and reason to
     * the openconnect mailing list. The special keywords `%{U}`
     * and `%{G}`, if present will be replaced by the username and group name.
     */
    custom_header?: Multiline<TValue<'X-My-Header: hi user %{U}, group %{G}'>>
    /**
     * HTTP headers
     */
    included_http_headers?: Multiline<TValue<'Strict-Transport-Security: max-age=31536000 ; includeSubDomains' | 'X-Frame-Options: deny' | 'Clear-Site-Data: "cache","cookies","storage"'>>

    /**
     * This option allows you to enable the camouflage feature of ocserv that makes it look
     * like a web server to unauthorized parties.
     *
     * With `camouflage` enabled, connection to the VPN can be established only if the client provided a specific
     * "secret string" in the connection URL, e.g. `https://example.com/?mysecretkey`,
     * otherwise the server will return HTTP error for all requests.
     */
    camouflage?: TValueBoolean
    /**
     * The URL prefix that should be set on the client (after `?` sign) to pass through the camouflage check,
     * e.g. in case of `mysecretkey`, the server URL on the client should be like `https://example.com/?mysecretkey`.
     */
    camouflage_secret?: TValue
    /**
     * Defines the realm (browser prompt) for HTTP authentication.
     * If no realm is set, the server will return `404 Not found` error instead of `401 Unauthorized`.
     * Better change it from the default value to avoid fingerprinting.
     */
    camouflage_realm?: TValue
  }

/// Auth groups

export type TOcservAuthTypesWithMod<
  F extends Pick<TOcservFeatures, TOcservAuthPlainFeatures | 'HAVE_PAM' | 'HAVE_GSSAPI' | 'HAVE_RADIUS' | 'SUPPORT_OIDC_AUTH'>,
> =
  | TOcservAuthPlain<F>
  | (F['HAVE_PAM'] extends true ? TOcservAuthPam : never)
  | (F['HAVE_GSSAPI'] extends true ? TOcservAuthGssapi : never)
  | (F['HAVE_RADIUS'] extends true ? TOcservAuthRadius : never)
  | (F['SUPPORT_OIDC_AUTH'] extends true ? TOcservAuthOidc : never)

export type TOcservAuthTypesWithoutMod = TOcservAuthCert

export type TOcservAuthTypesWithPass<F extends Pick<TOcservFeatures, TOcservAuthPlainFeatures | 'HAVE_PAM' | 'HAVE_RADIUS'>> =
  | TOcservAuthPlain<F>
  | (F['HAVE_PAM'] extends true ? TOcservAuthPam : never)
  | (F['HAVE_RADIUS'] extends true ? TOcservAuthRadius : never)

export type TOcservAuthAcct<F extends Pick<TOcservFeatures, 'HAVE_PAM' | 'HAVE_RADIUS'>> =
  | (F['HAVE_PAM'] extends true ? TOcservAuthPam : never)
  | (F['HAVE_RADIUS'] extends true ? TOcservAuthRadius : never)

/// Auth types

// prettier-ignore
export type TOcservAuthCert =
  | 'certificate'
  | { type: 'certificate' }

type test = RequiredAtLeastOneProperty<{
  passwd?: TValue<'./sample.passwd'>
  otp?: TValue<'./sample.otp'>
}>

export type TOcservAuthPlainFeatures = 'HAVE_LIBOATH' | 'STEALTH_PATCH'
// prettier-ignore
export type TOcservAuthPlain<F extends Pick<TOcservFeatures, TOcservAuthPlainFeatures>> =
  | TValue<
    | 'plain[passwd=./sample.passwd]'
    | F['HAVE_LIBOATH'] extends true ? 'plain[otp=./sample.otp]' : never
    | `plain[passwd=./sample.passwd${F['HAVE_LIBOATH'] extends true ? ',otp=./sample.otp' : never}${F['STEALTH_PATCH'] extends true ? ',stealth-users=./sample/stealth-users' : never}]`,
    'plain' | `plain[${string}]`
  >
  | (
    & { type: 'plain' }
    & (F['HAVE_LIBOATH'] extends true
        ? RequiredAtLeastOneProperty<{
            passwd?: TValue<'./sample.passwd'>
            otp?: TValue<'./sample.otp'>
          }>
        : { passwd: TValue<'./sample.passwd'> }
      )
    & (F['STEALTH_PATCH'] extends true ? {
        stealth_users?: TValue<'./sample/stealth-users'>
      } : {})
  )

// prettier-ignore
export type TOcservAuthGssapi =
  | TValue<'gssapi' | 'gssapi[keytab=/etc/key.tab,require-local-user-map=true,tgt-freshness-time=900,gid-min=1000]', 'gssapi' | `gssapi[${string}]`>
  | {
    type: 'gssapi'
    keytab?: TValue<'/etc/key.tab'>
    require_local_user_map?: boolean
    tgt_freshness_time?: TValueNumeric<900>
    gid_min?: TValueNumeric<1000>
  }

// prettier-ignore
export type TOcservAuthOidc =
  | TValue<'oidc' | 'oidc[config=./oidc.config]', 'oidc' | `oidc[${string}]`>
  | {
    type: 'oidc'
    config?: TValue<'./oidc.config'>
  }

// prettier-ignore
export type TOcservAuthPam =
  | TValue<'pam' | 'pam[gid-min=1000]', 'pam' | `pam[${string}]`>
  | {
    type: 'pam'
    gid_min?: TValueNumeric<1000>
  }

// prettier-ignore
export type TOcservAuthRadius =
  | TValue<'radius[config=/etc/radiusclient/radiusclient.conf]' | 'radius[config=/etc/radiusclient/radiusclient.conf,groupconfig=true,nas-identifier=SomeNasId]', `radius[${string}]`>
  | {
    type: 'radius'
    config: TValue<'/etc/radiusclient/radiusclient.conf'>
    nas_identifier?: TValue<'SomeNasId'>
    groupconfig?: boolean
  }
