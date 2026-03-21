import type { HostnameExample } from 'ip-utils'
import type { TOcservFeatures, Multiline, TValue, TValueBoolean, TValueNumeric } from '../types.d.ts'

export type TOcservConfigServerNet = {
  /**
   * When the server receives connections from a proxy, like haproxy
   * which supports the proxy protocol, set this to obtain the correct
   * client addresses. The proxy protocol would then be expected in
   * the TCP or UNIX socket (not the UDP one). Although both v1
   * and v2 versions of proxy protocol are supported, the v2 version
   * is recommended as it is more efficient in parsing.
   */
  listen_proxy_proto?: TValueBoolean
  tcp_port: TValueNumeric<443>
  /** required `443` when `cisco_svc_client_compat` is enabled */
  udp_port?: TValueNumeric<443>
  /**
   * Rate limit the number of incoming connections to one every `X` milliseconds
   * (`X` is the provided value), as the secmod backlog grows. This
   * makes the server more resilient (and prevents connection failures) on
   * multiple concurrent connections. Set to zero for no limit.
   */
  rate_limit_ms?: TValueNumeric<100>
  /**
   * AnyConnect client compatibility.
   *
   * This option allows one to disable the DTLS-PSK negotiation (enabled by default).
   * The DTLS-PSK negotiation was introduced in ocserv 0.11.5 to deprecate
   * the pre-draft-DTLS negotiation inherited from AnyConnect. It allows the
   * DTLS channel to negotiate its ciphers and the DTLS protocol version.
   *
   * @default true
   */
  dtls_psk?: TValueBoolean
}

// prettier-ignore
export type TOcservConfigVhostServerNet<F extends Pick<TOcservFeatures, 'OCSERV_WORKER_PROCESS'>> =
  & TOcservConfigVhostServerNetBase
  & (F['OCSERV_WORKER_PROCESS'] extends true
    ? {}
    : {
      /**
       * The password or PIN needed to unlock the key in `server-key` file.
       * Only needed if the file is encrypted or a PKCS #11 object. This
       * is an alternative method to `pin-file`.
       */
      key_pin?: TValueNumeric<1234>
      /**
       * The SRK PIN for TPM.
       * This is an alternative method to `srk-pin-file`.
       */
      srk_pin?: TValueNumeric<1234>
    }
  )

// prettier-ignore
export type TOcservConfigVhostServerNetBase =
  & {
    /**
     * Use `listen-host` to limit to a specific IP or to the IPs of a provided hostname.
     */
    listen_host?: TValueListenIpHostname
    /**
     * Use `udp-listen-host` to limit udp to a specific IP or to the IPs of a provided hostname.
     *
     * If not set, `listen-host` will be used
     *
     * @default =`listen_host`
     */
    udp_listen_host?: TValueListenIpHostname
    /**
     * When the server has a dynamic DNS address (that may change),
     * should set that to true to ask the client to resolve again on
     * reconnects.
     */
    listen_host_is_dyndns?: TValueBoolean
    /**
     * Move the listen socket within the specified network namespace
     */
    listen_netns?: TValue
    /**
     * AnyConnect client compatibility.
     *
     * This option will enable the pre-draft-DTLS version of DTLS, and
     * will not require clients to present their certificate on every TLS
     * connection. It must be set to true to support legacy CISCO clients
     * and openconnect clients < 7.08. When set to true, it implies `dtls-legacy = true`.
     */
    cisco_client_compat?: TValueBoolean
    /**
     * AnyConnect client compatibility.
     *
     * This option will enable the settings needed for Cisco SVC IPPhone clients
     * to connect. It implies `dtls-legacy = true` and `tls-priorities` is changed to
     * only the ciphers the device supports.
     */
    cisco_svc_client_compat?: TValueBoolean
    /**
     * AnyConnect client compatibility.
     *
     * This option will enable the `X-CSTP-Client-Bypass-Protocol` (disabled by default).
     * If the server has not configured an IPv6 or IPv4 address pool, enabling this option
     * will instruct the client to bypass the server for that IP protocol. The option is
     * currently only understood by Anyconnect clients.
     */
    client_bypass_protocol?: TValueBoolean
  }
  & (
    | {
        match_dtls_and_tls?: TValueBoolean<true>
        /**
         * AnyConnect client compatibility.
         *
         * This option allows one to disable the legacy DTLS negotiation (enabled by default,
         * but that may change in the future).
         * The legacy DTLS uses a pre-draft version of the DTLS protocol and was
         * from AnyConnect protocol. It has several limitations, that are addressed
         * by the dtls-psk protocol supported by openconnect 7.08+.
         *
         * Will enabled automatically when `cisco_svc_client_compat` or `cisco_client_compat` is enabled.
         *
         * @default true
         */
        dtls_legacy: TValueBoolean<false>
      }
    | {
        match_dtls_and_tls?: TValueBoolean<false>
        /**
         * AnyConnect client compatibility.
         *
         * This option allows one to disable the legacy DTLS negotiation (enabled by default,
         * but that may change in the future).
         * The legacy DTLS uses a pre-draft version of the DTLS protocol and was
         * from AnyConnect protocol. It has several limitations, that are addressed
         * by the dtls-psk protocol supported by openconnect 7.08+.
         *
         * Should be disabled when `match_dtls_and_tls` is enabled.
         *
         * @default true
         */
        dtls_legacy?: TValueBoolean<true>
      }
  )
  & {
    /**
     * The key and the certificates of the server
     * The key may be a file, or any URL supported by GnuTLS (e.g.,
     * `tpmkey:uuid=xxxxxxx-xxxx-xxxx-xxxx-xxxxxxxx;storage=user`
     * or `pkcs11:object=my-vpn-key;object-type=private`)
     *
     * The `server-cert` file may contain a single certificate, or
     * a sorted certificate chain.
     * There may be multiple `server-cert` and `server-key` directives,
     * but each key should correspond to the preceding certificate.
     * The certificate files will be reloaded when changed allowing for in-place
     * certificate renewal (they are checked and reloaded periodically;
     * a `SIGHUP` signal to main server will force reload).
     *
     * For the virtual server the certificate set here must include
     * a `dns_name` corresponding to the virtual host name.
     *
     * --
     *
     * `server_cert` count should be equal to `server_key` count.
     */
    server_cert: Multiline<TValue<'/etc/ocserv/server-cert.pem'>>
    /**
     * @see `server_cert`
     */
    server_key: Multiline<TValue<'/etc/ocserv/server-key.pem'>>
    /**
     * Diffie-Hellman parameters. Only needed if for old (pre 3.6.0
     * versions of GnuTLS for supporting DHE ciphersuites.
     * Can be generated using:
     * `certtool --generate-dh-params --outfile /etc/ocserv/dh.pem`
     */
    dh_params?: TValue<'/etc/ocserv/dh.pem'>
    /**
     * In case PKCS #11, TPM or encrypted keys are used the PINs should be available
     * in files. The `srk-pin-file` is applicable to TPM keys only, and is the
     * storage root key.
     *
     * @see `key_pin`
     */
    pin_file?: TValue<'/etc/ocserv/pin.txt'>
    /**
     * @see `pin_file`
     * @see `srk_pin`
     */
    srk_pin_file?: TValue<'/etc/ocserv/srkpin.txt'>
    /**
     * The Certificate Authority that will be used to verify
     * client certificates (public keys) if certificate authentication
     * is set.
     */
    ca_cert?: TValue<'/etc/ocserv/ca.pem'>
    /**
     * The revocation list of the certificates issued by the 'ca-cert' above.
     * See the manual to generate an empty CRL initially. The CRL will be reloaded
     * periodically when ocserv detects a change in the file. To force a reload use
     * SIGHUP.
     */
    crl?: TValue<'/etc/ocserv/crl.pem'>
    /**
     * GnuTLS priority string; note that SSL 3.0 is disabled by default
     * as there are no openconnect (and possibly anyconnect clients) using
     * that protocol. The string below does not enforce perfect forward
     * secrecy, in order to be compatible with legacy clients.
     *
     * Note that the most performant ciphersuites are the moment are the ones
     * involving AES-GCM. These are very fast in x86 and x86-64 hardware, and
     * in addition require no padding, thus taking full advantage of the MTU.
     * For that to be taken advantage of, the openconnect client must be
     * used, and the server must be compiled against GnuTLS 3.2.7 or later.
     * Use:
     *  - `gnutls-cli --benchmark-tls-ciphers`
     *  - `GNUTLS_SYSTEM_PRIORITY_FILE=/dev/null gnutls-cli --benchmark-tls-ciphers www.google.com`
     *
     * , to see the performance difference with AES_128_CBC_SHA1 (the default for anyconnect clients)
     * in your system.
     *
     * More combinations in priority strings are available, check
     * http://gnutls.org/manual/html_node/Priority-Strings.html
     *
     * E.g., the string below enforces perfect forward secrecy (PFS)
     * on the main channel:
     *
     * `NORMAL:%SERVER_PRECEDENCE:%COMPAT:-RSA:-VERS-SSL3.0:-ARCFOUR-128`
     */
    tls_priorities?: TValue<'NORMAL:%SERVER_PRECEDENCE:%COMPAT:-VERS-SSL3.0:-VERS-TLS1.0:-VERS-TLS1.1' | 'NORMAL:%SERVER_PRECEDENCE:%COMPAT:-RSA:-VERS-SSL3.0:-ARCFOUR-128'>
    /**
     * If you have a certificate from a CA that provides an OCSP
     * service you may provide a fresh OCSP status response within
     * the TLS handshake. That will prevent the client from connecting
     * independently on the OCSP server.
     * You can update this response periodically using:
     * `ocsptool --ask --load-cert=your_cert --load-issuer=your_ca --outfile response`.
     * Make sure that you replace the following file in an atomic way.
     */
    ocsp_response?: TValue<'/etc/ocserv/ocsp.der'>
  }

type TValueListenIpHostname = TValue<IpExample | HostnameExample>
