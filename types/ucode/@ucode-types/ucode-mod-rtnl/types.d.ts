declare module 'rtnl/types' {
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
}
