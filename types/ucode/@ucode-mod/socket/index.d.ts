import { Maybe } from '~tsutils'

/**
 * # Socket Module
 *
 * {@link https://github.com/openwrt/openwrt/blob/9736d42141289455eb47b6088800fd384ab732be/package/utils/ucode/Makefile#L163-L165 package}
 *
 * The `socket` module provides functions for interacting with sockets.
 *
 * Functions can be individually imported and directly accessed using the
 * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import#named_import named import}
 * syntax:
 *
 *   ```javascript
 *   import { AF_INET, SOCK_STREAM, create as socket } from 'socket';
 *
 *   let sock = socket(AF_INET, SOCK_STREAM, 0);
 *   sock.connect('192.168.1.1', 80);
 *   sock.send(…);
 *   sock.recv(…);
 *   sock.close();
 *   ```
 *
 * Alternatively, the module namespace can be imported
 * using a wildcard import statement:
 *
 *   ```javascript
 *   import * as socket from 'socket';
 *
 *   let sock = socket.create(socket.AF_INET, socket.SOCK_STREAM, 0);
 *   sock.connect('192.168.1.1', 80);
 *   sock.send(…);
 *   sock.recv(…);
 *   sock.close();
 *   ```
 *
 * Additionally, the socket module namespace may also be imported by invoking
 * the `ucode` interpreter with the `-lsocket` switch.
 *
 * @module socket
 */

declare module 'socket' {
  /**
   * Address Families
   *
   * Constants representing address families and socket domains.
   */
  /** AF_UNSPEC - Unspecified address family. */
  export const AF_UNSPEC: number
  /** AF_UNIX - UNIX domain sockets. */
  export const AF_UNIX: number
  /** AF_INET - IPv4 Internet protocols. */
  export const AF_INET: number
  /** AF_INET6 - IPv6 Internet protocols. */
  export const AF_INET6: number
  /** AF_PACKET - Low-level packet interface. */
  export const AF_PACKET: number

  /**
   * Socket Types
   *
   * The `SOCK_*` type and flag constants are used by
   * {@link create|create()} to specify the type of socket to
   * open. The {@link Socket#accept|accept()} function
   * recognizes the `SOCK_NONBLOCK` and `SOCK_CLOEXEC` flags and applies them
   * to accepted peer sockets.
   */
  /** SOCK_STREAM - Provides sequenced, reliable, two-way, connection-based byte streams. */
  export const SOCK_STREAM: number
  /** SOCK_DGRAM - Supports datagrams (connectionless, unreliable messages of a fixed maximum length). */
  export const SOCK_DGRAM: number
  /** SOCK_RAW - Provides raw network protocol access. */
  export const SOCK_RAW: number
  /** SOCK_PACKET - Obsolete and should not be used. */
  export const SOCK_PACKET: number
  /** SOCK_NONBLOCK - Enables non-blocking operation. */
  export const SOCK_NONBLOCK: number
  /** SOCK_CLOEXEC - Sets the close-on-exec flag on the new file descriptor. */
  export const SOCK_CLOEXEC: number

  /**
   * Message Flags
   *
   * The `MSG_*` flag constants are commonly used in conjunction with the
   * {@link Socket#send|send()} and
   * {@link Socket#recv|recv()} functions.
   */
  /** MSG_CONFIRM - Confirm path validity. */
  export const MSG_CONFIRM: number
  /** MSG_DONTROUTE - Send without using routing tables. */
  export const MSG_DONTROUTE: number
  /** MSG_DONTWAIT - Enables non-blocking operation. */
  export const MSG_DONTWAIT: number
  /** MSG_EOR - End of record. */
  export const MSG_EOR: number
  /** MSG_MORE - Sender will send more. */
  export const MSG_MORE: number
  /** MSG_NOSIGNAL - Do not generate SIGPIPE. */
  export const MSG_NOSIGNAL: number
  /** MSG_OOB - Process out-of-band data. */
  export const MSG_OOB: number
  /** MSG_FASTOPEN - Send data in TCP SYN. */
  export const MSG_FASTOPEN: number
  /** MSG_CMSG_CLOEXEC - Sets the close-on-exec flag on the received file descriptor. */
  export const MSG_CMSG_CLOEXEC: number
  /** MSG_ERRQUEUE - Receive errors from ICMP. */
  export const MSG_ERRQUEUE: number
  /** MSG_PEEK - Peeks at incoming messages. */
  export const MSG_PEEK: number
  /** MSG_TRUNC - Report if datagram truncation occurred. */
  export const MSG_TRUNC: number
  /** MSG_WAITALL - Wait for full message. */
  export const MSG_WAITALL: number

  /**
   * IP Protocol Constants
   *
   * The `IPPROTO_IP` constant specifies the IP protocol number and may be
   * passed as third argument to {@link create|create()} as well
   * as *level* argument value to {@link Socket#getopt|getopt()}
   * and {@link Socket#setopt|setopt()}.
   *
   * The `IP_*` constants are option names recognized by
   * {@link Socket#getopt|getopt()}
   * and {@link Socket#setopt|setopt()}, in conjunction with
   * the `IPPROTO_IP` socket level.
   */
  /** IPPROTO_IP - Dummy protocol for IP. */
  export const IPPROTO_IP: number
  /** IP_ADD_MEMBERSHIP - Add an IP group membership. */
  export const IP_ADD_MEMBERSHIP: number
  /** IP_ADD_SOURCE_MEMBERSHIP - Add an IP group/source membership. */
  export const IP_ADD_SOURCE_MEMBERSHIP: number
  /** IP_BIND_ADDRESS_NO_PORT - Bind to the device only. */
  export const IP_BIND_ADDRESS_NO_PORT: number
  /** IP_BLOCK_SOURCE - Block IP group/source. */
  export const IP_BLOCK_SOURCE: number
  /** IP_DROP_MEMBERSHIP - Drop an IP group membership. */
  export const IP_DROP_MEMBERSHIP: number
  /** IP_DROP_SOURCE_MEMBERSHIP - Drop an IP group/source membership. */
  export const IP_DROP_SOURCE_MEMBERSHIP: number
  /** IP_FREEBIND - Allow binding to an IP address not assigned to a network interface. */
  export const IP_FREEBIND: number
  /** IP_HDRINCL - Header is included with data. */
  export const IP_HDRINCL: number
  /** IP_MSFILTER - Filter IP multicast source memberships. */
  export const IP_MSFILTER: number
  /** IP_MTU - Path MTU discovery. */
  export const IP_MTU: number
  /** IP_MTU_DISCOVER - Control Path MTU discovery. */
  export const IP_MTU_DISCOVER: number
  /** IP_MULTICAST_ALL - Receive all multicast packets. */
  export const IP_MULTICAST_ALL: number
  /** IP_MULTICAST_IF - Set outgoing interface for multicast packets. */
  export const IP_MULTICAST_IF: number
  /** IP_MULTICAST_LOOP - Control multicast packet looping. */
  export const IP_MULTICAST_LOOP: number
  /** IP_MULTICAST_TTL - Set time-to-live for outgoing multicast packets. */
  export const IP_MULTICAST_TTL: number
  /** IP_NODEFRAG - Don't fragment IP packets. */
  export const IP_NODEFRAG: number
  /** IP_OPTIONS - Set/get IP options. */
  export const IP_OPTIONS: number
  /** IP_PASSSEC - Pass security information. */
  export const IP_PASSSEC: number
  /** IP_PKTINFO - Receive packet information. */
  export const IP_PKTINFO: number
  /** IP_RECVERR - Receive all ICMP errors. */
  export const IP_RECVERR: number
  /** IP_RECVOPTS - Receive all IP options. */
  export const IP_RECVOPTS: number
  /** IP_RECVORIGDSTADDR - Receive original destination address of the socket. */
  export const IP_RECVORIGDSTADDR: number
  /** IP_RECVTOS - Receive IP TOS. */
  export const IP_RECVTOS: number
  /** IP_RECVTTL - Receive IP TTL. */
  export const IP_RECVTTL: number
  /** IP_RETOPTS - Set/get IP options. */
  export const IP_RETOPTS: number
  /** IP_ROUTER_ALERT - Receive ICMP msgs generated by router. */
  export const IP_ROUTER_ALERT: number
  /** IP_TOS - IP type of service and precedence. */
  export const IP_TOS: number
  /** IP_TRANSPARENT - Transparent proxy support. */
  export const IP_TRANSPARENT: number
  /** IP_TTL - IP time-to-live. */
  export const IP_TTL: number
  /** IP_UNBLOCK_SOURCE - Unblock IP group/source. */
  export const IP_UNBLOCK_SOURCE: number

  /**
   * IPv6 Protocol Constants
   *
   * The `IPPROTO_IPV6` constant specifies the IPv6 protocol number and may be
   * passed as third argument to {@link create|create()} as well
   * as *level* argument value to {@link Socket#getopt|getopt()}
   * and {@link Socket#setopt|setopt()}.
   *
   * The `IPV6_*` constants are option names recognized by
   * {@link Socket#getopt|getopt()}
   * and {@link Socket#setopt|setopt()}, in conjunction with
   * the `IPPROTO_IPV6` socket level.
   */
  /** IPPROTO_IPV6 - The IPv6 protocol. */
  export const IPPROTO_IPV6: number
  /** IPV6_ADDRFORM - Turn an AF_INET6 socket into a socket of a different address family. Only AF_INET is supported. */
  export const IPV6_ADDRFORM: number
  /** IPV6_ADDR_PREFERENCES - Specify preferences for address selection. */
  export const IPV6_ADDR_PREFERENCES: number
  /** IPV6_ADD_MEMBERSHIP - Add an IPv6 group membership. */
  export const IPV6_ADD_MEMBERSHIP: number
  /** IPV6_AUTHHDR - Set delivery of the authentication header control message for incoming datagrams. */
  export const IPV6_AUTHHDR: number
  /** IPV6_AUTOFLOWLABEL - Enable or disable automatic flow labels. */
  export const IPV6_AUTOFLOWLABEL: number
  /** IPV6_DONTFRAG - Control whether the socket allows IPv6 fragmentation. */
  export const IPV6_DONTFRAG: number
  /** IPV6_DROP_MEMBERSHIP - Drop an IPv6 group membership. */
  export const IPV6_DROP_MEMBERSHIP: number
  /** IPV6_DSTOPTS - Set delivery of the destination options control message for incoming datagrams. */
  export const IPV6_DSTOPTS: number
  /** IPV6_FLOWINFO_SEND - Control whether flow information is sent. */
  export const IPV6_FLOWINFO_SEND: number
  /** IPV6_FLOWINFO - Set delivery of the flow ID control message for incoming datagrams. */
  export const IPV6_FLOWINFO: number
  /** IPV6_FLOWLABEL_MGR - Manage flow labels. */
  export const IPV6_FLOWLABEL_MGR: number
  /** IPV6_FREEBIND - Allow binding to an IP address not assigned to a network interface. */
  export const IPV6_FREEBIND: number
  /** IPV6_HOPLIMIT - Set delivery of the hop limit control message for incoming datagrams. */
  export const IPV6_HOPLIMIT: number
  /** IPV6_HOPOPTS - Set delivery of the hop options control message for incoming datagrams. */
  export const IPV6_HOPOPTS: number
  /** IPV6_JOIN_ANYCAST - Join an anycast group. */
  export const IPV6_JOIN_ANYCAST: number
  /** IPV6_LEAVE_ANYCAST - Leave an anycast group. */
  export const IPV6_LEAVE_ANYCAST: number
  /** IPV6_MINHOPCOUNT - Set the minimum hop count. */
  export const IPV6_MINHOPCOUNT: number
  /** IPV6_MTU - Retrieve or set the MTU to be used for the socket. */
  export const IPV6_MTU: number
  /** IPV6_MTU_DISCOVER - Control path-MTU discovery on the socket. */
  export const IPV6_MTU_DISCOVER: number
  /** IPV6_MULTICAST_ALL - Control whether the socket receives all multicast packets. */
  export const IPV6_MULTICAST_ALL: number
  /** IPV6_MULTICAST_HOPS - Set the multicast hop limit for the socket. */
  export const IPV6_MULTICAST_HOPS: number
  /** IPV6_MULTICAST_IF - Set the device for outgoing multicast packets on the socket. */
  export const IPV6_MULTICAST_IF: number
  /** IPV6_MULTICAST_LOOP - Control whether the socket sees multicast packets that it has sent itself. */
  export const IPV6_MULTICAST_LOOP: number
  /** IPV6_PKTINFO - Set delivery of the IPV6_PKTINFO control message on incoming datagrams. */
  export const IPV6_PKTINFO: number
  /** IPV6_RECVDSTOPTS - Control receiving of the destination options control message. */
  export const IPV6_RECVDSTOPTS: number
  /** IPV6_RECVERR - Control receiving of asynchronous error options. */
  export const IPV6_RECVERR: number
  /** IPV6_RECVFRAGSIZE - Control receiving of fragment size. */
  export const IPV6_RECVFRAGSIZE: number
  /** IPV6_RECVHOPLIMIT - Control receiving of hop limit. */
  export const IPV6_RECVHOPLIMIT: number
  /** IPV6_RECVHOPOPTS - Control receiving of hop options. */
  export const IPV6_RECVHOPOPTS: number
  /** IPV6_RECVORIGDSTADDR - Control receiving of the original destination address. */
  export const IPV6_RECVORIGDSTADDR: number
  /** IPV6_RECVPATHMTU - Control receiving of path MTU. */
  export const IPV6_RECVPATHMTU: number
  /** IPV6_RECVPKTINFO - Control receiving of packet information. */
  export const IPV6_RECVPKTINFO: number
  /** IPV6_RECVRTHDR - Control receiving of routing header. */
  export const IPV6_RECVRTHDR: number
  /** IPV6_RECVTCLASS - Control receiving of traffic class. */
  export const IPV6_RECVTCLASS: number
  /** IPV6_ROUTER_ALERT_ISOLATE - Control isolation of router alert messages. */
  export const IPV6_ROUTER_ALERT_ISOLATE: number
  /** IPV6_ROUTER_ALERT - Pass forwarded packets containing a router alert hop-by-hop option to this socket. */
  export const IPV6_ROUTER_ALERT: number
  /** IPV6_RTHDR - Set delivery of the routing header control message for incoming datagrams. */
  export const IPV6_RTHDR: number
  /** IPV6_RTHDRDSTOPTS - Set delivery of the routing header destination options control message. */
  export const IPV6_RTHDRDSTOPTS: number
  /** IPV6_TCLASS - Set the traffic class. */
  export const IPV6_TCLASS: number
  /** IPV6_TRANSPARENT - Enable transparent proxy support. */
  export const IPV6_TRANSPARENT: number
  /** IPV6_UNICAST_HOPS - Set the unicast hop limit for the socket. */
  export const IPV6_UNICAST_HOPS: number
  /** IPV6_UNICAST_IF - Set the interface for outgoing unicast packets. */
  export const IPV6_UNICAST_IF: number
  /** IPV6_V6ONLY - Restrict the socket to sending and receiving IPv6 packets only. */
  export const IPV6_V6ONLY: number

  /**
   * Socket Option Constants
   *
   * The `SOL_SOCKET` constant is passed as *level* argument to the
   * {@link Socket#getopt|getopt()} and
   * {@link Socket#setopt|setopt()} functions in order to set
   * or retrieve generic socket option values.
   *
   * The `SO_*` constants are passed as *option* argument in conjunction with
   * the `SOL_SOCKET` level to specify the specific option to get or set on
   * the socket.
   */
  /** SOL_SOCKET - Socket options at the socket API level. */
  export const SOL_SOCKET: number
  /** SO_ACCEPTCONN - Reports whether socket listening is enabled. */
  export const SO_ACCEPTCONN: number
  /** SO_ATTACH_BPF - Attach BPF program to socket. */
  export const SO_ATTACH_BPF: number
  /** SO_ATTACH_FILTER - Attach a socket filter. */
  export const SO_ATTACH_FILTER: number
  /** SO_ATTACH_REUSEPORT_CBPF - Attach BPF program for cgroup and skb program reuseport hook. */
  export const SO_ATTACH_REUSEPORT_CBPF: number
  /** SO_ATTACH_REUSEPORT_EBPF - Attach eBPF program for cgroup and skb program reuseport hook. */
  export const SO_ATTACH_REUSEPORT_EBPF: number
  /** SO_BINDTODEVICE - Bind socket to a specific interface. */
  export const SO_BINDTODEVICE: number
  /** SO_BROADCAST - Allow transmission of broadcast messages. */
  export const SO_BROADCAST: number
  /** SO_BUSY_POLL - Enable busy polling. */
  export const SO_BUSY_POLL: number
  /** SO_DEBUG - Enable socket debugging. */
  export const SO_DEBUG: number
  /** SO_DETACH_BPF - Detach BPF program from socket. */
  export const SO_DETACH_BPF: number
  /** SO_DETACH_FILTER - Detach a socket filter. */
  export const SO_DETACH_FILTER: number
  /** SO_DOMAIN - Retrieves the domain of the socket. */
  export const SO_DOMAIN: number
  /** SO_DONTROUTE - Send packets directly without routing. */
  export const SO_DONTROUTE: number
  /** SO_ERROR - Retrieves and clears the error status for the socket. */
  export const SO_ERROR: number
  /** SO_INCOMING_CPU - Retrieves the CPU number on which the last packet was received. */
  export const SO_INCOMING_CPU: number
  /** SO_INCOMING_NAPI_ID - Retrieves the NAPI ID of the device. */
  export const SO_INCOMING_NAPI_ID: number
  /** SO_KEEPALIVE - Enable keep-alive packets. */
  export const SO_KEEPALIVE: number
  /** SO_LINGER - Set linger on close. */
  export const SO_LINGER: number
  /** SO_LOCK_FILTER - Set or get the socket filter lock state. */
  export const SO_LOCK_FILTER: number
  /** SO_MARK - Set the mark for packets sent through the socket. */
  export const SO_MARK: number
  /** SO_OOBINLINE - Enables out-of-band data to be received in the normal data stream. */
  export const SO_OOBINLINE: number
  /** SO_PASSCRED - Enable the receiving of SCM_CREDENTIALS control messages. */
  export const SO_PASSCRED: number
  /** SO_PASSSEC - Enable the receiving of security context. */
  export const SO_PASSSEC: number
  /** SO_PEEK_OFF - Returns the number of bytes in the receive buffer without removing them. */
  export const SO_PEEK_OFF: number
  /** SO_PEERCRED - Retrieves the credentials of the foreign peer. */
  export const SO_PEERCRED: number
  /** SO_PEERSEC - Retrieves the security context of the foreign peer. */
  export const SO_PEERSEC: number
  /** SO_PRIORITY - Set the protocol-defined priority for all packets. */
  export const SO_PRIORITY: number
  /** SO_PROTOCOL - Retrieves the protocol number. */
  export const SO_PROTOCOL: number
  /** SO_RCVBUF - Set the receive buffer size. */
  export const SO_RCVBUF: number
  /** SO_RCVBUFFORCE - Set the receive buffer size forcefully. */
  export const SO_RCVBUFFORCE: number
  /** SO_RCVLOWAT - Set the minimum number of bytes to process for input operations. */
  export const SO_RCVLOWAT: number
  /** SO_RCVTIMEO - Set the timeout for receiving data. */
  export const SO_RCVTIMEO: number
  /** SO_REUSEADDR - Allow the socket to be bound to an address that is already in use. */
  export const SO_REUSEADDR: number
  /** SO_REUSEPORT - Enable duplicate address and port bindings. */
  export const SO_REUSEPORT: number
  /** SO_RXQ_OVFL - Reports if the receive queue has overflown. */
  export const SO_RXQ_OVFL: number
  /** SO_SNDBUF - Set the send buffer size. */
  export const SO_SNDBUF: number
  /** SO_SNDBUFFORCE - Set the send buffer size forcefully. */
  export const SO_SNDBUFFORCE: number
  /** SO_SNDLOWAT - Set the minimum number of bytes to process for output operations. */
  export const SO_SNDLOWAT: number
  /** SO_SNDTIMEO - Set the timeout for sending data. */
  export const SO_SNDTIMEO: number
  /** SO_TIMESTAMP - Enable receiving of timestamps. */
  export const SO_TIMESTAMP: number
  /** SO_TIMESTAMPNS - Enable receiving of nanosecond timestamps. */
  export const SO_TIMESTAMPNS: number
  /** SO_TYPE - Retrieves the type of the socket (e.g., SOCK_STREAM). */
  export const SO_TYPE: number

  /**
   * TCP Protocol Constants
   *
   * The `IPPROTO_TCP` constant specifies the TCP protocol number and may be
   * passed as third argument to {@link create|create()} as well
   * as *level* argument value to {@link Socket#getopt|getopt()}
   * and {@link Socket#setopt|setopt()}.
   *
   * The `TCP_*` constants are *option* argument values recognized by
   * {@link Socket#getopt|getopt()}
   * and {@link Socket#setopt|setopt()}, in conjunction with
   * the `IPPROTO_TCP` socket level.
   */
  /** IPPROTO_TCP - TCP protocol. */
  export const IPPROTO_TCP: number
  /** TCP_CONGESTION - Set the congestion control algorithm. */
  export const TCP_CONGESTION: number
  /** TCP_CORK - Delay packet transmission until full-sized packets are available. */
  export const TCP_CORK: number
  /** TCP_DEFER_ACCEPT - Delay accepting incoming connections until data arrives. */
  export const TCP_DEFER_ACCEPT: number
  /** TCP_FASTOPEN - Enable TCP Fast Open. */
  export const TCP_FASTOPEN: number
  /** TCP_FASTOPEN_CONNECT - Perform TFO connect. */
  export const TCP_FASTOPEN_CONNECT: number
  /** TCP_INFO - Retrieve TCP statistics. */
  export const TCP_INFO: number
  /** TCP_KEEPCNT - Number of keepalive probes. */
  export const TCP_KEEPCNT: number
  /** TCP_KEEPIDLE - Time before keepalive probes begin. */
  export const TCP_KEEPIDLE: number
  /** TCP_KEEPINTVL - Interval between keepalive probes. */
  export const TCP_KEEPINTVL: number
  /** TCP_LINGER2 - Lifetime of orphaned FIN_WAIT2 state sockets. */
  export const TCP_LINGER2: number
  /** TCP_MAXSEG - Maximum segment size. */
  export const TCP_MAXSEG: number
  /** TCP_NODELAY - Disable Nagle's algorithm. */
  export const TCP_NODELAY: number
  /** TCP_QUICKACK - Enable quick ACKs. */
  export const TCP_QUICKACK: number
  /** TCP_SYNCNT - Number of SYN retransmits. */
  export const TCP_SYNCNT: number
  /** TCP_USER_TIMEOUT - Set the user timeout. */
  export const TCP_USER_TIMEOUT: number
  /** TCP_WINDOW_CLAMP - Set the maximum window. */
  export const TCP_WINDOW_CLAMP: number

  /**
   * Packet Socket Constants
   *
   * The `SOL_PACKET` constant specifies the packet socket level and may be
   * passed as *level* argument value to
   * {@link Socket#getopt|getopt()} and
   * {@link Socket#setopt|setopt()}.
   *
   * Most `PACKET_*` constants are *option* argument values recognized by
   * {@link Socket#getopt|getopt()}
   * and {@link Socket#setopt|setopt()}, in conjunction with
   * the `SOL_PACKET` socket level.
   *
   * The constants `PACKET_MR_PROMISC`, `PACKET_MR_MULTICAST` and
   * `PACKET_MR_ALLMULTI` are used in conjunction with the
   * `PACKET_ADD_MEMBERSHIP` and `PACKET_DROP_MEMBERSHIP` options to specify
   * the packet socket receive mode.
   *
   * The constants `PACKET_HOST`, `PACKET_BROADCAST`, `PACKET_MULTICAST`,
   * `PACKET_OTHERHOST` and `PACKET_OUTGOING` may be used as *packet_type*
   * value in {@link Socket.SocketAddress|socket address}
   * structures.
   */
  /** SOL_PACKET - Socket options at the packet API level. */
  export const SOL_PACKET: number
  /** PACKET_ADD_MEMBERSHIP - Add a multicast group membership. */
  export const PACKET_ADD_MEMBERSHIP: number
  /** PACKET_DROP_MEMBERSHIP - Drop a multicast group membership. */
  export const PACKET_DROP_MEMBERSHIP: number
  /** PACKET_AUXDATA - Receive auxiliary data (packet info). */
  export const PACKET_AUXDATA: number
  /** PACKET_FANOUT - Configure packet fanout. */
  export const PACKET_FANOUT: number
  /** PACKET_LOSS - Retrieve the current packet loss statistics. */
  export const PACKET_LOSS: number
  /** PACKET_RESERVE - Reserve space for packet headers. */
  export const PACKET_RESERVE: number
  /** PACKET_RX_RING - Configure a receive ring buffer. */
  export const PACKET_RX_RING: number
  /** PACKET_STATISTICS - Retrieve packet statistics. */
  export const PACKET_STATISTICS: number
  /** PACKET_TIMESTAMP - Retrieve packet timestamps. */
  export const PACKET_TIMESTAMP: number
  /** PACKET_TX_RING - Configure a transmit ring buffer. */
  export const PACKET_TX_RING: number
  /** PACKET_VERSION - Set the packet protocol version. */
  export const PACKET_VERSION: number
  /** PACKET_QDISC_BYPASS - Bypass queuing discipline for outgoing packets. */
  export const PACKET_QDISC_BYPASS: number

  /** PACKET_MR_PROMISC - Enable promiscuous mode. */
  export const PACKET_MR_PROMISC: number
  /** PACKET_MR_MULTICAST - Receive multicast packets. */
  export const PACKET_MR_MULTICAST: number
  /** PACKET_MR_ALLMULTI - Receive all multicast packets. */
  export const PACKET_MR_ALLMULTI: number

  /** PACKET_HOST - Receive packets destined for this host. */
  export const PACKET_HOST: number
  /** PACKET_BROADCAST - Receive broadcast packets. */
  export const PACKET_BROADCAST: number
  /** PACKET_MULTICAST - Receive multicast packets. */
  export const PACKET_MULTICAST: number
  /** PACKET_OTHERHOST - Receive packets destined for other hosts. */
  export const PACKET_OTHERHOST: number
  /** PACKET_OUTGOING - Transmit packets. */
  export const PACKET_OUTGOING: number

  /**
   * UDP Protocol Constants
   *
   * The `IPPROTO_UDP` constant specifies the UDP protocol number and may be
   * passed as third argument to {@link create|create()} as well
   * as *level* argument value to {@link Socket#getopt|getopt()}
   * and {@link Socket#setopt|setopt()}.
   *
   * The `UDP_*` constants are *option* argument values recognized by
   * {@link Socket#getopt|getopt()}
   * and {@link Socket#setopt|setopt()}, in conjunction with
   * the `IPPROTO_UDP` socket level.
   */
  /** IPPROTO_UDP - UDP protocol. */
  export const IPPROTO_UDP: number
  /** UDP_CORK - Cork data until flush. */
  export const UDP_CORK: number

  /**
   * Shutdown Constants
   *
   * The `SHUT_*` constants are passed as argument to the
   * {@link Socket#shutdown|shutdown()} function to specify
   * which direction of a full duplex connection to shut down.
   */
  /** SHUT_RD - Disallow further receptions. */
  export const SHUT_RD: number
  /** SHUT_WR - Disallow further transmissions. */
  export const SHUT_WR: number
  /** SHUT_RDWR - Disallow further receptions and transmissions. */
  export const SHUT_RDWR: number

  /**
   * Address Info Flags
   *
   * The `AI_*` flags may be passed as bitwise OR-ed number in the *flags*
   * property of the *hints* dictionary argument of
   * {@link addrinfo|addrinfo()}.
   */
  /** AI_ADDRCONFIG - Address configuration flag. */
  export const AI_ADDRCONFIG: number
  /** AI_ALL - Return IPv4 and IPv6 socket addresses. */
  export const AI_ALL: number
  /** AI_CANONIDN - Canonicalize using the IDNA standard. */
  export const AI_CANONIDN: number
  /** AI_CANONNAME - Fill in the canonical name field. */
  export const AI_CANONNAME: number
  /** AI_IDN - Enable IDN encoding. */
  export const AI_IDN: number
  /** AI_NUMERICHOST - Prevent hostname resolution. */
  export const AI_NUMERICHOST: number
  /** AI_NUMERICSERV - Prevent service name resolution. */
  export const AI_NUMERICSERV: number
  /** AI_PASSIVE - Use passive socket. */
  export const AI_PASSIVE: number
  /** AI_V4MAPPED - Map IPv6 addresses to IPv4-mapped format. */
  export const AI_V4MAPPED: number

  /**
   * Name Info Constants
   *
   * The `NI_*` flags may be passed as bitwise OR-ed number via the *flags*
   * argument of {@link nameinfo|nameinfo()}.
   */
  /** NI_DGRAM - Datagram socket type. */
  export const NI_DGRAM: number
  /** NI_IDN - Enable IDN encoding. */
  export const NI_IDN: number
  /** NI_NAMEREQD - Hostname resolution required. */
  export const NI_NAMEREQD: number
  /** NI_NOFQDN - Do not force fully qualified domain name. */
  export const NI_NOFQDN: number
  /** NI_NUMERICHOST - Return numeric form of the hostname. */
  export const NI_NUMERICHOST: number
  /** NI_NUMERICSERV - Return numeric form of the service name. */
  export const NI_NUMERICSERV: number

  /**
   * Poll Event Constants
   *
   * The following constants represent event types for polling operations and
   * are set or returned as part of a
   * {@link PollSpec|PollSpec} tuple by the
   * {@link poll|poll()} function. When passed via an argument
   * PollSpec to `poll()`, they specify the I/O events to watch for on the
   * corresponding handle. When appearing in a PollSpec returned by `poll()`,
   * they specify the I/O events that occurred on a watched handle.
   */
  /** POLLIN - Data available to read. */
  export const POLLIN: number
  /** POLLPRI - Priority data available to read. */
  export const POLLPRI: number
  /** POLLOUT - Writable data available. */
  export const POLLOUT: number
  /** POLLERR - Error condition. */
  export const POLLERR: number
  /** POLLHUP - Hang up. */
  export const POLLHUP: number
  /** POLLNVAL - Invalid request. */
  export const POLLNVAL: number
  /** POLLRDHUP - Peer closed or shutdown writing. */
  export const POLLRDHUP: number

  /**
   * Represents a network address information object returned by
   * {@link addrinfo|`addrinfo()`}.
   *
   * @property {SocketAddress} addr - A socket address structure.
   * @property {string} [canonname=null] - The canonical hostname associated with the address.
   * @property {number} family - The address family (e.g., `2` for `AF_INET`, `10` for `AF_INET6`).
   * @property {number} flags - Additional flags indicating properties of the address.
   * @property {number} protocol - The protocol number.
   * @property {number} socktype - The socket type (e.g., `1` for `SOCK_STREAM`, `2` for `SOCK_DGRAM`).
   */
  export interface AddressInfo {
    addr: SocketAddress
    canonname?: Maybe<string>
    family: number
    flags: number
    protocol: number
    socktype: number
  }

  /**
   * @property {number} family
   * Address family, one of AF_INET, AF_INET6, AF_UNIX or AF_PACKET.
   *
   * @property {string} address
   * IPv4/IPv6 address string (AF_INET or AF_INET6 only) or hardware address in
   * hexadecimal notation (AF_PACKET only).
   *
   * @property {number} [port]
   * Port number (AF_INET or AF_INET6 only).
   *
   * @property {number} [flowinfo]
   * IPv6 flow information (AF_INET6 only).
   *
   * @property {string|number} [interface]
   * Link local address scope (for IPv6 sockets) or bound network interface
   * (for packet sockets), either a network device name string or a nonzero
   * positive integer representing a network interface index (AF_INET6 and
   * AF_PACKET only).
   *
   * @property {string} path
   * Domain socket filesystem path (AF_UNIX only).
   *
   * @property {number} [protocol=0]
   * Physical layer protocol (AF_PACKET only).
   *
   * @property {number} [hardware_type=0]
   * ARP hardware type (AF_PACKET only).
   *
   * @property {number} [packet_type=PACKET_HOST]
   * Packet type (AF_PACKET only).
   */
  export interface SocketAddress {
    family: number
    address: string
    port?: number
    flowinfo?: number
    interface?: string | number
    path?: string
    protocol?: number
    hardware_type?: number
    packet_type?: number
  }

  /**
   * Represents a single control (ancillary data) message returned
   * in the *ancillary* array by {@link Socket#recvmsg|`recvmsg()`}.
   *
   * @property {number} level
   * The message socket level (`cmsg_level`), e.g. `SOL_SOCKET`.
   *
   * @property {number} type
   * The protocol specific message type (`cmsg_type`), e.g. `SCM_RIGHTS`.
   *
   * @property {*} data
   * The payload of the control message. If the control message type is known by
   * the socket module, it is represented as a mixed value (array, object, number,
   * etc.) with structure specific to the control message type. If the control
   * message cannot be decoded, *data* is set to a string value containing the raw
   * payload.
   */
  export interface ControlMessage {
    level: number
    type: number
    data: unknown
  }

  /**
   * Represents a message object returned by
   * {@link Socket#recvmsg|`recvmsg()`}.
   *
   * @property {number} flags
   * Integer value containing bitwise OR-ed `MSG_*` result flags returned by the
   * underlying receive call.
   *
   * @property {number} length
   * Integer value containing the number of bytes returned by the `recvmsg()`
   * syscall, which might be larger than the received data in case `MSG_TRUNC`
   * was passed.
   *
   * @property {SocketAddress} address
   * The address from which the message was received.
   *
   * @property {string[]|string} data
   * An array of strings, each representing the received message data.
   * Each string corresponds to one buffer size specified in the *sizes* argument.
   * If a single receive size was passed instead of an array of sizes, *data* will
   * hold a string containing the received data.
   *
   * @property {ControlMessage[]} [ancillary]
   * An array of received control messages. Only included if a non-zero positive
   * *ancillarySize* was passed to `recvmsg()`.
   */
  export interface ReceivedMessage {
    flags: number
    length: number
    address: SocketAddress
    data: string | string[]
    ancillary?: ControlMessage[]
  }

  /**
   * Represents a credentials information object returned by
   * {@link Socket#peercred|`peercred()`}.
   *
   * @property {number} uid
   * The effective user ID the remote socket endpoint.
   *
   * @property {number} gid
   * The effective group ID the remote socket endpoint.
   *
   * @property {number} pid
   * The ID of the process the remote socket endpoint belongs to.
   */
  export interface PeerCredentials {
    uid: number
    gid: number
    pid: number
  }

  /**
   * Represents a poll state serving as input parameter and return value type for
   * {@link poll|`poll()`}.
   *
   * @property {Socket} 0
   * The polled socket instance.
   *
   * @property {number} 1
   * Requested or returned status flags of the polled socket instance.
   */
  export type PollSpec = [socket: Socket, flags: number, ...args: unknown[]]

  /**
   * Represents a socket handle.
   *
   * @see {@link create|create()}
   *
   * @example
   *
   * const sock = create(…);
   *
   * sock.getopt(…);
   * sock.setopt(…);
   *
   * sock.connect(…);
   * sock.listen(…);
   * sock.accept(…);
   * sock.bind(…);
   *
   * sock.send(…);
   * sock.recv(…);
   *
   * sock.shutdown(…);
   *
   * sock.fileno();
   * sock.peername();
   * sock.sockname();
   *
   * sock.close();
   *
   * sock.error();
   */
  interface Socket {
    /**
     * Sets options on the socket.
     *
     * Sets the specified option on the socket to the given value.
     *
     * Returns `true` if the option was successfully set.
     *
     * Returns `null` if an error occurred.
     *
     * @method setopt
     *
     * @param {number} level
     * The protocol level at which the option resides. This can be a level such as
     * `SOL_SOCKET` for the socket API level or a specific protocol level defined
     * by the system.
     *
     * @param {number} option
     * The socket option to set. This can be an integer representing the option,
     * such as `SO_REUSEADDR`, or a constant defined by the system.
     *
     * @param {*} value
     * The value to set the option to. The type of this argument depends on the
     * specific option being set. It can be an integer, a boolean, a string, or a
     * dictionary representing the value to set. If a dictionary is provided, it is
     * internally translated to the corresponding C struct type required by the
     * option.
     *
     * @returns {?boolean}
     */
    setopt(level: number, option: number, value: unknown): Maybe<boolean>

    /**
     * Gets options from the socket.
     *
     * Retrieves the value of the specified option from the socket.
     *
     * Returns the value of the requested option.
     *
     * Returns `null` if an error occurred or if the option is not supported.
     *
     * @method getopt
     *
     * @param {number} level
     * The protocol level at which the option resides. This can be a level such as
     * `SOL_SOCKET` for the socket API level or a specific protocol level defined
     * by the system.
     *
     * @param {number} option
     * The socket option to retrieve. This can be an integer representing the
     * option, such as `SO_REUSEADDR`, or a constant defined by the system.
     *
     * @returns {?*}
     * The value of the requested option. The type of the returned value depends
     * on the specific option being retrieved. It can be an integer, a boolean, a
     * string, or a dictionary representing a complex data structure.
     */
    getopt(level: number, option: number): Maybe<unknown>

    /**
     * Returns the UNIX file descriptor number associated with the socket.
     *
     * Returns the file descriptor number.
     *
     * Returns `-1` if an error occurred.
     *
     * @method fileno
     *
     * @returns {number}
     */
    fileno(): number

    /**
     * Connects the socket to a remote address.
     *
     * Attempts to establish a connection to the specified remote address.
     *
     * Returns `true` if the connection is successfully established.
     * Returns `null` if an error occurred during the connection attempt.
     *
     * @method connect
     *
     * @param {string|SocketAddress} address
     * The address of the remote endpoint to connect to.
     *
     * @param {number} port
     * The port number of the remote endpoint to connect to.
     *
     * @returns {?boolean}
     */
    connect(address: string | SocketAddress, port?: number): Maybe<boolean>

    /**
     * Sends data through the socket.
     *
     * Sends the provided data through the socket handle to the specified remote
     * address, if provided.
     *
     * Returns the number of bytes sent.
     * Returns `null` if an error occurred during the send operation.
     *
     * @method send
     *
     * @param {*} data
     * The data to be sent through the socket. String data is sent as-is, any other
     * type is implicitly converted to a string first before being sent on the
     * socket.
     *
     * @param {number} [flags]
     * Optional flags that modify the behavior of the send operation.
     *
     * @param {SocketAddress|number[]|string} [address]
     * The address of the remote endpoint to send the data to. It can be either an
     * IP address string, an array returned by {@link iptoarr|iptoarr()},
     * or an object representing a network address. If not provided, the data is
     * sent to the remote endpoint the socket is connected to.
     *
     * @returns {?number}
     *
     * @see {@link sockaddr|sockaddr()}
     *
     * @example
     * // Send to connected socket
     * let tcp_sock = socket.create(socket.AF_INET, socket.SOCK_STREAM);
     * tcp_sock.connect("192.168.1.1", 80);
     * tcp_sock.send("GET / HTTP/1.0\r\n\r\n");
     *
     * // Send a datagram on unconnected socket
     * let udp_sock = socket.create(socket.AF_INET, socket.SOCK_DGRAM);
     * udp_sock.send("Hello there!", 0, "255.255.255.255:9000");
     * udp_sock.send("Hello there!", 0, {
     *   family: socket.AF_INET,      // optional
     *   address: "255.255.255.255",
     *   port: 9000
     * });
     */
    send(data: unknown, flags?: number, address?: SocketAddress | number[] | string): Maybe<number>

    /**
     * Receives data from the socket.
     *
     * Receives data from the socket handle, optionally specifying the maximum
     * length of data to receive, flags to modify the receive behavior, and an
     * optional address dictionary where the function will place the address from
     * which the data was received (for unconnected sockets).
     *
     * Returns a string containing the received data.
     * Returns an empty string if the remote side closed the socket.
     * Returns `null` if an error occurred during the receive operation.
     *
     * @method recv
     *
     * @param {number} [length=4096]
     * The maximum number of bytes to receive.
     *
     * @param {number} [flags]
     * Optional flags that modify the behavior of the receive operation.
     *
     * @param {Object} [address]
     * An object where the function will store the address from which the data was
     * received. If provided, it will be filled with the details obtained from the
     * sockaddr argument of the underlying `recvfrom()` syscall. See the type
     * definition of {@link SocketAddress|SocketAddress} for
     * details on the format.
     *
     * @returns {?string}
     */
    recv(length?: number, flags?: number, address?: Record<string, unknown>): Maybe<string>

    /**
     * Sends a message through the socket.
     *
     * Sends a message through the socket handle, supporting complex message
     * structures including multiple data buffers and ancillary data. This function
     * allows for precise control over the message content and delivery behavior.
     *
     * Returns the number of sent bytes.
     *
     * Returns `null` if an error occurred.
     *
     * @method sendmsg
     *
     * @param {*} [data]
     * The data to be sent. If a string is provided, it is sent as is. If an array
     * is specified, each item is sent as a separate `struct iovec`. Non-string
     * values are implicitly converted to a string and sent. If omitted, only
     * ancillary data and address are considered.
     *
     * @param {ControlMessage[]|string} [ancillaryData]
     * Optional ancillary data to be sent. If an array is provided, each element is
     * converted to a control message. If a string is provided, it is sent as-is
     * without further interpretation. Refer to
     * {@link Socket#recvmsg|`recvmsg()`} and
     * {@link ControlMessage|ControlMessage} for details.
     *
     * @param {SocketAddress} [address]
     * The destination address for the message. If provided, it sets or overrides
     * the packet destination address.
     *
     * @param {number} [flags]
     * Optional flags to modify the behavior of the send operation. This should be a
     * bitwise OR-ed combination of `MSG_*` flag values.
     *
     * @returns {?number}
     * Returns the number of bytes sent on success, or `null` if an error occurred.
     *
     * @example
     * // Send file descriptors over domain socket
     * const f1 = fs.open("example.txt", "w");
     * const f2 = fs.popen("date +%s", "r");
     * const sk = socket.connect({ family: socket.AF_UNIX, path: "/tmp/socket" });
     * sk.sendmsg("Hi there, here's some descriptors!", [
     * 	{ level: socket.SOL_SOCKET, type: socket.SCM_RIGHTS, data: [ f1, f2 ] }
     * ]);
     *
     * // Send multiple values in one datagram
     * sk.sendmsg([ "This", "is", "one", "message" ]);
     */
    sendmsg(data?: unknown, ancillaryData?: ControlMessage[] | string, address?: SocketAddress, flags?: number): Maybe<number>

    /**
     * Receives a message from the socket.
     *
     * Receives a message from the socket handle, allowing for more complex data
     * reception compared to `recv()`. This includes the ability to receive
     * ancillary data (such as file descriptors, credentials, etc.), multiple
     * message segments, and optional flags to modify the receive behavior.
     *
     * Returns an object containing the received message data, ancillary data,
     * and the sender's address.
     *
     * Returns `null` if an error occurred during the receive operation.
     *
     * @method recvmsg
     *
     * @param {number[]|number} [sizes]
     * Specifies the sizes of the buffers used for receiving the message. If an
     * array of numbers is provided, each number determines the size of an
     * individual buffer segment, creating multiple `struct iovec` for reception.
     * If a single number is provided, a single buffer of that size is used.
     *
     * @param {number} [ancillarySize]
     * The size allocated for the ancillary data buffer. If not provided, ancillary
     * data is not processed.
     *
     * @param {number} [flags]
     * Optional flags to modify the behavior of the receive operation. This should
     * be a bitwise OR-ed combination of flag values.
     *
     * @returns {?ReceivedMessage}
     * An object containing the received message data, ancillary data,
     * and the sender's address.
     *
     * @example
     * // Receive file descriptors over domain socket
     * const sk = socket.listen({ family: socket.AF_UNIX, path: "/tmp/socket" });
     * sk.setopt(socket.SOL_SOCKET, socket.SO_PASSCRED, true);
     *
     * const msg = sk.recvmsg(1024, 1024); *
     * for (let cmsg in msg.ancillary)
     *   if (cmsg.level == socket.SOL_SOCKET && cmsg.type == socket.SCM_RIGHTS)
     *     print(`Got some descriptors: ${cmsg.data}!\n`);
     *
     * // Receive message in segments of 10, 128 and 512 bytes
     * const msg = sk.recvmsg([ 10, 128, 512 ]);
     * print(`Message parts: ${msg.data[0]}, ${msg.data[1]}, ${msg.data[2]}\n`);
     *
     * // Peek buffer
     * const msg = sk.recvmsg(0, 0, socket.MSG_PEEK|socket.MSG_TRUNC);
     * print(`Received ${length(msg.data)} bytes, ${msg.length} bytes available\n`);
     */
    recvmsg(sizes?: number[] | number, ancillarySize?: number, flags?: number): Maybe<ReceivedMessage>

    /**
     * Binds a socket to a specific address.
     *
     * This function binds the socket to the specified address.
     *
     * Returns `true` if the socket is successfully bound.
     *
     * Returns `null` on error, e.g. when the address is in use.
     *
     * @method bind
     *
     * @param {string|SocketAddress} address
     * The IP address to bind the socket to.
     *
     * @returns {?boolean}
     *
     * @example
     * const sock = socket.create(…);
     * const success = sock.bind("192.168.0.1:80");
     *
     * if (success)
     *     print(`Socket bound successfully!\n`);
     * else
     *     print(`Failed to bind socket: ${sock.error()}.\n`);
     */
    bind(address: string | SocketAddress): Maybe<boolean>

    /**
     * Listen for connections on a socket.
     *
     * This function marks the socket as a passive socket, that is, as a socket that
     * will be used to accept incoming connection requests using `accept()`.
     *
     * The `backlog` parameter specifies the maximum length to which the queue of
     * pending connections may grow. If a connection request arrives when the queue
     * is full, the client connection might get refused.
     *
     * If `backlog` is not provided, it defaults to 128.
     *
     * Returns `true` if the socket is successfully marked as passive.
     * Returns `null` if an error occurred, e.g. when the requested port is in use.
     *
     * @method listen
     *
     * @param {number} [backlog=128]
     * The maximum length of the queue of pending connections.
     *
     * @returns {?boolean}
     *
     * @see {@link Socket#accept|accept()}
     *
     * @example
     * const sock = socket.create(…);
     * sock.bind(…);
     *
     * const success = sock.listen(10);
     * if (success)
     *     print(`Socket is listening for incoming connections!\n`);
     * else
     *     print(`Failed to listen on socket: ${sock.error()}\n`);
     */
    listen(backlog?: number): Maybe<boolean>

    /**
     * Accept a connection on a socket.
     *
     * This function accepts a connection on the socket. It extracts the first
     * connection request on the queue of pending connections, creates a new
     * connected socket, and returns a new socket handle referring to that socket.
     * The newly created socket is not in listening state and has no backlog.
     *
     * When a optional `address` dictionary is provided, it is populated with the
     * remote address details of the peer socket.
     *
     * The optional `flags` parameter is a bitwise-or-ed number of flags to modify
     * the behavior of accepted peer socket. Possible values are:
     * - `SOCK_CLOEXEC`: Enable close-on-exec semantics for the new socket.
     * - `SOCK_NONBLOCK`: Enable nonblocking mode for the new socket.
     *
     * Returns a socket handle representing the newly created peer socket of the
     * accepted connection.
     *
     * Returns `null` if an error occurred.
     *
     * @method accept
     *
     * @param {object} [address]
     * An optional dictionary to receive the address details of the peer socket.
     * See {@link SocketAddress|SocketAddress} for details.
     *
     * @param {number} [flags]
     * Optional flags to modify the behavior of the peer socket.
     *
     * @returns {?Socket}
     *
     * @example
     * const sock = socket.create(…);
     * sock.bind(…);
     * sock.listen();
     *
     * const peerAddress = {};
     * const newSocket = sock.accept(peerAddress, socket.SOCK_CLOEXEC);
     * if (newSocket)
     *     print(`Accepted connection from: ${peerAddress}\n`);
     * else
     *     print(`Failed to accept connection: ${sock.error()}\n`);
     */
    accept(address?: Record<string, unknown>, flags?: number): Maybe<Socket>

    /**
     * Shutdown part of a full-duplex connection.
     *
     * This function shuts down part of the full-duplex connection associated with
     * the socket handle. The `how` parameter specifies which half of the connection
     * to shut down. It can take one of the following constant values:
     *
     * - `SHUT_RD`: Disables further receive operations.
     * - `SHUT_WR`: Disables further send operations.
     * - `SHUT_RDWR`: Disables further send and receive operations.
     *
     * Returns `true` if the shutdown operation is successful.
     * Returns `null` if an error occurred.
     *
     * @method shutdown
     *
     * @param {number} how
     * Specifies which half of the connection to shut down.
     * It can be one of the following constant values: `SHUT_RD`, `SHUT_WR`,
     * or `SHUT_RDWR`.
     *
     * @returns {?boolean}
     *
     * @example
     * const sock = socket.create(…);
     * sock.connect(…);
     * // Perform data exchange…
     *
     * const success = sock.shutdown(socket.SHUT_WR);
     * if (success)
     *     print(`Send operations on socket shut down successfully.\n`);
     * else
     *     print(`Failed to shut down send operations: ${sock.error()}\n`);
     */
    shutdown(how: number): Maybe<boolean>

    /**
     * Retrieves the peer credentials.
     *
     * This function retrieves the remote uid, gid and pid of a connected UNIX
     * domain socket.
     *
     * Returns the remote credentials if the operation is successful.
     * Returns `null` on error.
     *
     * @method peercred
     *
     * @returns {?PeerCredentials}
     *
     * @example
     * const sock = socket.create(socket.AF_UNIX, …);
     * sock.connect(…);
     *
     * const peerCredentials = sock.peercred();
     * if (peerCredentials)
     *     print(`Peer credentials: ${peerCredentials}\n`);
     * else
     *     print(`Failed to retrieve peer credentials: ${sock.error()}\n`);
     */
    peercred(): Maybe<PeerCredentials>

    /**
     * Retrieves the remote address.
     *
     * This function retrieves the remote address of a connected socket.
     *
     * Returns the remote address if the operation is successful.
     * Returns `null` on error.
     *
     * @method peername
     *
     * @returns {?SocketAddress}
     *
     * @see {@link Socket#sockname|sockname()}
     *
     * @example
     * const sock = socket.create(…);
     * sock.connect(…);
     *
     * const peerAddress = sock.peername();
     * if (peerAddress)
     *     print(`Connected to ${peerAddress}\n`);
     * else
     *     print(`Failed to retrieve peer address: ${sock.error()}\n`);
     */
    peername(): Maybe<SocketAddress>

    /**
     * Retrieves the local address.
     *
     * This function retrieves the local address of a bound or connected socket.
     *
     * Returns the local address if the operation is successful.
     * Returns `null` on error.
     *
     * @method sockname
     *
     * @returns {?SocketAddress}
     *
     * @see {@link Socket#peername|peername()}
     *
     * @example
     * const sock = socket.create(…);
     * sock.connect(…);
     *
     * const myAddress = sock.sockname();
     * if (myAddress)
     *     print(`My source IP address is ${myAddress}\n`);
     * else
     *     print(`Failed to retrieve peer address: ${sock.error()}\n`);
     */
    sockname(): Maybe<SocketAddress>

    /**
     * Closes the socket.
     *
     * This function closes the socket, releasing its resources and terminating its
     * associated connections.
     *
     * Returns `true` if the socket was successfully closed.
     * Returns `null` on error.
     *
     * @method close
     *
     * @returns {?boolean}
     *
     * @example
     * const sock = socket.create(…);
     * sock.connect(…);
     * // Perform operations with the socket…
     * sock.close();
     */
    close(): Maybe<boolean>

    /**
     * Query error information.
     *
     * Returns a string containing a description of the last occurred error when
     * the *numeric* argument is absent or false.
     *
     * Returns a positive (`errno`) or negative (`EAI_*` constant) error code number
     * when the *numeric* argument is `true`.
     *
     * Returns `null` if there is no error information.
     *
     * @function error
     *
     * @param {boolean} [numeric]
     * Whether to return a numeric error code (`true`) or a human readable error
     * message (false).
     *
     * @returns {?string|?number}
     *
     * @example
     * // Trigger socket error by attempting to bind IPv6 address with IPv4 socket
     * socket.create(socket.AF_INET, socket.SOCK_STREAM, 0).bind("::", 8080);
     *
     * // Print error (should yield "Address family not supported by protocol")
     * print(socket.error(), "\n");
     *
     * // Trigger resolve error
     * socket.addrinfo("doesnotexist.org");
     *
     * // Query error code (should yield -2 for EAI_NONAME)
     * print(socket.error(true), "\n");  //
     */
    error(numeric?: boolean): Maybe<string | number>
  }

  /**
   * Query error information.
   *
   * Returns a string containing a description of the last occurred error when
   * the *numeric* argument is absent or false.
   *
   * Returns a positive (`errno`) or negative (`EAI_*` constant) error code number
   * when the *numeric* argument is `true`.
   *
   * Returns `null` if there is no error information.
   *
   * @function error
   *
   * @param {boolean} [numeric]
   * Whether to return a numeric error code (`true`) or a human readable error
   * message (false).
   *
   * @returns {?string|?number}
   *
   * @example
   * // Trigger socket error by attempting to bind IPv6 address with IPv4 socket
   * socket.create(socket.AF_INET, socket.SOCK_STREAM, 0).bind("::", 8080);
   *
   * // Print error (should yield "Address family not supported by protocol")
   * print(socket.error(), "\n");
   *
   * // Trigger resolve error
   * socket.addrinfo("doesnotexist.org");
   *
   * // Query error code (should yield -2 for EAI_NONAME)
   * print(socket.error(true), "\n");  //
   */
  export function error(numeric?: boolean): Maybe<string | number>

  /**
   * Returns a string containing a description of the positive (`errno`) or
   * negative (`EAI_*` constant) error code number given by the *code* argument.
   *
   * Returns `null` if the error code number is unknown.
   *
   * @function strerror
   *
   * @param {number} code
   * The error code.
   *
   * @returns {?string}
   *
   * @example
   * // Should output 'Name or service not known'.
   * print(socket.strerror(-2), '\n');
   *
   * // Should output 'No route to host'.
   * print(socket.strerror(113), '\n');
   */
  export function strerror(code: number): string | null

  /**
   * Parses the provided address value into a socket address representation.
   *
   * This function parses the given address value into a socket address
   * representation required for a number of socket operations. The address value
   * can be provided in various formats:
   * - For IPv4 addresses, it can be a string representing the IP address,
   *   optionally followed by a port number separated by colon, e.g.
   *   `192.168.0.1:8080`.
   * - For IPv6 addresses, it must be an address string enclosed in square
   *   brackets if a port number is specified, otherwise the brackets are
   *   optional. The address string may also include a scope ID in the form
   *   `%ifname` or `%number`, e.g. `[fe80::1%eth0]:8080` or `fe80::1%15`.
   * - Any string value containing a slash is treated as UNIX domain socket path.
   * - Alternatively, it can be provided as an array returned by
   *   {@link iptoarr|iptoarr()}, representing the address octets.
   * - It can also be an object representing a network address, with properties
   *   for `address` (the IP address) and `port` or a single property `path` to
   *   denote a UNIX domain socket address.
   *
   * @function sockaddr
   *
   * @param {string|number[]|SocketAddress} address
   * The address value to parse.
   *
   * @returns {?SocketAddress}
   * A socket address representation of the provided address value, or `null` if
   * the address could not be parsed.
   *
   * @example
   * // Parse an IP address string with port
   * const address1 = sockaddr('192.168.0.1:8080');
   *
   * // Parse an IPv6 address string with port and scope identifier
   * const address2 = sockaddr('[fe80::1%eth0]:8080');
   *
   * // Parse an array representing an IP address
   * const address3 = sockaddr([192, 168, 0, 1]);
   *
   * // Parse a network address object
   * const address4 = sockaddr({ address: '192.168.0.1', port: 8080 });
   *
   * // Convert a path value to a UNIX domain socket address
   * const address5 = sockaddr('/var/run/daemon.sock');
   */
  export function sockaddr(address: string | number[] | SocketAddress): Maybe<SocketAddress>

  /**
   * Resolves the given network address into hostname and service name.
   *
   * The `nameinfo()` function provides an API for reverse DNS lookup and service
   * name resolution. It returns an object containing the following properties:
   * - `hostname`: The resolved hostname.
   * - `service`: The resolved service name.
   *
   * Returns an object representing the resolved hostname and service name.
   * Return `null` if an error occurred during resolution.
   *
   * @function nameinfo
   *
   * @param {string|SocketAddress} address
   * The network address to resolve. It can be specified as:
   * - A string representing the IP address.
   * - An object representing the address with properties `address` and `port`.
   *
   * @param {number} [flags]
   * Optional flags that provide additional control over the resolution process,
   * specified as bitwise OR-ed number of `NI_*` constants.
   *
   * @returns {?{hostname: string, service: string}}
   *
   * @see {@link module:socket~"Socket Types"|Socket Types}
   * @see {@link module:socket~"Name Info Constants"|AName Info Constants}
   *
   * @example
   * // Resolve a network address into hostname and service name
   * const result = network.getnameinfo('192.168.1.1:80');
   * print(result); // { "hostname": "example.com", "service": "http" }
   */
  export function nameinfo(address: string | SocketAddress, flags?: number): Maybe<{ hostname: string; service: string }>

  /**
   * Resolves the given hostname and optional service name into a list of network
   * addresses, according to the provided hints.
   *
   * The `addrinfo()` function provides an API for performing DNS and service name
   * resolution. It returns an array of objects, each representing a resolved
   * address.
   *
   * Returns an array of resolved addresses.
   * Returns `null` if an error occurred during resolution.
   *
   * @function addrinfo
   *
   * @param {string} hostname
   * The hostname to resolve.
   *
   * @param {?string} [service]
   * Optional service name to resolve. If not provided, the service field of the
   * resulting address information structures is left uninitialized.
   *
   * @param {Object} [hints]
   * Optional hints object that provides additional control over the resolution
   * process. It can contain the following properties:
   * - `family`: The preferred address family (`AF_INET` or `AF_INET6`).
   * - `socktype`: The socket type (`SOCK_STREAM`, `SOCK_DGRAM`, etc.).
   * - `protocol`: The protocol of returned addresses.
   * - `flags`: Bitwise OR-ed `AI_*` flags to control the resolution behavior.
   *
   * @returns {?AddressInfo[]}
   *
   * @see {@link ~"Socket Types"|Socket Types}
   * @see {@link ~"Address Info Flags"|Address Info Flags}
   *
   * @example
   * // Resolve all addresses
   * const addresses = socket.addrinfo('example.org');
   *
   * // Resolve IPv4 addresses for a given hostname and service
   * const ipv4addresses = socket.addrinfo('example.com', 'http', { family: socket.AF_INET });
   *
   * // Resolve IPv6 addresses without specifying a service
   * const ipv6Addresses = socket.addrinfo('example.com', null, { family: socket.AF_INET6 });
   */
  export function addrinfo(
    hostname: string,
    service?: Maybe<string>,
    hints?: {
      family?: number
      socktype?: number
      protocol?: number
      flags?: number
    },
  ): Maybe<AddressInfo[]>

  /**
   * Polls a number of sockets for state changes.
   *
   * Returns an array of `[socket, flags]` tuples for each socket with pending
   * events. When a tuple is passed as socket argument, it is included as-is into
   * the result tuple array, with the flags entry changed to a bitwise OR-ed value
   * describing the pending events for this socket. When a plain socket instance
   * (or another kind of handle) is passed, a new tuple array is created for this
   * socket within the result tuple array, containing this socket as first and the
   * bitwise OR-ed pending events as second element.
   *
   * Returns `null` if an error occurred.
   *
   * @function poll
   *
   * @param {number} timeout
   * Amount of milliseconds to wait for socket activity before aborting the poll
   * call. If set to `0`, the poll call will return immediately if none of the
   * provided sockets has pending events, if set to a negative value, the poll
   * call will wait indefinitely, in all other cases the poll call will wait at
   * most for the given amount of milliseconds before returning.
   *
   * @param {...(Socket|PollSpec)} sockets
   * An arbitrary amount of socket arguments. Each argument may be either a plain
   * {@link Socket|socket instance} (or any other kind of handle
   * implementing a `fileno()` method) or a `[socket, flags]` tuple specifying the
   * socket and requested poll flags. If a plain socket (or other kind of handle)
   * instead of a tuple is provided, the requested poll flags default to
   * `POLLIN|POLLERR|POLLHUP` for this socket.
   *
   * @returns {PollSpec[]}
   *
   * @example
   * let x = socket.connect("example.org", 80);
   * let y = socket.connect("example.com", 80);
   *
   * // Pass plain socket arguments
   * let events = socket.poll(10, x, y);
   * print(events); // [ [ "<socket 0x7>", 0 ], [ "<socket 0x8>", 0 ] ]
   *
   * // Passing tuples allows attaching state information and requesting
   * // different I/O events
   * let events = socket.poll(10,
   * 	[ x, socket.POLLOUT | socket.POLLHUP, "This is example.org" ],
   * 	[ y, socket.POLLOUT | socket.POLLHUP, "This is example.com" ]
   * );
   * print(events); // [ [ "<socket 0x7>", 4, "This is example.org" ],
   *                //   [ "<socket 0x8>", 4, "This is example.com" ] ]
   */
  export function poll(timeout: number, ...sockets: Array<Socket | PollSpec>): Maybe<PollSpec[]>

  /**
   * Creates a network socket and connects it to the specified host and service.
   *
   * This high level function combines the functionality of
   * {@link create|create()},
   * {@link addrinfo|addrinfo()} and
   * {@link Socket#connect|connect()} to simplify connection
   * establishment with the socket module.
   *
   * @function connect
   *
   * @param {string|number[]|SocketAddress} host
   * The host to connect to, can be an IP address, hostname,
   * {@link SocketAddress|SocketAddress}, or an array value
   * returned by {@link iptoarr|iptoarr()}.
   *
   * @param {string|number} [service]
   * The service to connect to, can be a symbolic service name (such as "http") or
   * a port number. Optional if host is specified as
   * {@link SocketAddress|SocketAddress}.
   *
   * @param {Object} [hints]
   * Optional preferences for the socket. It can contain the following properties:
   * - `family`: The preferred address family (`AF_INET` or `AF_INET6`).
   * - `socktype`: The socket type (`SOCK_STREAM`, `SOCK_DGRAM`, etc.).
   * - `protocol`: The protocol of the created socket.
   * - `flags`: Bitwise OR-ed `AI_*` flags to control the resolution behavior.
   *
   * If no hints are not provided, the default socket type preference is set to
   * `SOCK_STREAM`.
   *
   * @param {number} [timeout=-1]
   * The timeout in milliseconds for socket connect operations. If set to a
   * negative value, no specifc time limit is imposed and the function will
   * block until either a connection was successfull or the underlying operating
   * system timeout is reached.
   *
   * @returns {Socket}
   *
   * @example
   * // Resolve host, try to connect to both resulting IPv4 and IPv6 addresses
   * let conn = socket.connect("example.org", 80);
   *
   * // Enforce usage of IPv6
   * let conn = socket.connect("example.com", 80, { family: socket.AF_INET6 });
   *
   * // Connect a UDP socket
   * let conn = socket.connect("192.168.1.1", 53, { socktype: socket.SOCK_DGRAM });
   *
   * // Bypass name resolution by specifying a SocketAddress structure
   * let conn = socket.connect({ address: "127.0.0.1", port: 9000 });
   *
   * // Use SocketAddress structure to connect a UNIX domain socket
   * let conn = socket.connect({ path: "/var/run/daemon.sock" });
   */
  export function connect(
    host: string | number[] | SocketAddress,
    service?: string | number,
    hints?: {
      family?: number
      socktype?: number
      protocol?: number
      flags?: number
    },
    timeout?: number,
  ): Socket

  /**
   * Binds a listening network socket to the specified host and service.
   *
   * This high-level function combines the functionality of
   * {@link create|create()},
   * {@link addrinfo|addrinfo()},
   * {@link Socket#bind|bind()}, and
   * {@link Socket#listen|listen()} to simplify setting up a
   * listening socket with the socket module.
   *
   * @function listen
   *
   * @param {string|number[]|SocketAddress} host
   * The host to bind to, can be an IP address, hostname,
   * {@link SocketAddress|SocketAddress}, or an array value
   * returned by {@link iptoarr|iptoarr()}.
   *
   * @param {string|number} [service]
   * The service to listen on, can be a symbolic service name (such as "http") or
   * a port number. Optional if host is specified as
   * {@link SocketAddress|SocketAddress}.
   *
   * @param {Object} [hints]
   * Optional preferences for the socket. It can contain the following properties:
   * - `family`: The preferred address family (`AF_INET` or `AF_INET6`).
   * - `socktype`: The socket type (`SOCK_STREAM`, `SOCK_DGRAM`, etc.).
   * - `protocol`: The protocol of the created socket.
   * - `flags`: Bitwise OR-ed `AI_*` flags to control the resolution behavior.
   *
   * If no hints are provided, the default socket type preference is set to
   * `SOCK_STREAM`.
   *
   * @param {number} [backlog=128]
   * The maximum length of the queue of pending connections.
   *
   * @param {boolean} [reuseaddr]
   * Whether to set the SO_REUSEADDR option before calling bind().
   *
   * @returns {Socket}
   *
   * @example
   * // Listen for incoming TCP connections on port 80
   * let server = socket.listen("localhost", 80);
   *
   * // Listen on IPv6 address only
   * let server = socket.listen("machine.local", 8080, { family: socket.AF_INET6 });
   *
   * // Listen on a UNIX domain socket
   * let server = socket.listen({ path: "/var/run/server.sock" });
   */
  export function listen(
    host: string | number[] | SocketAddress,
    service?: string | number,
    hints?: {
      family?: number
      socktype?: number
      protocol?: number
      flags?: number
    },
    backlog?: number,
    reuseaddr?: boolean,
  ): Socket

  /**
   * Creates a network socket instance.
   *
   * This function creates a new network socket with the specified domain and
   * type, determined by one of the modules `AF_*` and `SOCK_*` constants
   * respectively, and returns the resulting socket instance for use in subsequent
   * socket operations.
   *
   * The domain argument specifies the protocol family, such as AF_INET or
   * AF_INET6, and defaults to AF_INET if not provided.
   *
   * The type argument specifies the socket type, such as SOCK_STREAM or
   * SOCK_DGRAM, and defaults to SOCK_STREAM if not provided. It may also
   * be bitwise OR-ed with SOCK_NONBLOCK to enable non-blocking mode or
   * SOCK_CLOEXEC to enable close-on-exec semantics.
   *
   * The protocol argument may be used to indicate a particular protocol
   * to be used with the socket, and it defaults to 0 (automatically
   * determined protocol) if not provided.
   *
   * Returns a socket descriptor representing the newly created socket.
   *
   * Returns `null` if an error occurred during socket creation.
   *
   * @function create
   *
   * @param {number} [domain=AF_INET]
   * The communication domain for the socket, e.g., AF_INET or AF_INET6.
   *
   * @param {number} [type=SOCK_STREAM]
   * The socket type, e.g., SOCK_STREAM or SOCK_DGRAM. It may also be
   * bitwise OR-ed with SOCK_NONBLOCK or SOCK_CLOEXEC.
   *
   * @param {number} [protocol=0]
   * The protocol to be used with the socket.
   *
   * @returns {?Socket}
   * A socket instance representing the newly created socket.
   *
   * @example
   * // Create a TCP socket
   * const tcp_socket = create(AF_INET, SOCK_STREAM);
   *
   * // Create a nonblocking IPv6 UDP socket
   * const udp_socket = create(AF_INET6, SOCK_DGRAM | SOCK_NONBLOCK);
   */
  export function create(domain?: number, type?: number, protocol?: number): Maybe<Socket>
}
