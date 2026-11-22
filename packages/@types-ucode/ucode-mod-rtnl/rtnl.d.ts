/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ucode/ucode" />

/**
 * # RTNL
 *
 * The rtnl plugin provides access to the Linux routing netlink API.
 *
 * {@link https://github.com/openwrt/openwrt/blob/9736d42141289455eb47b6088800fd384ab732be/package/utils/ucode/Makefile#L159-L161 package}
 *
 * {@link https://github.com/jow-/ucode/blob/61679aa81ba0fe8f035d8a6ff1cbc3e129e1cf61/lib/rtnl.c source}
 *
 * {@link https://github.com/freifunk-berlin/falter-packages/blob/1f502de3f1405746748508fbe7e3266c71955ff0/packages/tunspace/tunspace.uc example}
 */
declare module 'rtnl' {
  // todo
  import type { Maybe, MaybeArray, Satisfies } from '@ucode-ts/types'
  import type { ErrorReturnType } from '@types-owrt/owrt/types'

  export function error(): ErrorReturnType

  // type MaybeOnError<T> = GetUcodeFeature<'mayBeOnErrorRtnl'> extends true ? Maybe<T> : T
  type NullOnError<T> = Maybe<T>

  //   rtm_families[] = {
  // 	{ RTM_FAM(RTM_GETLINK), &link_msg },
  // 	{ RTM_FAM(RTM_GETROUTE), &route_msg },
  // 	{ RTM_FAM(RTM_GETNEIGH), &neigh_msg },
  // 	{ RTM_FAM(RTM_GETADDR), &addr_msg },
  // 	{ RTM_FAM(RTM_GETRULE), &rule_msg },
  // 	{ RTM_FAM(RTM_GETADDRLABEL), &addrlabel_msg },
  // 	{ RTM_FAM(RTM_GETNEIGHTBL), &neightbl_msg },
  // 	{ RTM_FAM(RTM_GETNETCONF), &netconf_msg },
  // };
  export function request(
    /** rtm_families */
    cmd: number,
    flags?: Maybe<number>,
    payload?: Maybe<unknown>,
  ): unknown

  type TRtnlCommand = number
  // enum {
  // 	RTM_BASE	= 16,
  // #define RTM_BASE	RTM_BASE

  // 	RTM_NEWLINK	= 16,
  // #define RTM_NEWLINK	RTM_NEWLINK
  // 	RTM_DELLINK,
  // #define RTM_DELLINK	RTM_DELLINK
  // 	RTM_GETLINK,
  // #define RTM_GETLINK	RTM_GETLINK
  // 	RTM_SETLINK,
  // #define RTM_SETLINK	RTM_SETLINK

  // 	RTM_NEWADDR	= 20,
  // #define RTM_NEWADDR	RTM_NEWADDR
  // 	RTM_DELADDR,
  // #define RTM_DELADDR	RTM_DELADDR
  // 	RTM_GETADDR,
  // #define RTM_GETADDR	RTM_GETADDR

  // 	RTM_NEWROUTE	= 24,
  // #define RTM_NEWROUTE	RTM_NEWROUTE
  // 	RTM_DELROUTE,
  // #define RTM_DELROUTE	RTM_DELROUTE
  // 	RTM_GETROUTE,
  // #define RTM_GETROUTE	RTM_GETROUTE

  // 	RTM_NEWNEIGH	= 28,
  // #define RTM_NEWNEIGH	RTM_NEWNEIGH
  // 	RTM_DELNEIGH,
  // #define RTM_DELNEIGH	RTM_DELNEIGH
  // 	RTM_GETNEIGH,
  // #define RTM_GETNEIGH	RTM_GETNEIGH

  // 	RTM_NEWRULE	= 32,
  // #define RTM_NEWRULE	RTM_NEWRULE
  // 	RTM_DELRULE,
  // #define RTM_DELRULE	RTM_DELRULE
  // 	RTM_GETRULE,
  // #define RTM_GETRULE	RTM_GETRULE

  // 	RTM_NEWQDISC	= 36,
  // #define RTM_NEWQDISC	RTM_NEWQDISC
  // 	RTM_DELQDISC,
  // #define RTM_DELQDISC	RTM_DELQDISC
  // 	RTM_GETQDISC,
  // #define RTM_GETQDISC	RTM_GETQDISC

  // 	RTM_NEWTCLASS	= 40,
  // #define RTM_NEWTCLASS	RTM_NEWTCLASS
  // 	RTM_DELTCLASS,
  // #define RTM_DELTCLASS	RTM_DELTCLASS
  // 	RTM_GETTCLASS,
  // #define RTM_GETTCLASS	RTM_GETTCLASS

  // 	RTM_NEWTFILTER	= 44,
  // #define RTM_NEWTFILTER	RTM_NEWTFILTER
  // 	RTM_DELTFILTER,
  // #define RTM_DELTFILTER	RTM_DELTFILTER
  // 	RTM_GETTFILTER,
  // #define RTM_GETTFILTER	RTM_GETTFILTER

  // 	RTM_NEWACTION	= 48,
  // #define RTM_NEWACTION   RTM_NEWACTION
  // 	RTM_DELACTION,
  // #define RTM_DELACTION   RTM_DELACTION
  // 	RTM_GETACTION,
  // #define RTM_GETACTION   RTM_GETACTION

  // 	RTM_NEWPREFIX	= 52,
  // #define RTM_NEWPREFIX	RTM_NEWPREFIX

  // 	RTM_GETMULTICAST = 58,
  // #define RTM_GETMULTICAST RTM_GETMULTICAST

  // 	RTM_GETANYCAST	= 62,
  // #define RTM_GETANYCAST	RTM_GETANYCAST

  // 	RTM_NEWNEIGHTBL	= 64,
  // #define RTM_NEWNEIGHTBL	RTM_NEWNEIGHTBL
  // 	RTM_GETNEIGHTBL	= 66,
  // #define RTM_GETNEIGHTBL	RTM_GETNEIGHTBL
  // 	RTM_SETNEIGHTBL,
  // #define RTM_SETNEIGHTBL	RTM_SETNEIGHTBL

  // 	RTM_NEWNDUSEROPT = 68,
  // #define RTM_NEWNDUSEROPT RTM_NEWNDUSEROPT

  // 	RTM_NEWADDRLABEL = 72,
  // #define RTM_NEWADDRLABEL RTM_NEWADDRLABEL
  // 	RTM_DELADDRLABEL,
  // #define RTM_DELADDRLABEL RTM_DELADDRLABEL
  // 	RTM_GETADDRLABEL,
  // #define RTM_GETADDRLABEL RTM_GETADDRLABEL

  // 	RTM_GETDCB = 78,
  // #define RTM_GETDCB RTM_GETDCB
  // 	RTM_SETDCB,
  // #define RTM_SETDCB RTM_SETDCB

  // 	RTM_NEWNETCONF = 80,
  // #define RTM_NEWNETCONF RTM_NEWNETCONF
  // 	RTM_DELNETCONF,
  // #define RTM_DELNETCONF RTM_DELNETCONF
  // 	RTM_GETNETCONF = 82,
  // #define RTM_GETNETCONF RTM_GETNETCONF

  // 	RTM_NEWMDB = 84,
  // #define RTM_NEWMDB RTM_NEWMDB
  // 	RTM_DELMDB = 85,
  // #define RTM_DELMDB RTM_DELMDB
  // 	RTM_GETMDB = 86,
  // #define RTM_GETMDB RTM_GETMDB

  // 	RTM_NEWNSID = 88,
  // #define RTM_NEWNSID RTM_NEWNSID
  // 	RTM_DELNSID = 89,
  // #define RTM_DELNSID RTM_DELNSID
  // 	RTM_GETNSID = 90,
  // #define RTM_GETNSID RTM_GETNSID

  // 	RTM_NEWSTATS = 92,
  // #define RTM_NEWSTATS RTM_NEWSTATS
  // 	RTM_GETSTATS = 94,
  // #define RTM_GETSTATS RTM_GETSTATS

  // 	RTM_NEWCACHEREPORT = 96,
  // #define RTM_NEWCACHEREPORT RTM_NEWCACHEREPORT

  // 	RTM_NEWCHAIN = 100,
  // #define RTM_NEWCHAIN RTM_NEWCHAIN
  // 	RTM_DELCHAIN,
  // #define RTM_DELCHAIN RTM_DELCHAIN
  // 	RTM_GETCHAIN,
  // #define RTM_GETCHAIN RTM_GETCHAIN

  // 	RTM_NEWNEXTHOP = 104,
  // #define RTM_NEWNEXTHOP	RTM_NEWNEXTHOP
  // 	RTM_DELNEXTHOP,
  // #define RTM_DELNEXTHOP	RTM_DELNEXTHOP
  // 	RTM_GETNEXTHOP,
  // #define RTM_GETNEXTHOP	RTM_GETNEXTHOP

  // 	RTM_NEWLINKPROP = 108,
  // #define RTM_NEWLINKPROP	RTM_NEWLINKPROP
  // 	RTM_DELLINKPROP,
  // #define RTM_DELLINKPROP	RTM_DELLINKPROP
  // 	RTM_GETLINKPROP,
  // #define RTM_GETLINKPROP	RTM_GETLINKPROP

  // 	RTM_NEWVLAN = 112,
  // #define RTM_NEWNVLAN	RTM_NEWVLAN
  // 	RTM_DELVLAN,
  // #define RTM_DELVLAN	RTM_DELVLAN
  // 	RTM_GETVLAN,
  // #define RTM_GETVLAN	RTM_GETVLAN

  // 	__RTM_MAX,
  // #define RTM_MAX		(((__RTM_MAX + 3) & ~3) - 1)
  // };

  type TRtnlGroup = number
  // enum rtnetlink_groups {
  // 	RTNLGRP_NONE,
  // #define RTNLGRP_NONE		RTNLGRP_NONE
  // 	RTNLGRP_LINK,
  // #define RTNLGRP_LINK		RTNLGRP_LINK
  // 	RTNLGRP_NOTIFY,
  // #define RTNLGRP_NOTIFY		RTNLGRP_NOTIFY
  // 	RTNLGRP_NEIGH,
  // #define RTNLGRP_NEIGH		RTNLGRP_NEIGH
  // 	RTNLGRP_TC,
  // #define RTNLGRP_TC		RTNLGRP_TC
  // 	RTNLGRP_IPV4_IFADDR,
  // #define RTNLGRP_IPV4_IFADDR	RTNLGRP_IPV4_IFADDR
  // 	RTNLGRP_IPV4_MROUTE,
  // #define	RTNLGRP_IPV4_MROUTE	RTNLGRP_IPV4_MROUTE
  // 	RTNLGRP_IPV4_ROUTE,
  // #define RTNLGRP_IPV4_ROUTE	RTNLGRP_IPV4_ROUTE
  // 	RTNLGRP_IPV4_RULE,
  // #define RTNLGRP_IPV4_RULE	RTNLGRP_IPV4_RULE
  // 	RTNLGRP_IPV6_IFADDR,
  // #define RTNLGRP_IPV6_IFADDR	RTNLGRP_IPV6_IFADDR
  // 	RTNLGRP_IPV6_MROUTE,
  // #define RTNLGRP_IPV6_MROUTE	RTNLGRP_IPV6_MROUTE
  // 	RTNLGRP_IPV6_ROUTE,
  // #define RTNLGRP_IPV6_ROUTE	RTNLGRP_IPV6_ROUTE
  // 	RTNLGRP_IPV6_IFINFO,
  // #define RTNLGRP_IPV6_IFINFO	RTNLGRP_IPV6_IFINFO
  // 	RTNLGRP_DECnet_IFADDR,
  // #define RTNLGRP_DECnet_IFADDR	RTNLGRP_DECnet_IFADDR
  // 	RTNLGRP_NOP2,
  // 	RTNLGRP_DECnet_ROUTE,
  // #define RTNLGRP_DECnet_ROUTE	RTNLGRP_DECnet_ROUTE
  // 	RTNLGRP_DECnet_RULE,
  // #define RTNLGRP_DECnet_RULE	RTNLGRP_DECnet_RULE
  // 	RTNLGRP_NOP4,
  // 	RTNLGRP_IPV6_PREFIX,
  // #define RTNLGRP_IPV6_PREFIX	RTNLGRP_IPV6_PREFIX
  // 	RTNLGRP_IPV6_RULE,
  // #define RTNLGRP_IPV6_RULE	RTNLGRP_IPV6_RULE
  // 	RTNLGRP_ND_USEROPT,
  // #define RTNLGRP_ND_USEROPT	RTNLGRP_ND_USEROPT
  // 	RTNLGRP_PHONET_IFADDR,
  // #define RTNLGRP_PHONET_IFADDR	RTNLGRP_PHONET_IFADDR
  // 	RTNLGRP_PHONET_ROUTE,
  // #define RTNLGRP_PHONET_ROUTE	RTNLGRP_PHONET_ROUTE
  // 	RTNLGRP_DCB,
  // #define RTNLGRP_DCB		RTNLGRP_DCB
  // 	RTNLGRP_IPV4_NETCONF,
  // #define RTNLGRP_IPV4_NETCONF	RTNLGRP_IPV4_NETCONF
  // 	RTNLGRP_IPV6_NETCONF,
  // #define RTNLGRP_IPV6_NETCONF	RTNLGRP_IPV6_NETCONF
  // 	RTNLGRP_MDB,
  // #define RTNLGRP_MDB		RTNLGRP_MDB
  // 	RTNLGRP_MPLS_ROUTE,
  // #define RTNLGRP_MPLS_ROUTE	RTNLGRP_MPLS_ROUTE
  // 	RTNLGRP_NSID,
  // #define RTNLGRP_NSID		RTNLGRP_NSID
  // 	RTNLGRP_MPLS_NETCONF,
  // #define RTNLGRP_MPLS_NETCONF	RTNLGRP_MPLS_NETCONF
  // 	RTNLGRP_IPV4_MROUTE_R,
  // #define RTNLGRP_IPV4_MROUTE_R	RTNLGRP_IPV4_MROUTE_R
  // 	RTNLGRP_IPV6_MROUTE_R,
  // #define RTNLGRP_IPV6_MROUTE_R	RTNLGRP_IPV6_MROUTE_R
  // 	RTNLGRP_NEXTHOP,
  // #define RTNLGRP_NEXTHOP		RTNLGRP_NEXTHOP
  // 	RTNLGRP_BRVLAN,
  // #define RTNLGRP_BRVLAN		RTNLGRP_BRVLAN
  // 	__RTNLGRP_MAX
  // };

  export type TNlAttrFlag = {
    DF_NO_SET: 1 // (1 << 0)
    DF_NO_GET: 2 // (1 << 1)
    DF_ALLOW_NONE: 4 // (1 << 2) !
    DF_BYTESWAP: 8 // (1 << 3)
    DF_MAX_1: 16 // (1 << 4)
    DF_MAX_255: 32 // (1 << 5)
    DF_MAX_65535: 64 // (1 << 6)
    DF_MAX_16777215: 128 // (1 << 7)
    DF_STORE_MASK: 256 // (1 << 8)
    DF_MULTIPLE: 512 // (1 << 9)
    DF_FLAT: 1024 // (1 << 10)
    DF_FAMILY_HINT: 2048 // (1 << 11)
  }

  export type TNlAttrDataType = {
    DT_FLAG: 1
    DT_BOOL: 2
    DT_U8: 3
    DT_U16: 4
    DT_U32: 5
    DT_S32: 6
    DT_U64: 7
    DT_STRING: 8
    DT_NETDEV: 9
    DT_LLADDR: 10
    DT_INADDR: 11
    DT_IN6ADDR: 12
    DT_U64ADDR: 13
    DT_MPLSADDR: 14
    DT_ANYADDR: 15
    DT_BRIDGEID: 16
    DT_LINKINFO: 17
    DT_MULTIPATH: 18
    DT_NUMRANGE: 19
    DT_AFSPEC: 20
    DT_FLAGS: 21
    DT_ENCAP: 22
    DT_SRH: 23
    DT_IPOPTS: 24
    DT_U32_OR_MEMBER: 25
    DT_NESTED: 26
  }

  // type TNlNested

  type TMsgValueByType = Satisfies<
    {
      DT_U8: number
      DT_U16: number
      DT_U32: number
      DT_S32: number
      DT_U64: number
      DT_BOOL: boolean
      DT_FLAG: boolean
      DT_STRING: Maybe<string>
      DT_NETDEV: Maybe<string | number>
      DT_LLADDR: Maybe<string>
      DT_U64ADDR: Maybe<string>
      DT_INADDR: Maybe<string>
      DT_IN6ADDR: Maybe<string>
      DT_MPLSADDR: Maybe<string>
      DT_ANYADDR: Maybe<string>

      DT_MULTIPATH: Array<{
        via?: string
        dev?: string
        weight: number
        onlink: boolean
        realm?: number
        encap?: Maybe<{}>
        as?: string
      }>
      DT_NUMRANGE: unknown

      DT_FLAGS: Maybe<number | [number, number]>
      DT_LINKINFO: unknown
      DT_BRIDGEID: unknown
      DT_SRH: unknown
      DT_ENCAP: unknown
      DT_IPOPTS: unknown
      DT_AFSPEC: unknown
      DT_U32_OR_MEMBER: unknown
      DT_NESTED: unknown
    },
    Record<keyof TNlAttrDataType, unknown>
  >

  export function listener<Listener extends IRtnlListener>(
    cb: (
      this: Listener,
      event: {
        cmd: TRtnlCommand
        msg: unknown
        head?: string
      },
    ) => unknown,
    cmds: MaybeArray<TRtnlCommand>,
    groups?: Maybe<TRtnlGroup[]>,
  ): Maybe<Listener>

  interface IRtnlListener {
    set_commands(cmds?: Maybe<MaybeArray<TRtnlCommand>>): null

    close(): null
  }
}
