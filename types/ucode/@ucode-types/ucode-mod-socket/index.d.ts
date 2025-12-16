/// <reference path="globals.d.ts" />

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
  import type { Maybe, FixOptionals, ValueOf, TUnknownObject, Satisfies, Enum2Object, Prettify, MaybeArray, IsNever } from 'ucode-tsutils'

  /**
   * Address Families
   *
   * Constants representing address families and socket domains.
   */
  const AddressFamily: {
    AF_UNSPEC: 0
    AF_UNIX: 1
    AF_INET: 2
    AF_INET6: 10
    AF_PACKET: 17
  }

  /** Unspecified address family. */
  export const AF_UNSPEC: typeof AddressFamily.AF_UNSPEC
  /** UNIX domain sockets. */
  export const AF_UNIX: typeof AddressFamily.AF_UNIX
  /** IPv4 Internet protocols. */
  export const AF_INET: typeof AddressFamily.AF_INET
  /** IPv6 Internet protocols. */
  export const AF_INET6: typeof AddressFamily.AF_INET6
  /** Low-level packet interface. */
  export const AF_PACKET: typeof AddressFamily.AF_PACKET

  /**
   * Socket Types
   *
   * The `SOCK_*` type and flag constants are used by
   * {@link create|create()} to specify the type of socket to
   * open. The {@link ISocket#accept|accept()} function
   * recognizes the `SOCK_NONBLOCK` and `SOCK_CLOEXEC` flags and applies them
   * to accepted peer sockets.
   */
  const SocketType: {
    SOCK_STREAM: 1
    SOCK_DGRAM: 2
    SOCK_RAW: 3
    SOCK_PACKET: 10
  }

  /** Provides sequenced, reliable, two-way, connection-based byte streams. */
  export const SOCK_STREAM: typeof SocketType.SOCK_STREAM
  /** Supports datagrams (connectionless, unreliable messages of a fixed maximum length). */
  export const SOCK_DGRAM: typeof SocketType.SOCK_DGRAM
  /** Provides raw network protocol access. */
  export const SOCK_RAW: typeof SocketType.SOCK_RAW
  /** Obsolete and should not be used. */
  export const SOCK_PACKET: typeof SocketType.SOCK_PACKET

  /**
   * Additional Socket Types.
   *
   * Flags to be ORed into the type parameter of {@link create|`create()`} and {@link pair|`pair()`}.
   *
   * Additionaly the {@link ISocket#accept|accept()} function
   * recognizes the `SOCK_NONBLOCK` and `SOCK_CLOEXEC` flags and applies them
   * to accepted peer sockets.
   *
   * @link https://man7.org/linux/man-pages/man2/socket.2.html#:~:text=the%20type%20argument%20serves%20a%20second%20purpose
   */
  enum ESocketTypeOr {
    SOCK_NONBLOCK = 0x00004000,
    SOCK_CLOEXEC = 0x02000000,
  }

  /** Enables non-blocking operation. */
  export const SOCK_NONBLOCK: typeof ESocketTypeOr.SOCK_NONBLOCK
  /** Sets the close-on-exec flag on the new file descriptor. */
  export const SOCK_CLOEXEC: typeof ESocketTypeOr.SOCK_CLOEXEC

  /**
   * Message Flags
   *
   * The `MSG_*` flag constants are commonly used in conjunction with the
   * {@link ISocket#send|send()} and
   * {@link ISocket#recv|recv()} functions.
   */
  enum EMessageFlag {
    MSG_CONFIRM = 0x800,
    MSG_DONTROUTE = 0x04,
    MSG_DONTWAIT = 0x40,
    MSG_EOR = 0x80,
    MSG_MORE = 0x8000,
    MSG_NOSIGNAL = 0x4000,
    MSG_OOB = 0x01,
    MSG_FASTOPEN = 0x20000000,
    MSG_CMSG_CLOEXEC = 0x40000000,
    MSG_ERRQUEUE = 0x2000,
    MSG_PEEK = 0x02,
    MSG_TRUNC = 0x20,
    MSG_WAITALL = 0x100,
  }

  type EMessageFlagSend = Extract<
    EMessageFlag,
    | EMessageFlag.MSG_CONFIRM
    | EMessageFlag.MSG_DONTROUTE
    | EMessageFlag.MSG_DONTWAIT
    | EMessageFlag.MSG_EOR
    | EMessageFlag.MSG_MORE
    | EMessageFlag.MSG_NOSIGNAL
    | EMessageFlag.MSG_OOB
    | EMessageFlag.MSG_FASTOPEN
  >

  type EMessageFlagRecv = Extract<
    EMessageFlag,
    | EMessageFlag.MSG_CMSG_CLOEXEC
    | EMessageFlag.MSG_DONTWAIT
    | EMessageFlag.MSG_ERRQUEUE
    | EMessageFlag.MSG_OOB
    | EMessageFlag.MSG_PEEK
    | EMessageFlag.MSG_TRUNC
    | EMessageFlag.MSG_WAITALL
  >

  /** Confirm path validity. */
  export const MSG_CONFIRM: typeof EMessageFlag.MSG_CONFIRM
  /** Send without using routing tables. */
  export const MSG_DONTROUTE: typeof EMessageFlag.MSG_DONTROUTE
  /** Enables non-blocking operation. */
  export const MSG_DONTWAIT: typeof EMessageFlag.MSG_DONTWAIT
  /** End of record. */
  export const MSG_EOR: typeof EMessageFlag.MSG_EOR
  /** Sender will send more. */
  export const MSG_MORE: typeof EMessageFlag.MSG_MORE
  /** Do not generate SIGPIPE. */
  export const MSG_NOSIGNAL: typeof EMessageFlag.MSG_NOSIGNAL
  /** Process out-of-band data. */
  export const MSG_OOB: typeof EMessageFlag.MSG_OOB
  /** Send data in TCP SYN. */
  export const MSG_FASTOPEN: typeof EMessageFlag.MSG_FASTOPEN
  /** Sets the close-on-exec flag on the received file descriptor. */
  export const MSG_CMSG_CLOEXEC: typeof EMessageFlag.MSG_CMSG_CLOEXEC
  /** Receive errors from ICMP. */
  export const MSG_ERRQUEUE: typeof EMessageFlag.MSG_ERRQUEUE
  /** Peeks at incoming messages. */
  export const MSG_PEEK: typeof EMessageFlag.MSG_PEEK
  /** Report if datagram truncation occurred. */
  export const MSG_TRUNC: typeof EMessageFlag.MSG_TRUNC
  /** Wait for full message. */
  export const MSG_WAITALL: typeof EMessageFlag.MSG_WAITALL

  /**
   * Socket Levels
   */
  const enum SocketLevel {
    SOL_SOCKET = 1,
    IPPROTO_IP = 0,
    IPPROTO_IPV6 = 41,
    IPPROTO_TCP = 6,
    IPPROTO_UDP = 17,
    SOL_PACKET = 263,
  }

  /**
   * Ip Protocols
   */
  const IpProto: Enum2Object<{
    IPPROTO_IP: SocketLevel.IPPROTO_IP
    IPPROTO_IPV6: SocketLevel.IPPROTO_IPV6
    IPPROTO_TCP: SocketLevel.IPPROTO_TCP
    IPPROTO_UDP: SocketLevel.IPPROTO_UDP
  }>

  /**
   * Dummy protocol for IP.
   *
   * Specifies the IP protocol number and may be
   * passed as third argument to {@link create|create()} as well
   * as *level* argument value to {@link ISocket#getopt|getopt()}
   * and {@link ISocket#setopt|setopt()}.
   */
  export const IPPROTO_IP: typeof IpProto.IPPROTO_IP
  /** The IPv6 protocol.
   *
   * The `IPPROTO_IPV6` constant specifies the IPv6 protocol number and may be
   * passed as third argument to {@link create|create()} as well
   * as *level* argument value to {@link ISocket#getopt|getopt()}
   * and {@link ISocket#setopt|setopt()}.
   */
  export const IPPROTO_IPV6: typeof IpProto.IPPROTO_IPV6
  /**
   * TCP protocol.
   *
   * The `IPPROTO_TCP` constant specifies the TCP protocol number and may be
   * passed as third argument to {@link create|create()} as well
   * as *level* argument value to {@link ISocket#getopt|getopt()}
   * and {@link ISocket#setopt|setopt()}.
   */
  export const IPPROTO_TCP: typeof IpProto.IPPROTO_TCP
  /**
   * UDP protocol.
   *
   * The `IPPROTO_UDP` constant specifies the UDP protocol number and may be
   * passed as third argument to {@link create|create()} as well
   * as *level* argument value to {@link ISocket#getopt|getopt()}
   * and {@link ISocket#setopt|setopt()}.
   */
  export const IPPROTO_UDP: typeof IpProto.IPPROTO_UDP

  /**
   * Socket options at the socket API level.
   *
   * The `SOL_SOCKET` constant is passed as *level* argument to the
   * {@link ISocket#getopt|getopt()} and
   * {@link ISocket#setopt|setopt()} functions in order to set
   * or retrieve generic socket option values.
   */
  export const SOL_SOCKET: SocketLevel.SOL_SOCKET

  /**
   * Socket options at the packet API level.
   *
   * The `SOL_PACKET` constant specifies the packet socket level and may be
   * passed as *level* argument value to
   * {@link ISocket#getopt|getopt()} and
   * {@link ISocket#setopt|setopt()}.
   */
  export const SOL_PACKET: SocketLevel.SOL_PACKET

  /**
   * Socket level message types.
   */
  const SocketLevelMessageType: {
    SCM_RIGHTS: 0x01
    SCM_CREDENTIALS: 0x02
  }

  /** Transfer file descriptors. */
  export const SCM_RIGHTS: typeof SocketLevelMessageType.SCM_RIGHTS
  /** Credentials passing. */
  export const SCM_CREDENTIALS: typeof SocketLevelMessageType.SCM_CREDENTIALS

  /**
   * IP Protocol Constants
   *
   * The `IP_*` constants are option names recognized by
   * {@link ISocket#getopt|getopt()}
   * and {@link ISocket#setopt|setopt()}, in conjunction with
   * the `IPPROTO_IP` socket level.
   */
  enum IpOption {
    IP_ADD_MEMBERSHIP = 35,
    IP_ADD_SOURCE_MEMBERSHIP = 39,
    IP_BIND_ADDRESS_NO_PORT = 24,
    IP_BLOCK_SOURCE = 38,
    IP_DROP_MEMBERSHIP = 36,
    IP_DROP_SOURCE_MEMBERSHIP = 40,
    IP_FREEBIND = 15,
    IP_HDRINCL = 3,
    IP_MSFILTER = 41,
    IP_MTU = 14,
    IP_MTU_DISCOVER = 10,
    IP_MULTICAST_ALL = 49,
    IP_MULTICAST_IF = 32,
    IP_MULTICAST_LOOP = 34,
    IP_MULTICAST_TTL = 33,
    IP_NODEFRAG = 22,
    IP_OPTIONS = 4,
    IP_PASSSEC = 18,
    IP_PKTINFO = 8,
    IP_RECVERR = 11,
    IP_RECVOPTS = 6,
    IP_RECVORIGDSTADDR = 20,
    IP_RECVTOS = 13,
    IP_RECVTTL = 12,
    IP_RETOPTS = 7,
    IP_ROUTER_ALERT = 5,
    IP_TOS = 1,
    IP_TRANSPARENT = 19,
    IP_TTL = 2,
    IP_UNBLOCK_SOURCE = 37,
  }

  /** Add an IP group membership. */
  export const IP_ADD_MEMBERSHIP: typeof IpOption.IP_ADD_MEMBERSHIP
  /** Add an IP group/source membership. */
  export const IP_ADD_SOURCE_MEMBERSHIP: typeof IpOption.IP_ADD_SOURCE_MEMBERSHIP
  /** Bind to the device only. */
  export const IP_BIND_ADDRESS_NO_PORT: typeof IpOption.IP_BIND_ADDRESS_NO_PORT
  /** Block IP group/source. */
  export const IP_BLOCK_SOURCE: typeof IpOption.IP_BLOCK_SOURCE
  /** Drop an IP group membership. */
  export const IP_DROP_MEMBERSHIP: typeof IpOption.IP_DROP_MEMBERSHIP
  /** Drop an IP group/source membership. */
  export const IP_DROP_SOURCE_MEMBERSHIP: typeof IpOption.IP_DROP_SOURCE_MEMBERSHIP
  /** Allow binding to an IP address not assigned to a network interface. */
  export const IP_FREEBIND: typeof IpOption.IP_FREEBIND
  /** Header is included with data. */
  export const IP_HDRINCL: typeof IpOption.IP_HDRINCL
  /** Filter IP multicast source memberships. */
  export const IP_MSFILTER: typeof IpOption.IP_MSFILTER
  /** Path MTU discovery. */
  export const IP_MTU: typeof IpOption.IP_MTU
  /** Control Path MTU discovery. */
  export const IP_MTU_DISCOVER: typeof IpOption.IP_MTU_DISCOVER
  /** Receive all multicast packets. */
  export const IP_MULTICAST_ALL: typeof IpOption.IP_MULTICAST_ALL
  /** Set outgoing interface for multicast packets. */
  export const IP_MULTICAST_IF: typeof IpOption.IP_MULTICAST_IF
  /** Control multicast packet looping. */
  export const IP_MULTICAST_LOOP: typeof IpOption.IP_MULTICAST_LOOP
  /** Set time-to-live for outgoing multicast packets. */
  export const IP_MULTICAST_TTL: typeof IpOption.IP_MULTICAST_TTL
  /** Don't fragment IP packets. */
  export const IP_NODEFRAG: typeof IpOption.IP_NODEFRAG
  /** Set/get IP options. */
  export const IP_OPTIONS: typeof IpOption.IP_OPTIONS
  /** Pass security information. */
  export const IP_PASSSEC: typeof IpOption.IP_PASSSEC
  /** Receive packet information. */
  export const IP_PKTINFO: typeof IpOption.IP_PKTINFO
  /** Receive all ICMP errors. */
  export const IP_RECVERR: typeof IpOption.IP_RECVERR
  /** Receive all IP options. */
  export const IP_RECVOPTS: typeof IpOption.IP_RECVOPTS
  /** Receive original destination address of the socket. */
  export const IP_RECVORIGDSTADDR: typeof IpOption.IP_RECVORIGDSTADDR
  /** Receive IP TOS. */
  export const IP_RECVTOS: typeof IpOption.IP_RECVTOS
  /** Receive IP TTL. */
  export const IP_RECVTTL: typeof IpOption.IP_RECVTTL
  /** Set/get IP options. */
  export const IP_RETOPTS: typeof IpOption.IP_RETOPTS
  /** Receive ICMP msgs generated by router. */
  export const IP_ROUTER_ALERT: typeof IpOption.IP_ROUTER_ALERT
  /** IP type of service and precedence. */
  export const IP_TOS: typeof IpOption.IP_TOS
  /** Transparent proxy support. */
  export const IP_TRANSPARENT: typeof IpOption.IP_TRANSPARENT
  /** IP time-to-live. */
  export const IP_TTL: typeof IpOption.IP_TTL
  /** Unblock IP group/source. */
  export const IP_UNBLOCK_SOURCE: typeof IpOption.IP_UNBLOCK_SOURCE

  /**
   * IPv6 Protocol Constants
   *
   * The `IPV6_*` constants are option names recognized by
   * {@link ISocket#getopt|getopt()}
   * and {@link ISocket#setopt|setopt()}, in conjunction with
   * the `IPPROTO_IPV6` socket level.
   */
  enum Ip6Option {
    IPV6_ADDRFORM = 1,
    IPV6_ADDR_PREFERENCES = 72,
    IPV6_ADD_MEMBERSHIP = 20,
    IPV6_AUTHHDR = 10,
    IPV6_AUTOFLOWLABEL = 70,
    IPV6_DONTFRAG = 62,
    IPV6_DROP_MEMBERSHIP = 21,
    IPV6_DSTOPTS = 59,
    IPV6_FLOWINFO_SEND = 33,
    IPV6_FLOWINFO = 11,
    IPV6_FLOWLABEL_MGR = 32,
    IPV6_FREEBIND = 78,
    IPV6_HOPLIMIT = 52,
    IPV6_HOPOPTS = 54,
    IPV6_JOIN_ANYCAST = 27,
    IPV6_LEAVE_ANYCAST = 28,
    IPV6_MINHOPCOUNT = 73,
    IPV6_MTU = 24,
    IPV6_MTU_DISCOVER = 23,
    IPV6_MULTICAST_ALL = 29,
    IPV6_MULTICAST_HOPS = 18,
    IPV6_MULTICAST_IF = 17,
    IPV6_MULTICAST_LOOP = 19,
    IPV6_PKTINFO = 50,
    IPV6_RECVDSTOPTS = 58,
    IPV6_RECVERR = 25,
    IPV6_RECVFRAGSIZE = 77,
    IPV6_RECVHOPLIMIT = 51,
    IPV6_RECVHOPOPTS = 53,
    IPV6_RECVORIGDSTADDR = 74,
    IPV6_RECVPATHMTU = 60,
    IPV6_RECVPKTINFO = 49,
    IPV6_RECVRTHDR = 56,
    IPV6_RECVTCLASS = 66,
    IPV6_ROUTER_ALERT_ISOLATE = 30,
    IPV6_ROUTER_ALERT = 22,
    IPV6_RTHDR = 57,
    IPV6_RTHDRDSTOPTS = 55,
    IPV6_TCLASS = 67,
    IPV6_TRANSPARENT = 75,
    IPV6_UNICAST_HOPS = 16,
    IPV6_UNICAST_IF = 76,
    IPV6_V6ONLY = 26,
  }

  /** Turn an AF_INET6 socket into a socket of a different address family. Only AF_INET is supported. */
  export const IPV6_ADDRFORM: typeof Ip6Option.IPV6_ADDRFORM
  /** Specify preferences for address selection. */
  export const IPV6_ADDR_PREFERENCES: typeof Ip6Option.IPV6_ADDR_PREFERENCES
  /** Add an IPv6 group membership. */
  export const IPV6_ADD_MEMBERSHIP: typeof Ip6Option.IPV6_ADD_MEMBERSHIP
  /** Set delivery of the authentication header control message for incoming datagrams. */
  export const IPV6_AUTHHDR: typeof Ip6Option.IPV6_AUTHHDR
  /** Enable or disable automatic flow labels. */
  export const IPV6_AUTOFLOWLABEL: typeof Ip6Option.IPV6_AUTOFLOWLABEL
  /** Control whether the socket allows IPv6 fragmentation. */
  export const IPV6_DONTFRAG: typeof Ip6Option.IPV6_DONTFRAG
  /** Drop an IPv6 group membership. */
  export const IPV6_DROP_MEMBERSHIP: typeof Ip6Option.IPV6_DROP_MEMBERSHIP
  /** Set delivery of the destination options control message for incoming datagrams. */
  export const IPV6_DSTOPTS: typeof Ip6Option.IPV6_DSTOPTS
  /** Control whether flow information is sent. */
  export const IPV6_FLOWINFO_SEND: typeof Ip6Option.IPV6_FLOWINFO_SEND
  /** Set delivery of the flow ID control message for incoming datagrams. */
  export const IPV6_FLOWINFO: typeof Ip6Option.IPV6_FLOWINFO
  /** Manage flow labels. */
  export const IPV6_FLOWLABEL_MGR: typeof Ip6Option.IPV6_FLOWLABEL_MGR
  /** Allow binding to an IP address not assigned to a network interface. */
  export const IPV6_FREEBIND: typeof Ip6Option.IPV6_FREEBIND
  /** Set delivery of the hop limit control message for incoming datagrams. */
  export const IPV6_HOPLIMIT: typeof Ip6Option.IPV6_HOPLIMIT
  /** Set delivery of the hop options control message for incoming datagrams. */
  export const IPV6_HOPOPTS: typeof Ip6Option.IPV6_HOPOPTS
  /** Join an anycast group. */
  export const IPV6_JOIN_ANYCAST: typeof Ip6Option.IPV6_JOIN_ANYCAST
  /** Leave an anycast group. */
  export const IPV6_LEAVE_ANYCAST: typeof Ip6Option.IPV6_LEAVE_ANYCAST
  /** Set the minimum hop count. */
  export const IPV6_MINHOPCOUNT: typeof Ip6Option.IPV6_MINHOPCOUNT
  /** Retrieve or set the MTU to be used for the socket. */
  export const IPV6_MTU: typeof Ip6Option.IPV6_MTU
  /** Control path-MTU discovery on the socket. */
  export const IPV6_MTU_DISCOVER: typeof Ip6Option.IPV6_MTU_DISCOVER
  /** Control whether the socket receives all multicast packets. */
  export const IPV6_MULTICAST_ALL: typeof Ip6Option.IPV6_MULTICAST_ALL
  /** Set the multicast hop limit for the socket. */
  export const IPV6_MULTICAST_HOPS: typeof Ip6Option.IPV6_MULTICAST_HOPS
  /** Set the device for outgoing multicast packets on the socket. */
  export const IPV6_MULTICAST_IF: typeof Ip6Option.IPV6_MULTICAST_IF
  /** Control whether the socket sees multicast packets that it has sent itself. */
  export const IPV6_MULTICAST_LOOP: typeof Ip6Option.IPV6_MULTICAST_LOOP
  /** Set delivery of the IPV6_PKTINFO control message on incoming datagrams. */
  export const IPV6_PKTINFO: typeof Ip6Option.IPV6_PKTINFO
  /** Control receiving of the destination options control message. */
  export const IPV6_RECVDSTOPTS: typeof Ip6Option.IPV6_RECVDSTOPTS
  /** Control receiving of asynchronous error options. */
  export const IPV6_RECVERR: typeof Ip6Option.IPV6_RECVERR
  /** Control receiving of fragment size. */
  export const IPV6_RECVFRAGSIZE: typeof Ip6Option.IPV6_RECVFRAGSIZE
  /** Control receiving of hop limit. */
  export const IPV6_RECVHOPLIMIT: typeof Ip6Option.IPV6_RECVHOPLIMIT
  /** Control receiving of hop options. */
  export const IPV6_RECVHOPOPTS: typeof Ip6Option.IPV6_RECVHOPOPTS
  /** Control receiving of the original destination address. */
  export const IPV6_RECVORIGDSTADDR: typeof Ip6Option.IPV6_RECVORIGDSTADDR
  /** Control receiving of path MTU. */
  export const IPV6_RECVPATHMTU: typeof Ip6Option.IPV6_RECVPATHMTU
  /** Control receiving of packet information. */
  export const IPV6_RECVPKTINFO: typeof Ip6Option.IPV6_RECVPKTINFO
  /** Control receiving of routing header. */
  export const IPV6_RECVRTHDR: typeof Ip6Option.IPV6_RECVRTHDR
  /** Control receiving of traffic class. */
  export const IPV6_RECVTCLASS: typeof Ip6Option.IPV6_RECVTCLASS
  /** Control isolation of router alert messages. */
  export const IPV6_ROUTER_ALERT_ISOLATE: typeof Ip6Option.IPV6_ROUTER_ALERT_ISOLATE
  /** Pass forwarded packets containing a router alert hop-by-hop option to this socket. */
  export const IPV6_ROUTER_ALERT: typeof Ip6Option.IPV6_ROUTER_ALERT
  /** Set delivery of the routing header control message for incoming datagrams. */
  export const IPV6_RTHDR: typeof Ip6Option.IPV6_RTHDR
  /** Set delivery of the routing header destination options control message. */
  export const IPV6_RTHDRDSTOPTS: typeof Ip6Option.IPV6_RTHDRDSTOPTS
  /** Set the traffic class. */
  export const IPV6_TCLASS: typeof Ip6Option.IPV6_TCLASS
  /** Enable transparent proxy support. */
  export const IPV6_TRANSPARENT: typeof Ip6Option.IPV6_TRANSPARENT
  /** Set the unicast hop limit for the socket. */
  export const IPV6_UNICAST_HOPS: typeof Ip6Option.IPV6_UNICAST_HOPS
  /** Set the interface for outgoing unicast packets. */
  export const IPV6_UNICAST_IF: typeof Ip6Option.IPV6_UNICAST_IF
  /** Restrict the socket to sending and receiving IPv6 packets only. */
  export const IPV6_V6ONLY: typeof Ip6Option.IPV6_V6ONLY

  /**
   * Socket Option Constants
   *
   * The `SO_*` constants are passed as *option* argument in conjunction with
   * the `SOL_SOCKET` level to specify the specific option to get or set on
   * the socket.
   */
  enum SocketOption {
    SO_ACCEPTCONN = 30,
    SO_ATTACH_BPF = 50,
    SO_ATTACH_FILTER = 26,
    SO_ATTACH_REUSEPORT_CBPF = 51,
    SO_ATTACH_REUSEPORT_EBPF = 52,
    SO_BINDTODEVICE = 25,
    SO_BROADCAST = 6,
    SO_BUSY_POLL = 46,
    SO_DEBUG = 1,
    SO_DETACH_BPF = 27, // ?
    SO_DETACH_FILTER = 27, // ?
    SO_DOMAIN = 39,
    SO_DONTROUTE = 5,
    SO_ERROR = 4,
    SO_INCOMING_CPU = 49,
    SO_INCOMING_NAPI_ID = 56,
    SO_KEEPALIVE = 9,
    SO_LINGER = 13,
    SO_LOCK_FILTER = 44,
    SO_MARK = 36,
    SO_OOBINLINE = 10,
    SO_PASSCRED = 16,
    SO_PASSSEC = 34,
    SO_PEEK_OFF = 42,
    SO_PEERCRED = 17,
    SO_PEERSEC = 31,
    SO_PRIORITY = 12,
    SO_PROTOCOL = 38,
    SO_RCVBUF = 8,
    SO_RCVBUFFORCE = 33,
    SO_RCVLOWAT = 18,
    SO_RCVTIMEO = 20 | 66, // old | new,
    SO_REUSEADDR = 2,
    SO_REUSEPORT = 15,
    SO_RXQ_OVFL = 40,
    SO_SNDBUF = 7,
    SO_SNDBUFFORCE = 32,
    SO_SNDLOWAT = 19,
    SO_SNDTIMEO = 21 | 67, // old | new
    SO_TIMESTAMP = 29 | 63, // old | new
    SO_TIMESTAMPNS = 35 | 64, // old | new
    SO_TYPE = 3,
  }

  /** Reports whether socket listening is enabled. */
  export const SO_ACCEPTCONN: typeof SocketOption.SO_ACCEPTCONN
  /** Attach BPF program to socket. */
  export const SO_ATTACH_BPF: typeof SocketOption.SO_ATTACH_BPF
  /** Attach a socket filter. */
  export const SO_ATTACH_FILTER: typeof SocketOption.SO_ATTACH_FILTER
  /** Attach BPF program for cgroup and skb program reuseport hook. */
  export const SO_ATTACH_REUSEPORT_CBPF: typeof SocketOption.SO_ATTACH_REUSEPORT_CBPF
  /** Attach eBPF program for cgroup and skb program reuseport hook. */
  export const SO_ATTACH_REUSEPORT_EBPF: typeof SocketOption.SO_ATTACH_REUSEPORT_EBPF
  /** Bind socket to a specific interface. */
  export const SO_BINDTODEVICE: typeof SocketOption.SO_BINDTODEVICE
  /** Allow transmission of broadcast messages. */
  export const SO_BROADCAST: typeof SocketOption.SO_BROADCAST
  /** Enable busy polling. */
  export const SO_BUSY_POLL: typeof SocketOption.SO_BUSY_POLL
  /** Enable socket debugging. */
  export const SO_DEBUG: typeof SocketOption.SO_DEBUG
  /** Detach BPF program from socket. */
  export const SO_DETACH_BPF: typeof SocketOption.SO_DETACH_BPF
  /** Detach a socket filter. */
  export const SO_DETACH_FILTER: typeof SocketOption.SO_DETACH_FILTER
  /** Retrieves the domain of the socket. */
  export const SO_DOMAIN: typeof SocketOption.SO_DOMAIN
  /** Send packets directly without routing. */
  export const SO_DONTROUTE: typeof SocketOption.SO_DONTROUTE
  /** Retrieves and clears the error status for the socket. */
  export const SO_ERROR: typeof SocketOption.SO_ERROR
  /** Retrieves the CPU number on which the last packet was received. */
  export const SO_INCOMING_CPU: typeof SocketOption.SO_INCOMING_CPU
  /** Retrieves the NAPI ID of the device. */
  export const SO_INCOMING_NAPI_ID: typeof SocketOption.SO_INCOMING_NAPI_ID
  /** Enable keep-alive packets. */
  export const SO_KEEPALIVE: typeof SocketOption.SO_KEEPALIVE
  /** Set linger on close. */
  export const SO_LINGER: typeof SocketOption.SO_LINGER
  /** Set or get the socket filter lock state. */
  export const SO_LOCK_FILTER: typeof SocketOption.SO_LOCK_FILTER
  /** Set the mark for packets sent through the socket. */
  export const SO_MARK: typeof SocketOption.SO_MARK
  /** Enables out-of-band data to be received in the normal data stream. */
  export const SO_OOBINLINE: typeof SocketOption.SO_OOBINLINE
  /** Enable the receiving of SCM_CREDENTIALS control messages. */
  export const SO_PASSCRED: typeof SocketOption.SO_PASSCRED
  /** Enable the receiving of security context. */
  export const SO_PASSSEC: typeof SocketOption.SO_PASSSEC
  /** Returns the number of bytes in the receive buffer without removing them. */
  export const SO_PEEK_OFF: typeof SocketOption.SO_PEEK_OFF
  /** Retrieves the credentials of the foreign peer. */
  export const SO_PEERCRED: typeof SocketOption.SO_PEERCRED
  /** Retrieves the security context of the foreign peer. */
  export const SO_PEERSEC: typeof SocketOption.SO_PEERSEC
  /** Set the protocol-defined priority for all packets. */
  export const SO_PRIORITY: typeof SocketOption.SO_PRIORITY
  /** Retrieves the protocol number. */
  export const SO_PROTOCOL: typeof SocketOption.SO_PROTOCOL
  /** Set the receive buffer size. */
  export const SO_RCVBUF: typeof SocketOption.SO_RCVBUF
  /** Set the receive buffer size forcefully. */
  export const SO_RCVBUFFORCE: typeof SocketOption.SO_RCVBUFFORCE
  /** Set the minimum number of bytes to process for input operations. */
  export const SO_RCVLOWAT: typeof SocketOption.SO_RCVLOWAT
  /** Set the timeout for receiving data. */
  export const SO_RCVTIMEO: typeof SocketOption.SO_RCVTIMEO
  /** Allow the socket to be bound to an address that is already in use. */
  export const SO_REUSEADDR: typeof SocketOption.SO_REUSEADDR
  /** Enable duplicate address and port bindings. */
  export const SO_REUSEPORT: typeof SocketOption.SO_REUSEPORT
  /** Reports if the receive queue has overflown. */
  export const SO_RXQ_OVFL: typeof SocketOption.SO_RXQ_OVFL
  /** Set the send buffer size. */
  export const SO_SNDBUF: typeof SocketOption.SO_SNDBUF
  /** Set the send buffer size forcefully. */
  export const SO_SNDBUFFORCE: typeof SocketOption.SO_SNDBUFFORCE
  /** Set the minimum number of bytes to process for output operations. */
  export const SO_SNDLOWAT: typeof SocketOption.SO_SNDLOWAT
  /** Set the timeout for sending data. */
  export const SO_SNDTIMEO: typeof SocketOption.SO_SNDTIMEO
  /** Enable receiving of timestamps. */
  export const SO_TIMESTAMP: typeof SocketOption.SO_TIMESTAMP
  /** Enable receiving of nanosecond timestamps. */
  export const SO_TIMESTAMPNS: typeof SocketOption.SO_TIMESTAMPNS
  /** Retrieves the type of the socket (e.g., SOCK_STREAM). */
  export const SO_TYPE: typeof SocketOption.SO_TYPE

  /**
   * TCP Protocol Constants
   *
   * The `TCP_*` constants are *option* argument values recognized by
   * {@link ISocket#getopt|getopt()}
   * and {@link ISocket#setopt|setopt()}, in conjunction with
   * the `IPPROTO_TCP` socket level.
   */
  enum TcpOption {
    TCP_CONGESTION = 13,
    TCP_CORK = 3,
    TCP_DEFER_ACCEPT = 9,
    TCP_FASTOPEN = 23,
    TCP_FASTOPEN_CONNECT = 30,
    TCP_INFO = 11,
    TCP_KEEPCNT = 6,
    TCP_KEEPIDLE = 4,
    TCP_KEEPINTVL = 5,
    TCP_LINGER2 = 8,
    TCP_MAXSEG = 2,
    TCP_NODELAY = 1,
    TCP_QUICKACK = 12,
    TCP_SYNCNT = 7,
    TCP_USER_TIMEOUT = 18,
    TCP_WINDOW_CLAMP = 10,
  }

  /** Set the congestion control algorithm. */
  export const TCP_CONGESTION: typeof TcpOption.TCP_CONGESTION
  /** Delay packet transmission until full-sized packets are available. */
  export const TCP_CORK: typeof TcpOption.TCP_CORK
  /** Delay accepting incoming connections until data arrives. */
  export const TCP_DEFER_ACCEPT: typeof TcpOption.TCP_DEFER_ACCEPT
  /** Enable TCP Fast Open. */
  export const TCP_FASTOPEN: typeof TcpOption.TCP_FASTOPEN
  /** Perform TFO connect. */
  export const TCP_FASTOPEN_CONNECT: typeof TcpOption.TCP_FASTOPEN_CONNECT
  /** Retrieve TCP statistics. */
  export const TCP_INFO: typeof TcpOption.TCP_INFO
  /** Number of keepalive probes. */
  export const TCP_KEEPCNT: typeof TcpOption.TCP_KEEPCNT
  /** Time before keepalive probes begin. */
  export const TCP_KEEPIDLE: typeof TcpOption.TCP_KEEPIDLE
  /** Interval between keepalive probes. */
  export const TCP_KEEPINTVL: typeof TcpOption.TCP_KEEPINTVL
  /** Lifetime of orphaned FIN_WAIT2 state sockets. */
  export const TCP_LINGER2: typeof TcpOption.TCP_LINGER2
  /** Maximum segment size. */
  export const TCP_MAXSEG: typeof TcpOption.TCP_MAXSEG
  /** Disable Nagle's algorithm. */
  export const TCP_NODELAY: typeof TcpOption.TCP_NODELAY
  /** Enable quick ACKs. */
  export const TCP_QUICKACK: typeof TcpOption.TCP_QUICKACK
  /** Number of SYN retransmits. */
  export const TCP_SYNCNT: typeof TcpOption.TCP_SYNCNT
  /** Set the user timeout. */
  export const TCP_USER_TIMEOUT: typeof TcpOption.TCP_USER_TIMEOUT
  /** Set the maximum window. */
  export const TCP_WINDOW_CLAMP: typeof TcpOption.TCP_WINDOW_CLAMP

  /**
   * Packet Socket Constants
   *
   * Most `PACKET_*` constants are *option* argument values recognized by
   * {@link ISocket#getopt|getopt()}
   * and {@link ISocket#setopt|setopt()}, in conjunction with
   * the `SOL_PACKET` socket level.
   *
   * The constants `PACKET_MR_PROMISC`, `PACKET_MR_MULTICAST` and
   * `PACKET_MR_ALLMULTI` are used in conjunction with the
   * `PACKET_ADD_MEMBERSHIP` and `PACKET_DROP_MEMBERSHIP` options to specify
   * the packet socket receive mode.
   *
   * The constants `PACKET_HOST`, `PACKET_BROADCAST`, `PACKET_MULTICAST`,
   * `PACKET_OTHERHOST` and `PACKET_OUTGOING` may be used as *packet_type*
   * value in {@link ISocket.SocketAddress|socket address}
   * structures.
   */
  enum PacketOption {
    PACKET_ADD_MEMBERSHIP = 1,
    PACKET_DROP_MEMBERSHIP = 2,
    PACKET_AUXDATA = 8,
    PACKET_FANOUT = 18,
    PACKET_LOSS = 14,
    PACKET_RESERVE = 12,
    PACKET_RX_RING = 5,
    PACKET_STATISTICS = 6,
    PACKET_TIMESTAMP = 17,
    PACKET_TX_RING = 13,
    PACKET_VERSION = 10,
    PACKET_QDISC_BYPASS = 20,
    PACKET_MR_PROMISC = 1,
    PACKET_MR_MULTICAST = 0,
    PACKET_MR_ALLMULTI = 2,
    PACKET_HOST = 0,
    PACKET_BROADCAST = 1,
    PACKET_MULTICAST = 2,
    PACKET_OTHERHOST = 3,
    PACKET_OUTGOING = 4,
  }

  /** Add a multicast group membership. */
  export const PACKET_ADD_MEMBERSHIP: typeof PacketOption.PACKET_ADD_MEMBERSHIP
  /** Drop a multicast group membership. */
  export const PACKET_DROP_MEMBERSHIP: typeof PacketOption.PACKET_DROP_MEMBERSHIP
  /** Receive auxiliary data (packet info). */
  export const PACKET_AUXDATA: typeof PacketOption.PACKET_AUXDATA
  /** Configure packet fanout. */
  export const PACKET_FANOUT: typeof PacketOption.PACKET_FANOUT
  /** Retrieve the current packet loss statistics. */
  export const PACKET_LOSS: typeof PacketOption.PACKET_LOSS
  /** Reserve space for packet headers. */
  export const PACKET_RESERVE: typeof PacketOption.PACKET_RESERVE
  /** Configure a receive ring buffer. */
  export const PACKET_RX_RING: typeof PacketOption.PACKET_RX_RING
  /** Retrieve packet statistics. */
  export const PACKET_STATISTICS: typeof PacketOption.PACKET_STATISTICS
  /** Retrieve packet timestamps. */
  export const PACKET_TIMESTAMP: typeof PacketOption.PACKET_TIMESTAMP
  /** Configure a transmit ring buffer. */
  export const PACKET_TX_RING: typeof PacketOption.PACKET_TX_RING
  /** Set the packet protocol version. */
  export const PACKET_VERSION: typeof PacketOption.PACKET_VERSION
  /** Bypass queuing discipline for outgoing packets. */
  export const PACKET_QDISC_BYPASS: typeof PacketOption.PACKET_QDISC_BYPASS

  /** Enable promiscuous mode. */
  export const PACKET_MR_PROMISC: typeof PacketOption.PACKET_MR_PROMISC
  /** Receive multicast packets. */
  export const PACKET_MR_MULTICAST: typeof PacketOption.PACKET_MR_MULTICAST
  /** Receive all multicast packets. */
  export const PACKET_MR_ALLMULTI: typeof PacketOption.PACKET_MR_ALLMULTI

  /** Receive packets destined for this host. */
  export const PACKET_HOST: typeof PacketOption.PACKET_HOST
  /** Receive broadcast packets. */
  export const PACKET_BROADCAST: typeof PacketOption.PACKET_BROADCAST
  /** Receive multicast packets. */
  export const PACKET_MULTICAST: typeof PacketOption.PACKET_MULTICAST
  /** Receive packets destined for other hosts. */
  export const PACKET_OTHERHOST: typeof PacketOption.PACKET_OTHERHOST
  /** Transmit packets. */
  export const PACKET_OUTGOING: typeof PacketOption.PACKET_OUTGOING

  /**
   * UDP Protocol Constants
   *
   * The `UDP_*` constants are *option* argument values recognized by
   * {@link ISocket#getopt|getopt()}
   * and {@link ISocket#setopt|setopt()}, in conjunction with
   * the `IPPROTO_UDP` socket level.
   */
  enum UdpOption {
    UDP_CORK = 1,
  }

  /** Cork data until flush. */
  export const UDP_CORK: typeof UdpOption.UDP_CORK

  /**
   * Shutdown Constants
   *
   * The `SHUT_*` constants are passed as argument to the
   * {@link ISocket#shutdown|shutdown()} function to specify
   * which direction of a full duplex connection to shut down.
   */
  const ShutdownOption: {
    SHUT_RD: 0
    SHUT_WR: 1
    SHUT_RDWR: 2
  }

  /** Disallow further receptions. */
  export const SHUT_RD: typeof ShutdownOption.SHUT_RD
  /** Disallow further transmissions. */
  export const SHUT_WR: typeof ShutdownOption.SHUT_WR
  /** Disallow further receptions and transmissions. */
  export const SHUT_RDWR: typeof ShutdownOption.SHUT_RDWR

  /**
   * Address Info Flags
   *
   * The `AI_*` flags may be passed as bitwise OR-ed number in the *flags*
   * property of the *hints* dictionary argument of
   * {@link addrinfo|addrinfo()}.
   */
  enum EAddressInfoFlag {
    AI_ADDRCONFIG = 0x0020,
    AI_ALL = 0x0010,
    AI_CANONIDN = 0x0080,
    AI_CANONNAME = 0x0002,
    AI_IDN = 0x0040,
    AI_NUMERICHOST = 0x0004,
    AI_NUMERICSERV = 0x0400,
    AI_PASSIVE = 0x0001,
    AI_V4MAPPED = 0x0008,
  }

  /** Address configuration flag. */
  export const AI_ADDRCONFIG: typeof EAddressInfoFlag.AI_ADDRCONFIG
  /** Return IPv4 and IPv6 socket addresses. */
  export const AI_ALL: typeof EAddressInfoFlag.AI_ALL
  /** Canonicalize using the IDNA standard. */
  export const AI_CANONIDN: typeof EAddressInfoFlag.AI_CANONIDN
  /** Fill in the canonical name field. */
  export const AI_CANONNAME: typeof EAddressInfoFlag.AI_CANONNAME
  /** Enable IDN encoding. */
  export const AI_IDN: typeof EAddressInfoFlag.AI_IDN
  /** Prevent hostname resolution. */
  export const AI_NUMERICHOST: typeof EAddressInfoFlag.AI_NUMERICHOST
  /** Prevent service name resolution. */
  export const AI_NUMERICSERV: typeof EAddressInfoFlag.AI_NUMERICSERV
  /** Use passive socket. */
  export const AI_PASSIVE: typeof EAddressInfoFlag.AI_PASSIVE
  /** Map IPv6 addresses to IPv4-mapped format. */
  export const AI_V4MAPPED: typeof EAddressInfoFlag.AI_V4MAPPED

  /**
   * Name Info Constants
   *
   * The `NI_*` flags may be passed as bitwise OR-ed number via the *flags*
   * argument of {@link nameinfo|nameinfo()}.
   */
  enum ENameInfoFlag {
    NI_DGRAM = 16,
    NI_IDN = 32,
    NI_NAMEREQD = 8,
    NI_NOFQDN = 4,
    NI_NUMERICHOST = 1,
    NI_NUMERICSERV = 2,
  }

  /** Datagram socket type. */
  export const NI_DGRAM: typeof ENameInfoFlag.NI_DGRAM
  /** Enable IDN encoding. */
  export const NI_IDN: typeof ENameInfoFlag.NI_IDN
  /** Hostname resolution required. */
  export const NI_NAMEREQD: typeof ENameInfoFlag.NI_NAMEREQD
  /** Do not force fully qualified domain name. */
  export const NI_NOFQDN: typeof ENameInfoFlag.NI_NOFQDN
  /** Return numeric form of the hostname. */
  export const NI_NUMERICHOST: typeof ENameInfoFlag.NI_NUMERICHOST
  /** Return numeric form of the service name. */
  export const NI_NUMERICSERV: typeof ENameInfoFlag.NI_NUMERICSERV

  /**
   * Poll Event Constants
   *
   * The following constants represent event types for polling operations and
   * are set or returned as part of a
   * {@link TPollSpec|PollSpec} tuple by the
   * {@link poll|poll()} function. When passed via an argument
   * PollSpec to `poll()`, they specify the I/O events to watch for on the
   * corresponding handle. When appearing in a PollSpec returned by `poll()`,
   * they specify the I/O events that occurred on a watched handle.
   */
  enum EPollEventOption {
    POLLIN = 0x001,
    POLLPRI = 0x002,
    POLLOUT = 0x004,
    POLLERR = 0x008,
    POLLHUP = 0x010,
    POLLNVAL = 0x020,
    POLLRDHUP = 0x2000,
  }

  /** Data available to read. */
  export const POLLIN: typeof EPollEventOption.POLLIN
  /** Priority data available to read. */
  export const POLLPRI: typeof EPollEventOption.POLLPRI
  /** Writable data available. */
  export const POLLOUT: typeof EPollEventOption.POLLOUT
  /** Error condition. */
  export const POLLERR: typeof EPollEventOption.POLLERR
  /** Hang up. */
  export const POLLHUP: typeof EPollEventOption.POLLHUP
  /** Invalid request. */
  export const POLLNVAL: typeof EPollEventOption.POLLNVAL
  /** Peer closed or shutdown writing. */
  export const POLLRDHUP: typeof EPollEventOption.POLLRDHUP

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
  export interface IAddressInfo<
    Family extends ValueOf<typeof AddressFamily>,
    Type extends ValueOf<typeof SocketType>,
    Proto extends ValueOf<typeof IpProto>,
    Flag extends EAddressInfoFlag,
  > {
    addr?: TSocketAddress<Family, Proto>
    canonname?: Maybe<string>
    family: Family
    flags: Flag
    protocol: Proto
    socktype: Type
  }

  type TAddressInfoHints<
    Family extends ValueOf<typeof AddressFamily> = ValueOf<typeof AddressFamily>,
    Type extends ValueOf<typeof SocketType> = ValueOf<typeof SocketType>,
    Proto extends ValueOf<typeof IpProto> = ValueOf<typeof IpProto>,
    Flag extends EAddressInfoFlag = EAddressInfoFlag,
  > = {
    family?: Family
    socktype?: Type
    protocol?: Proto
    flags?: Flag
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
  // prettier-ignore
  export type TSocketAddress<
    F extends ValueOf<typeof AddressFamily> = typeof AddressFamily.AF_UNSPEC,
    Proto extends ValueOf<typeof IpProto> = ValueOf<typeof IpProto>,
  > =
    F extends typeof AddressFamily.AF_UNSPEC
      ? TSocketAddressType<Proto>
      : TSocketAddressType<Proto> extends infer SAddr
        ? SAddr extends { family: F }
          ? SAddr
          : never
        : never

  type TSocketAddressType<Proto extends ValueOf<typeof IpProto> = ValueOf<typeof IpProto>> =
    | {
        family: typeof AddressFamily.AF_INET
        address: string
        port: number
      }
    | {
        family: typeof AddressFamily.AF_INET6
        address: string
        port: number
        flowinfo: number
        interface?: string | number
      }
    | {
        family: typeof AddressFamily.AF_UNIX
        path: Path
      }
    | {
        family: typeof AddressFamily.AF_PACKET
        address: string
        protocol: Proto
        interface?: string | number
        hardware_type: number
        packet_type: number
      }

  export type TSocketAddressRaw =
    | string
    | IpArr
    | IpArrLike
    | Prettify<
        | ({
            family?: typeof AddressFamily.AF_UNSPEC
          } & ({ address: string } | { path: Path }))
        | {
            family: typeof AddressFamily.AF_INET
            address: string
            port?: number
          }
        | {
            family: typeof AddressFamily.AF_INET6
            address: string
            port?: number
            flowinfo?: number
            interface?: string | number
          }
        | {
            family: typeof AddressFamily.AF_UNIX
            path: Path
          }
        | {
            family: typeof AddressFamily.AF_PACKET
            address: string
            protocol?: number
            interface?: string | number
            hardware_type?: number
            packet_type?: number
          }
      >

  type Path = `${string}/${string}`
  type IsStringNotPath<T extends string> = T extends Path ? never : T

  /**
   * Represents a single control (ancillary data) message returned
   * in the *ancillary* array by {@link ISocket#recvmsg|`recvmsg()`}.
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
  // todo `cmsgtype_t cmsgtypes[]`, `encode_cmsg`, `decode_cmsg`
  export interface IControlMessage {
    level: ValueOf<typeof SocketLevel>
    type: ValueOf<typeof SocketLevelMessageType>
    data: unknown
  }

  /**
   * Represents a message object returned by
   * {@link ISocket#recvmsg|`recvmsg()`}.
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
  export interface IReceivedMessage {
    flags: EMessageFlag
    length: number
    address: TSocketAddress
    data: string | string[]
    ancillary?: IControlMessage[]
  }

  /**
   * Represents a credentials information object returned by
   * {@link ISocket#peercred|`peercred()`}.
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
  export interface IPeerCredentials {
    uid: number
    gid: number
    pid: number
  }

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
  interface ISocket {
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
     * @returns {?true}
     */
    setopt<L extends SocketLevel, O extends SocketLevelOption<L>>(
      level: L,
      option: O,
      value: Sv2Type<SocketLevelOptionValueTypes[L][O], true>,
    ): MaybeOnError<true>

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
    getopt<L extends SocketLevel, O extends SocketLevelOption<L>>(
      level: L,
      option: O,
    ): MaybeOnError<Sv2Type<SocketLevelOptionValueTypes[L][O], false>>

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
     * @param {string|number[]|TSocketAddressRaw} address
     * The address of the remote endpoint to connect to.
     *
     * @param {number} port
     * The port number of the remote endpoint to connect to.
     *
     * @returns {?true}
     */
    connect(address: FixOptionals<TSocketAddressRaw>, port?: Maybe<number>): MaybeOnError<true>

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
     * @param {TSocketAddressRaw|number[]|string} [address]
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
    send(data: Maybe<string>, flags?: Maybe<EMessageFlagSend>, address?: Maybe<FixOptionals<TSocketAddressRaw>>): MaybeOnError<number>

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
     * definition of {@link TSocketAddressRaw|SocketAddress} for
     * details on the format.
     *
     * @returns {?string}
     */
    recv(length?: Maybe<number>, flags?: Maybe<EMessageFlagRecv>, address?: Maybe<FixOptionals<TSocketAddressRaw>>): MaybeOnError<string>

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
     * @param {IControlMessage[]|string} [ancillaryData]
     * Optional ancillary data to be sent. If an array is provided, each element is
     * converted to a control message. If a string is provided, it is sent as-is
     * without further interpretation. Refer to
     * {@link ISocket#recvmsg|`recvmsg()`} and
     * {@link IControlMessage|ControlMessage} for details.
     *
     * @param {TSocketAddressRaw} [address]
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
    sendmsg(
      data?: Maybe<MaybeArray<any>>,
      ancillaryData?: Maybe<FixOptionals<IControlMessage>[] | string>,
      address?: Maybe<FixOptionals<TSocketAddressRaw>>,
      flags?: Maybe<EMessageFlagSend>,
    ): MaybeOnError<number>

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
     * @returns {?IReceivedMessage}
     * An object containing the received message data, ancillary data,
     * and the sender's address.
     *
     * @example
     * // Receive file descriptors over domain socket
     * const sk = socket.listen({ family: socket.AF_UNIX, path: "/tmp/socket" });
     * sk.setopt(socket.SOL_SOCKET, socket.SO_PASSCRED, true);
     *
     * const msg = sk.recvmsg(1024, 1024);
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
    recvmsg(
      sizes?: Maybe<number | number[]>,
      ancillarySize?: Maybe<number>,
      flags?: Maybe<EMessageFlagRecv>,
    ): MaybeOnError<IReceivedMessage>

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
     * @param {TSocketAddressRaw} address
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
    bind(address?: Maybe<FixOptionals<TSocketAddressRaw>>): MaybeOnError<boolean>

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
     * @returns {?true}
     *
     * @see {@link ISocket#accept|accept()}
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
    listen(backlog?: Maybe<number>): MaybeOnError<true>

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
     * @param {TSocketAddressRaw} [address]
     * An optional dictionary to receive the address details of the peer socket.
     * See {@link TSocketAddressRaw|SocketAddress} for details.
     *
     * @param {number} [flags]
     * Optional flags to modify the behavior of the peer socket.
     *
     * @returns {?ISocket}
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
    accept(address?: Maybe<FixOptionals<TSocketAddressRaw>>, flags?: Maybe<ESocketTypeOr>): MaybeOnError<ISocket>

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
     * @returns {?true}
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
    shutdown(how?: Maybe<ValueOf<typeof ShutdownOption>>): MaybeOnError<true>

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
     * @returns {?IPeerCredentials}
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
    peercred(): MaybeOnError<IPeerCredentials>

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
     * @returns {?TSocketAddress}
     *
     * @see {@link ISocket#sockname|sockname()}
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
    peername(): MaybeOnError<TSocketAddress>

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
     * @returns {?TSocketAddress}
     *
     * @see {@link ISocket#peername|peername()}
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
    sockname(): MaybeOnError<TSocketAddress>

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
    close(): MaybeOnError<boolean>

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
    error(): Maybe<string>
    error(numeric?: Maybe<undefined>): Maybe<string>
    error(numeric: false): Maybe<string>
    error(numeric: true): Maybe<number>
    error(numeric?: Maybe<boolean | undefined>): Maybe<string | number>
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
  export function error(): Maybe<string>
  export function error(numeric?: Maybe<undefined>): Maybe<string>
  export function error(numeric: false): Maybe<string>
  export function error(numeric: true): Maybe<number>
  export function error(numeric?: Maybe<boolean | undefined>): Maybe<string | number>

  type MaybeOnError<T> = IsNever<keyof ISocketReturnTypesForFlatry> extends true ? Maybe<T> : T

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
  export function strerror(code: number): string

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
   * @param {TSocketAddressRaw} address
   * The address value to parse.
   *
   * @returns {?TSocketAddress}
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
  export function sockaddr(address: FixOptionals<TSocketAddressRaw>): Maybe<TSocketAddress>

  /**
   * todo: missing in 24.10
   *
   * Creates a connected socket instance with a pair file descriptor.
   *
   * This function creates new network sockets with the specified type,
   * determined by one of the `SOCK_*` constants, and returns resulting socket
   * instances for use in subsequent socket operations.
   *
   * The type argument specifies the socket type, such as SOCK_STREAM or
   * SOCK_DGRAM, and defaults to SOCK_STREAM if not provided. It may also
   * be bitwise OR-ed with SOCK_NONBLOCK to enable non-blocking mode or
   * SOCK_CLOEXEC to enable close-on-exec semantics.
   *
   * Returns an array of socket descriptors.
   *
   * Returns `null` if an error occurred during socket creation.
   *
   * @function module:socket#pair
   *
   * @param {number} [type=SOCK_STREAM]
   * The socket type, e.g., SOCK_STREAM or SOCK_DGRAM. It may also be
   * bitwise OR-ed with SOCK_NONBLOCK or SOCK_CLOEXEC.
   *
   * @returns {Array.<?module:socket.socket>}
   * Socket instances representing the newly created sockets.
   *
   * @example
   * // Create a TCP socket pair
   * const tcp_sockets = pair(SOCK_STREAM);
   *
   * // Create a nonblocking IPv6 UDP socket pair
   * const udp_sockets = pair(SOCK_DGRAM | SOCK_NONBLOCK);
   */
  export function pair(type?: Maybe<ValueOf<typeof SocketType> | ESocketTypeOr>): MaybeOnError<[ISocket, ISocket]>

  /**
   * todo: missing in 24.10
   *
   * Creates a network socket instance from an existing file descriptor.
   *
   * Returns a socket descriptor representing the newly created socket.
   *
   * Returns `null` if an error occurred during socket creation.
   *
   * @function module:socket#open
   *
   * @param {number} fd
   * The file descriptor number
   *
   * @returns {?module:socket.socket}
   * A socket instance representing the socket.
   */
  export function open(fd: number): ISocket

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
   * @param {TSocketAddressRaw} address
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
  export function nameinfo(
    address: FixOptionals<TSocketAddressRaw>,
    flags?: Maybe<ENameInfoFlag>,
  ): MaybeOnError<{ hostname: string; service: string }>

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
   * @param {TAddressInfoHints} [hints]
   * Optional hints object that provides additional control over the resolution
   * process. It can contain the following properties:
   * - `family`: The preferred address family (`AF_INET` or `AF_INET6`).
   * - `socktype`: The socket type (`SOCK_STREAM`, `SOCK_DGRAM`, etc.).
   * - `protocol`: The protocol of returned addresses.
   * - `flags`: Bitwise OR-ed `AI_*` flags to control the resolution behavior.
   *
   * @returns {?IAddressInfo[]}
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
  export function addrinfo<
    H extends string,
    Family extends ValueOf<Pick<typeof AddressFamily, 'AF_INET' | 'AF_INET6'>>,
    Type extends ValueOf<typeof SocketType>,
    Proto extends ValueOf<typeof IpProto>,
    Flag extends EAddressInfoFlag,
  >(
    hostname: IsStringNotPath<H>,
    service?: Maybe<string>,
    hints?: Maybe<FixOptionals<TAddressInfoHints<Family, Type, Proto, Flag>>>,
  ): MaybeOnError<Maybe<IAddressInfo<Family, Type, Proto, Flag>[]>>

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
   * @param {...(ISocket|TPollSpec)} sockets
   * An arbitrary amount of socket arguments. Each argument may be either a plain
   * {@link ISocket|socket instance} (or any other kind of handle
   * implementing a `fileno()` method) or a `[socket, flags]` tuple specifying the
   * socket and requested poll flags. If a plain socket (or other kind of handle)
   * instead of a tuple is provided, the requested poll flags default to
   * `POLLIN|POLLERR|POLLHUP` for this socket.
   *
   * @returns {TPollSpec[]}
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
  export function poll(timeout: number, ...sockets: Array<ISocket | TPollSpec>): MaybeOnError<TPollSpec[]>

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
  export type TPollSpec = [socket: ISocket, flags: EPollEventOption]

  /**
   * Creates a network socket and connects it to the specified host and service.
   *
   * This high level function combines the functionality of
   * {@link create|create()},
   * {@link addrinfo|addrinfo()} and
   * {@link ISocket#connect|connect()} to simplify connection
   * establishment with the socket module.
   *
   * @function connect
   *
   * @param {TSocketAddressRaw} host
   * The host to connect to, can be an IP address, hostname,
   * {@link TSocketAddressRaw|SocketAddress}, or an array value
   * returned by {@link iptoarr|iptoarr()}.
   *
   * @param {string|number} [service]
   * The service to connect to, can be a symbolic service name (such as "http") or
   * a port number. Optional if host is specified as {@link TSocketAddressType|SocketAddress}.
   *
   * @param {TAddressInfoHints} [hints]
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
   * @returns {ISocket}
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
  // for unix sockets
  export function connect(
    host: Path,
    service?: Maybe<number>,
    hints?: Maybe<FixOptionals<TAddressInfoHints<typeof AddressFamily.AF_UNIX>>>,
    timeout?: Maybe<number>,
  ): MaybeOnError<ISocket>

  // for string hosts (resolve needed)
  export function connect<
    Family extends ValueOf<Pick<typeof AddressFamily, 'AF_INET' | 'AF_INET6'>>,
    Type extends ValueOf<typeof SocketType>,
    Proto extends ValueOf<typeof IpProto>,
    Flag extends EAddressInfoFlag,
  >(
    host: string,
    service?: Maybe<string | number>,
    hints?: Maybe<FixOptionals<TAddressInfoHints<Family, Type, Proto, Flag>>>,
    timeout?: Maybe<number>,
  ): MaybeOnError<ISocket>

  // common
  export function connect<
    Family extends ValueOf<typeof AddressFamily>,
    Type extends ValueOf<typeof SocketType>,
    Proto extends ValueOf<typeof IpProto>,
    Flag extends EAddressInfoFlag,
  >(
    host: TSocketAddressRaw,
    service?: Maybe<string | number>,
    hints?: Maybe<FixOptionals<TAddressInfoHints<Family, Type, Proto, Flag>>>,
    timeout?: Maybe<number>,
  ): MaybeOnError<ISocket>

  /**
   * Binds a listening network socket to the specified host and service.
   *
   * This high-level function combines the functionality of
   * {@link create|create()},
   * {@link addrinfo|addrinfo()},
   * {@link ISocket#bind|bind()}, and
   * {@link ISocket#listen|listen()} to simplify setting up a
   * listening socket with the socket module.
   *
   * @function listen
   *
   * @param {TSocketAddressRaw} host
   * The host to bind to, can be an IP address, hostname,
   * {@link TSocketAddressRaw|SocketAddress}, or an array value
   * returned by {@link iptoarr|iptoarr()}.
   *
   * @param {string|number} [service]
   * The service to listen on, can be a symbolic service name (such as "http") or
   * a port number. Optional if host is specified as
   * {@link TSocketAddressRaw|SocketAddress}.
   *
   * @param {TAddressInfoHints} [hints]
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
   * @returns {ISocket}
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
  // for unix sockets
  export function listen(
    host: Path,
    service?: Maybe<number>,
    hints?: Maybe<FixOptionals<TAddressInfoHints<typeof AddressFamily.AF_UNIX>>>,
    backlog?: Maybe<number>,
    reuseaddr?: Maybe<boolean>,
  ): MaybeOnError<ISocket>

  // for string hosts (resolve needed)
  export function listen<
    Family extends ValueOf<Pick<typeof AddressFamily, 'AF_INET' | 'AF_INET6'>>,
    Type extends ValueOf<typeof SocketType>,
    Proto extends ValueOf<typeof IpProto>,
    Flag extends EAddressInfoFlag,
  >(
    host: string,
    service?: Maybe<string | number>,
    hints?: Maybe<FixOptionals<TAddressInfoHints<Family, Type, Proto, Flag>>>,
    backlog?: Maybe<number>,
    reuseaddr?: Maybe<boolean>,
  ): MaybeOnError<ISocket>

  // common
  export function listen<
    Family extends ValueOf<typeof AddressFamily>,
    Type extends ValueOf<typeof SocketType>,
    Proto extends ValueOf<typeof IpProto>,
    Flag extends EAddressInfoFlag,
  >(
    host: TSocketAddressRaw,
    service?: Maybe<string | number>,
    hints?: Maybe<FixOptionals<TAddressInfoHints<Family, Type, Proto, Flag>>>,
    backlog?: Maybe<number>,
    reuseaddr?: Maybe<boolean>,
  ): MaybeOnError<ISocket>

  /**
   * Creates a network socket instance.
   *
   * This function creates a new network socket with the specified domain and
   * type, determined by one of the modules `AF_*` and `SOCK_*` constants
   * respectively, and returns the resulting socket instance for use in subsequent
   * socket operations.
   *
   * The domain argument specifies the protocol family, such as `AF_INET` or
   * `AF_INET6`, and defaults to `AF_INET` if not provided.
   *
   * The type argument specifies the socket type, such as `SOCK_STREAM` or
   * `SOCK_DGRAM`, and defaults to `SOCK_STREAM` if not provided. It may also
   * be bitwise OR-ed with `SOCK_NONBLOCK` to enable non-blocking mode or
   * `SOCK_CLOEXEC` to enable close-on-exec semantics.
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
   * The communication domain for the socket, e.g., `AF_INET` or `AF_INET6`.
   *
   * @param {number} [type=SOCK_STREAM]
   * The socket type, e.g., `SOCK_STREAM` or `SOCK_DGRAM`. It may also be
   * bitwise OR-ed with `SOCK_NONBLOCK` or `SOCK_CLOEXEC`.
   *
   * @param {number} [protocol=0]
   * The protocol to be used with the socket.
   *
   * @returns {?ISocket}
   * A socket instance representing the newly created socket.
   *
   * @example
   * // Create a TCP socket
   * const tcp_socket = create(AF_INET, SOCK_STREAM);
   *
   * // Create a nonblocking IPv6 UDP socket
   * const udp_socket = create(AF_INET6, SOCK_DGRAM | SOCK_NONBLOCK);
   */
  export function create(
    domain?: Maybe<ValueOf<typeof AddressFamily>>,
    type?: Maybe<ValueOf<typeof SocketType> | ESocketTypeOr>,
    protocol?: Maybe<ValueOf<typeof IpProto>>,
  ): MaybeOnError<ISocket>

  /**
   * Types mapping
   */
  type SocketLevelOptionValueTypes = Satisfies<
    {
      [SocketLevel.SOL_SOCKET]: Satisfies<
        {
          [SocketOption.SO_ACCEPTCONN]: SV_BOOL
          [SocketOption.SO_BROADCAST]: SV_BOOL
          [SocketOption.SO_DEBUG]: SV_BOOL
          [SocketOption.SO_ERROR]: SV_INT_RO
          [SocketOption.SO_DONTROUTE]: SV_BOOL
          [SocketOption.SO_KEEPALIVE]: SV_BOOL
          // &st_linger
          [SocketOption.SO_LINGER]: {
            onoff: DT_SIGNED
            linger: DT_SIGNED
          }
          [SocketOption.SO_OOBINLINE]: SV_BOOL
          [SocketOption.SO_RCVBUF]: SV_INT
          [SocketOption.SO_RCVLOWAT]: SV_INT
          [SocketOption.SO_RCVTIMEO]: ST_TIMEVAL
          [SocketOption.SO_REUSEADDR]: SV_BOOL
          [SocketOption.SO_REUSEPORT]: SV_BOOL
          [SocketOption.SO_SNDBUF]: SV_INT
          [SocketOption.SO_SNDLOWAT]: SV_INT
          [SocketOption.SO_SNDTIMEO]: ST_TIMEVAL
          [SocketOption.SO_TIMESTAMP]: SV_BOOL
          [SocketOption.SO_TYPE]: SV_INT
          // &st_sock_fprog
          [SocketOption.SO_ATTACH_FILTER]: {
            sock_fprog: DT_UNSIGNED
            filter: [string | MaybeArray<TOpCode>, null]
          }
          [SocketOption.SO_ATTACH_BPF]: SV_INT
          [SocketOption.SO_ATTACH_REUSEPORT_CBPF]: SV_STRING
          [SocketOption.SO_ATTACH_REUSEPORT_EBPF]: SV_INT
          [SocketOption.SO_BINDTODEVICE]: SV_STRING
          [SocketOption.SO_DETACH_FILTER]: SV_VOID
          [SocketOption.SO_DETACH_BPF]: SV_VOID
          [SocketOption.SO_DOMAIN]: SV_INT_RO
          [SocketOption.SO_INCOMING_CPU]: SV_INT
          [SocketOption.SO_INCOMING_NAPI_ID]: SV_INT_RO
          [SocketOption.SO_LOCK_FILTER]: SV_INT
          [SocketOption.SO_MARK]: SV_INT
          [SocketOption.SO_PASSCRED]: SV_BOOL
          [SocketOption.SO_PASSSEC]: SV_BOOL
          [SocketOption.SO_PEEK_OFF]: SV_INT
          // &st_ucred
          [SocketOption.SO_PEERCRED]: {
            pid: DT_SIGNED
            uid: DT_SIGNED
            gid: DT_SIGNED
          }
          [SocketOption.SO_PEERSEC]: SV_STRING
          [SocketOption.SO_PRIORITY]: SV_INT
          [SocketOption.SO_PROTOCOL]: SV_INT
          [SocketOption.SO_RCVBUFFORCE]: SV_INT
          [SocketOption.SO_RXQ_OVFL]: SV_BOOL
          [SocketOption.SO_SNDBUFFORCE]: SV_INT
          [SocketOption.SO_TIMESTAMPNS]: SV_BOOL
          [SocketOption.SO_BUSY_POLL]: SV_INT
        },
        Record<SocketOption, SV_TYPE>
      >
      [SocketLevel.IPPROTO_IP]: Satisfies<
        {
          [IpOption.IP_ADD_MEMBERSHIP]: ST_IP_MREQN
          [IpOption.IP_ADD_SOURCE_MEMBERSHIP]: ST_IP_MREQ_SOURCE
          [IpOption.IP_BLOCK_SOURCE]: ST_IP_MREQ_SOURCE
          [IpOption.IP_DROP_MEMBERSHIP]: ST_IP_MREQN
          [IpOption.IP_DROP_SOURCE_MEMBERSHIP]: ST_IP_MREQ_SOURCE
          [IpOption.IP_HDRINCL]: SV_BOOL
          [IpOption.IP_MULTICAST_IF]: ST_IP_MREQN
          [IpOption.IP_MULTICAST_LOOP]: SV_BOOL
          [IpOption.IP_MULTICAST_TTL]: SV_INT
          [IpOption.IP_OPTIONS]: SV_STRING
          [IpOption.IP_PKTINFO]: SV_BOOL
          [IpOption.IP_RECVOPTS]: SV_BOOL
          [IpOption.IP_RECVTOS]: SV_BOOL
          [IpOption.IP_RECVTTL]: SV_BOOL
          [IpOption.IP_RETOPTS]: SV_BOOL
          [IpOption.IP_TOS]: SV_INT
          [IpOption.IP_TTL]: SV_INT
          [IpOption.IP_UNBLOCK_SOURCE]: ST_IP_MREQ_SOURCE
          // &st_ip_msfilter
          [IpOption.IP_MSFILTER]: {
            multiaddr: DT_IPV4ADDR
            interface: DT_IPV4ADDR
            fmode: DT_SIGNED
            numsrc: DT_SIGNED
            slist: DT_SIGNED
          }
          [IpOption.IP_BIND_ADDRESS_NO_PORT]: SV_BOOL
          [IpOption.IP_FREEBIND]: SV_BOOL
          [IpOption.IP_MTU]: SV_INT
          [IpOption.IP_MTU_DISCOVER]: SV_INT
          [IpOption.IP_MULTICAST_ALL]: SV_BOOL
          [IpOption.IP_NODEFRAG]: SV_BOOL
          [IpOption.IP_PASSSEC]: SV_BOOL
          [IpOption.IP_RECVERR]: SV_BOOL
          [IpOption.IP_RECVORIGDSTADDR]: SV_BOOL
          [IpOption.IP_ROUTER_ALERT]: SV_BOOL
          [IpOption.IP_TRANSPARENT]: SV_BOOL
        },
        Record<IpOption, SV_TYPE>
      >
      [SocketLevel.IPPROTO_IPV6]: Satisfies<
        {
          [Ip6Option.IPV6_FLOWINFO_SEND]: SV_BOOL
          [Ip6Option.IPV6_FLOWINFO]: SV_BOOL
          // &st_in6_flowlabel_req
          [Ip6Option.IPV6_FLOWLABEL_MGR]: {
            dst: DT_IPV6ADDR
            label: DT_UNSIGNED
            action: DT_UNSIGNED
            share: DT_UNSIGNED
            flags: DT_UNSIGNED
            expires: DT_UNSIGNED
            linger: DT_UNSIGNED
          }
          [Ip6Option.IPV6_MULTICAST_HOPS]: SV_INT
          [Ip6Option.IPV6_MULTICAST_IF]: SV_IFNAME
          [Ip6Option.IPV6_MULTICAST_LOOP]: SV_BOOL
          [Ip6Option.IPV6_RECVTCLASS]: SV_BOOL
          [Ip6Option.IPV6_TCLASS]: SV_INT
          [Ip6Option.IPV6_UNICAST_HOPS]: SV_INT
          [Ip6Option.IPV6_V6ONLY]: SV_BOOL
          [Ip6Option.IPV6_ADD_MEMBERSHIP]: ST_IPV6_MREQ
          [Ip6Option.IPV6_ADDR_PREFERENCES]: SV_INT
          [Ip6Option.IPV6_ADDRFORM]: SV_INT
          [Ip6Option.IPV6_AUTHHDR]: SV_BOOL
          [Ip6Option.IPV6_AUTOFLOWLABEL]: SV_BOOL
          [Ip6Option.IPV6_DONTFRAG]: SV_BOOL
          [Ip6Option.IPV6_DROP_MEMBERSHIP]: ST_IPV6_MREQ
          [Ip6Option.IPV6_DSTOPTS]: SV_STRING
          [Ip6Option.IPV6_FREEBIND]: SV_BOOL
          [Ip6Option.IPV6_HOPLIMIT]: SV_BOOL
          [Ip6Option.IPV6_HOPOPTS]: SV_STRING
          [Ip6Option.IPV6_JOIN_ANYCAST]: ST_IPV6_MREQ
          [Ip6Option.IPV6_LEAVE_ANYCAST]: ST_IPV6_MREQ
          [Ip6Option.IPV6_MINHOPCOUNT]: SV_INT
          [Ip6Option.IPV6_MTU_DISCOVER]: SV_INT
          [Ip6Option.IPV6_MTU]: SV_INT
          [Ip6Option.IPV6_MULTICAST_ALL]: SV_BOOL
          // &st_in6_pktinfo
          [Ip6Option.IPV6_PKTINFO]: {
            addr: DT_IPV6ADDR
            interface: StIpvInterface
          }
          [Ip6Option.IPV6_RECVDSTOPTS]: SV_BOOL
          [Ip6Option.IPV6_RECVERR]: SV_BOOL
          [Ip6Option.IPV6_RECVFRAGSIZE]: SV_BOOL
          [Ip6Option.IPV6_RECVHOPLIMIT]: SV_BOOL
          [Ip6Option.IPV6_RECVHOPOPTS]: SV_BOOL
          [Ip6Option.IPV6_RECVORIGDSTADDR]: SV_BOOL
          [Ip6Option.IPV6_RECVPATHMTU]: SV_BOOL
          [Ip6Option.IPV6_RECVPKTINFO]: SV_BOOL
          [Ip6Option.IPV6_RECVRTHDR]: SV_BOOL
          [Ip6Option.IPV6_ROUTER_ALERT_ISOLATE]: SV_BOOL
          [Ip6Option.IPV6_ROUTER_ALERT]: SV_BOOL
          [Ip6Option.IPV6_RTHDR]: SV_STRING
          [Ip6Option.IPV6_RTHDRDSTOPTS]: SV_STRING
          [Ip6Option.IPV6_TRANSPARENT]: SV_BOOL
          [Ip6Option.IPV6_UNICAST_IF]: SV_IFNAME
        },
        Record<Ip6Option, SV_TYPE>
      >
      [SocketLevel.IPPROTO_TCP]: Satisfies<
        {
          [TcpOption.TCP_KEEPCNT]: SV_INT
          [TcpOption.TCP_KEEPINTVL]: SV_INT
          [TcpOption.TCP_MAXSEG]: SV_INT
          [TcpOption.TCP_NODELAY]: SV_BOOL
          [TcpOption.TCP_FASTOPEN]: SV_INT
          [TcpOption.TCP_CONGESTION]: SV_STRING
          [TcpOption.TCP_CORK]: SV_BOOL
          [TcpOption.TCP_DEFER_ACCEPT]: SV_INT
          [TcpOption.TCP_INFO]: ST_TCP_INFO
          [TcpOption.TCP_KEEPIDLE]: SV_INT
          [TcpOption.TCP_LINGER2]: SV_INT
          [TcpOption.TCP_QUICKACK]: SV_BOOL
          [TcpOption.TCP_SYNCNT]: SV_INT
          [TcpOption.TCP_USER_TIMEOUT]: SV_INT
          [TcpOption.TCP_WINDOW_CLAMP]: SV_INT
          [TcpOption.TCP_FASTOPEN_CONNECT]: SV_INT
        },
        Record<TcpOption, SV_TYPE>
      >
      [SocketLevel.IPPROTO_UDP]: Satisfies<
        {
          [UdpOption.UDP_CORK]: SV_BOOL
        },
        Record<UdpOption, SV_TYPE>
      >
      [SocketLevel.SOL_PACKET]: Satisfies<
        {
          [PacketOption.PACKET_ADD_MEMBERSHIP]: ST_PACKET_MREQ
          [PacketOption.PACKET_DROP_MEMBERSHIP]: ST_PACKET_MREQ
          [PacketOption.PACKET_AUXDATA]: SV_BOOL
          // &st_fanout_args
          [PacketOption.PACKET_FANOUT]: {
            id: DT_UNSIGNED
            type_flags: DT_UNSIGNED
            max_num_members: DT_UNSIGNED
          }
          [PacketOption.PACKET_LOSS]: SV_BOOL
          [PacketOption.PACKET_RESERVE]: SV_INT
          [PacketOption.PACKET_RX_RING]: ST_TPACKET_REQ
          // &st_tpacket_stats
          [PacketOption.PACKET_STATISTICS]: {
            packets: DT_UNSIGNED
            drops: DT_UNSIGNED
          }
          [PacketOption.PACKET_TIMESTAMP]: SV_INT
          [PacketOption.PACKET_TX_RING]: ST_TPACKET_REQ
          [PacketOption.PACKET_VERSION]: SV_INT
          [PacketOption.PACKET_QDISC_BYPASS]: SV_BOOL
        },
        Record<
          Exclude<
            PacketOption,
            PacketOption.PACKET_MR_PROMISC | PacketOption.PACKET_HOST | PacketOption.PACKET_OTHERHOST | PacketOption.PACKET_OUTGOING
          >,
          SV_TYPE
        >
      >
    },
    Record<SocketLevel, Record<number, SV_TYPE>>
  >

  type SocketLevelOption<L extends SocketLevel> = Prettify<keyof SocketLevelOptionValueTypes[L]>

  // prettier-ignore
  type Sv2Type<T, Write extends boolean = true> =
    T extends SV_VOID
      ? null
      : T extends SV_INT
        ? number
        : T extends SV_BOOL
          ? boolean
          : T extends SV_STRING
            ? string
            : T extends SV_INT_RO
              ? Write extends true
                ? never
                : number
              : T extends SV_IFNAME
                ? Write extends true
                  ? string | number
                  : number
                : T extends TUnknownObject
                  ? { [K in keyof T]: Dt2Type<T[K], Write>}
                  : never

  type SV_VOID = 0
  type SV_INT = 1
  type SV_INT_RO = 2
  type SV_BOOL = 3
  type SV_STRING = 4
  type SV_IFNAME = 5

  type SV_NestedObject = Record<string, DT_TYPE>

  type SV_TYPE = SV_VOID | SV_INT | SV_INT_RO | SV_BOOL | SV_STRING | SV_IFNAME | SV_NestedObject

  // prettier-ignore
  type Dt2Type<T, Write extends boolean = true> =
    T extends DT_SIGNED | DT_UNSIGNED
      ? number
      : T extends DT_IPV4ADDR | DT_IPV6ADDR
        ? string
        : T extends [infer ReadType, infer WriteType]
          ? Write extends true
            ? WriteType
            : ReadType
          : never

  type DT_SIGNED = 0
  type DT_UNSIGNED = 1
  type DT_IPV4ADDR = 2
  type DT_IPV6ADDR = 3
  type DT_CALLBACK = [write: any, read: any] // 4

  type DT_TYPE = DT_SIGNED | DT_UNSIGNED | DT_IPV4ADDR | DT_IPV6ADDR | DT_CALLBACK

  type TOpCode = [number, number, number, number]

  // &st_timeval
  type ST_TIMEVAL = Satisfies<
    {
      sec: DT_SIGNED
      usec: DT_SIGNED
    },
    SV_NestedObject
  >
  // &st_ip_mreqn
  type ST_IP_MREQN = Satisfies<
    {
      multiaddr: DT_IPV4ADDR
      address: DT_IPV4ADDR
      ifindex: DT_SIGNED
    },
    SV_NestedObject
  >
  // &st_ip_mreq_source
  type ST_IP_MREQ_SOURCE = Satisfies<
    {
      multiaddr: DT_IPV4ADDR
      interface: DT_IPV4ADDR
      sourceaddr: DT_IPV4ADDR
    },
    SV_NestedObject
  >

  type StIpvInterface = [string | number, string | number]

  // &st_ipv6_mreq
  type ST_IPV6_MREQ = Satisfies<
    {
      multiaddr: DT_IPV6ADDR
      interface: StIpvInterface
    },
    SV_NestedObject
  >

  // &st_tcp_info
  type ST_TCP_INFO = Satisfies<
    {
      state: DT_UNSIGNED
      ca_state: DT_UNSIGNED
      retransmits: DT_UNSIGNED
      probes: DT_UNSIGNED
      backoff: DT_UNSIGNED
      options: DT_UNSIGNED
      snd_wscale: [number, number]
      rcv_wscale: [number, number]
      rto: DT_UNSIGNED
      ato: DT_UNSIGNED
      snd_mss: DT_UNSIGNED
      rcv_mss: DT_UNSIGNED
      unacked: DT_UNSIGNED
      sacked: DT_UNSIGNED
      lost: DT_UNSIGNED
      retrans: DT_UNSIGNED
      fackets: DT_UNSIGNED
      last_data_sent: DT_UNSIGNED
      last_ack_sent: DT_UNSIGNED
      last_data_recv: DT_UNSIGNED
      last_ack_recv: DT_UNSIGNED
      pmtu: DT_UNSIGNED
      rcv_ssthresh: DT_UNSIGNED
      rtt: DT_UNSIGNED
      rttvar: DT_UNSIGNED
      snd_ssthresh: DT_UNSIGNED
      snd_cwnd: DT_UNSIGNED
      advmss: DT_UNSIGNED
      reordering: DT_UNSIGNED
      rcv_rtt: DT_UNSIGNED
      rcv_space: DT_UNSIGNED
      total_retrans: DT_UNSIGNED
    },
    SV_NestedObject
  >

  // &st_packet_mreq
  type ST_PACKET_MREQ = Satisfies<
    {
      interface: StIpvInterface
      type: DT_UNSIGNED
      address: [string, string]
    },
    SV_NestedObject
  >

  // &st_tpacket_req
  type ST_TPACKET_REQ = Satisfies<
    {
      block_size: DT_UNSIGNED
      block_nr: DT_UNSIGNED
      frame_size: DT_UNSIGNED
      frame_nr: DT_UNSIGNED
    },
    SV_NestedObject
  >
}
