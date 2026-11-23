**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/ucode/address.ucode/README.ru.md)

# `address.ucode`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Address and URL utilities for the **[ucode](https://ucode.mein.io/) runtime**. The package parses and
validates IP addresses, prefixes, CIDRs, port ranges, hostnames, and socket
addresses; it also provides address comparison and URL/URLSearchParams helpers.

## Important: source is not ucode

The source in this package is still JavaScript/TypeScript targeting ucode; it is
not ready-to-run ucode. Transform it with
[`js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/js2uc)
or [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/rolldown-plugin-js2uc).
Prefer the plugin: it is already integrated and configured in
[`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/@ucode-ts/rolldown).

```sh
npm i address.ucode
```

```ts
import { newURL, parseCidr, parseIp } from 'address.ucode'

const address = parseIp('192.0.2.10')
const url = newURL('https://example.com/path')
```

Use the exported branded types and predicates when validating raw input. This
package targets ucode and is not a replacement for Node.js networking APIs.

## Public API

The package entry point exports the functions and types below. Parsers accept
either a textual form or the corresponding array representation where
applicable. They return `null` for invalid input; `is*` functions are type
guards. Predicates ending in `Like` check the shape of an input and may be
less strict than the corresponding parser. They are fast checks for narrowing
the type of data that has already been validated, without parsing it again:

```ts
// `str` is an IP value that has already been validated.
if (isIp6Like(str)) {
  // str is an IPv6 address
} else {
  // str is an IPv4 address
}
```

Branded types distinguish validated values at type-check time without
changing their runtime representation.

The entry point also exports the type-level helpers declared alongside these
APIs: `*Example` types describe sample literal forms, `*Raw` types describe
unvalidated inputs, `*Like` types describe shape-checked inputs, and `*Base`
and `__*` types support composing the branded types. Parser result and
representation-conversion helpers (such as `ParseIp` and `Arr2Cidr`) let
TypeScript infer more specific results for literal inputs.

### IP addresses

**Functions**

- `parseIp(value)` validates and canonicalizes an IP string or byte array,
  preserving the input representation. In particular, `isIp4Like` and
  `isIp6Like` are shape checks; use `parseIp` / `isIp` to validate address
  values.
- `getIpArr(value)` returns an IP byte array, converting a string when needed.
- `isIp`, `isIp4Like`, `isIp6Like`, and `isIpLike` validate an IP in either
  textual or array form. `isIpArr`, `isIp4Arr`, and `isIp6Arr` check byte-array
  shape and contents.
- `isIpStart` and `isIpEnd` recognize the all-zero and all-255 address for
  either IP version.
- `ip4ToNum`, `numToIp4`, and `numToIp4Arr` convert IPv4 addresses to and from
  an unsigned 32-bit number. `isUint32Contiguous` checks whether a 32-bit
  number has contiguous one-bits.
- `isIpNetmaskLike`, `isIpNetmask`, and `parseIpNetmask` recognize IPv4
  netmasks; `isIpNetmaskAny` and `isIpNetmaskHost` check the all-zero and
  all-ones masks.
- `isIp4RFC1918`, `isIp4RFC3927`, `isIp4Loopback`, and `isIp4Multicast`
  recognize the corresponding IPv4 ranges. `isIp6LinkLocal` and `isIp6Ula`
  recognize IPv6 link-local and unique-local addresses.

**Types and constants**

- `ParseIp` describes the result type of `parseIp`.
- `Ip4RFC1918` / `Ip4RFC1918Arr`, `Ip4RFC3927` / `Ip4RFC3927Arr`,
  `Ip4Loopback` / `Ip4LoopbackArr`, `Ip4Multicast` / `Ip4MulticastArr`,
  `Ip6LinkLocal` / `Ip6LinkLocalArr`, and `Ip6Ula` / `Ip6UlaArr` are branded
  types narrowed by their matching predicates.
- `ParseNetmask` describes the result type of `parseIpNetmask`.
- `IP4_ARR_LENGTH`, `IP6_ARR_LENGTH`, `IP4_START`, `IP4_START_ARR`,
  `IP4_END`, `IP4_END_ARR`, `IP6_START`, `IP6_START_ARR`, `IP6_END`,
  `IP6_END_ARR`, `IP4_MIN_NUM`, and `IP4_MAX_NUM` expose address dimensions
  and boundary values.

### Prefixes and netmasks

- `parseIpPrefix(value, ipVersion?)` parses a prefix, optionally constrained to
  IPv4 (`4`) or IPv6 (`6`). `isIpPrefix`, `isIp4Prefix`, and `isIp6Prefix`
  validate prefixes; `isIpPrefixLike` checks a prefix-like input. The
  `isIpPrefixMin`, `isIp4PrefixMax`, and `isIp6PrefixMax` predicates check the
  boundary values.
- `prefix2netmaskNum` converts an IPv4 prefix length to a numeric mask;
  `prefix2netmask` converts it to dotted-quad form. `netmask2prefix` converts
  a contiguous IPv4 netmask (string, array, or number) back to a prefix.
- Types: `IpPrefix`, `Ip4Prefix`, `Ip6Prefix`, `IpPrefixMin`, `Ip4PrefixMax`,
  `Ip6PrefixMax`, `IpPrefixBase`, `IpPrefixLike`, `IpPrefixRaw`,
  `ParseIpPrefix`, `Prefix2Netmask`, and `Netmask2Prefix`.
- Constants: `IP_PREFIX_MIN`, `IP4_PREFIX_MAX`, and `IP6_PREFIX_MAX`.

### IP ranges

- `parseIpRange(value)` parses and normalizes an IP range.
  `ipRange2arr` and `arr2ipRange` convert between `start-end` text and a pair of
  address arrays; pass `normalize: true` to swap reversed endpoints.
- `isIpRange`, `isIp4RangeLike`, and `isIp6RangeLike` validate ranges.
  `isIpInRange(ip, range)` checks whether an address falls within an inclusive
  range.
- Types: `IpRange`, `Ip4Range`, `Ip6Range`, `IpRangeArr`, `Ip4RangeArr`,
  `Ip6RangeArr`, their `*Raw` and `*Like` input forms, and the conditional
  conversion types `ParseIpRange`, `IpRange2Arr`, and `Arr2IpRange`.

### Ports and port ranges

- `parsePort(value)` parses an integer or digit string in the range 0–65535.
  `isPort`, `isPortSystem`, `isPortUser`, and `isPortDynamic` validate a port
  or the system (0–1023), user (1024–49151), and dynamic (49152–65535) ranges.
- `parsePortRange(value)` parses a port range. `portRange2arr` and
  `arr2PortRange` convert between `start-end` text and a two-number tuple;
  `normalize: true` allows reversed endpoints to be reordered.
  `isPortRange` validates either representation.
- Types: `Port`, `PortSystem`, `PortUser`, `PortDynamic`, `PortBase`,
  `PortRaw`, `ParsePort`, `PortRange`, `PortRangeArr`, `PortRangeRaw`,
  `PortRangeArrRaw`, `ParsePortRange`, `PortRange2Arr`, and `Arr2PortRange`.
- Constants: `PORT_MIN`, `PORT_MAX`, `PORT_SYSTEM_MIN`, `PORT_SYSTEM_MAX`,
  `PORT_USER_MIN`, `PORT_USER_MAX`, `PORT_DYNAMIC_MIN`, and
  `PORT_DYNAMIC_MAX`.

### Hostnames and socket addresses

- `isHostname(value)` checks a hostname, including DNS label and length
  constraints.
- `parseHostnamePort(value)` parses `hostname:port`.
  `hostnamePort2arr` and `arr2hostnamePort` convert between the string and
  `[hostname, port]`; `isHostnamePort` validates either form.
- `parseSockAddr(value)` parses an IPv4 `address:port` or bracketed IPv6
  `[address]:port` socket address. `sockAddr2arr` and `arr2sockAddr` convert
  between text and `[IP byte array, port]`.
  `isSockAddr`, `isSockAddr4Like`, `isSockAddr6Like`, and `isSockAddrAny`
  validate socket addresses, address family, or an unspecified (all-zero)
  address.
- Types: `Hostname`, `HostnameRaw`, `HostnamePort`, `HostnamePortArr`,
  `HostnamePortRaw`, `HostnamePortArrRaw`, `ParseHostnamePort`,
  `HostnamePort2Arr`, `Arr2HostnamePort`, `SockAddr`, `SockAddr4`,
  `SockAddr6`, `SockAddrAny`, `SockAddr4Any`, `SockAddr6Any`,
  `SockAddrArr`, `SockAddr4Arr`, `SockAddr6Arr`, `SockAddrAnyArr`,
  `SockAddr4AnyArr`, `SockAddr6AnyArr`, the corresponding `*Raw` and `*Like`
  forms, and `ParseSockAddr`, `SockAddr2Arr`, `Arr2SockAddr`.

### CIDR networks

- `parseCidr(value)` parses a CIDR string or tuple. `cidr2arr` and `arr2cidr`
  convert between string and tuple representations; `getCidrArr` gets the
  tuple representation. IPv4 accepts either a prefix or a dotted netmask;
  IPv6 uses a prefix.
- `isCidr`, `isCidrMaskLike`, `isCidrPrefixLike`, `isCidr4Like`, and
  `isCidr6Like` validate a CIDR or its form/version. `getCidrRange` returns the
  inclusive network address range. `isCidrHost`, `isCidrNet`, `isCidrNetHost`,
  and `isCidrNetDefault` identify host, network, host-sized, and default
  network CIDRs.
- Types: `Cidr`, `Cidr4`, `Cidr6`, `CidrMask`, `CidrPrefix`,
  `Cidr4Prefix`, `Cidr6Prefix`, plus their `*Arr` tuple forms. The `CidrHost`,
  `CidrNet`, `CidrNetHost`, and `CidrNetDefault` families (also available as
  `*Arr`) describe those CIDR roles. `CidrMaskHost`, `CidrMaskNet`,
  `CidrMaskNetHost`, `CidrMaskNetDefault` and the corresponding `*Arr` forms
  provide IPv4 mask-specific variants. `Cidr4PrefixHost`, `Cidr6PrefixHost`,
  `Cidr4PrefixNet`, `Cidr6PrefixNet`, `Cidr4PrefixNetHost`,
  `Cidr6PrefixNetHost`, `Cidr4PrefixNetDefault`, and `Cidr6PrefixNetDefault`
  (and their `*Arr` forms) provide prefix-specific variants.
  `CidrRaw`, `Cidr4Raw`, `Cidr6Raw`, `CidrMaskRaw`, `CidrPrefixRaw`,
  `Cidr4PrefixRaw`, `Cidr6PrefixRaw`, `CidrArrRaw`, `ParseCidr`, `Cidr2Arr`,
  and `Arr2Cidr` are input and conversion types.

### CIDR calculations

- `disassembleCidr(cidr)` returns derived network information. Its result is
  `DisassembledCidr4` or `DisassembledCidr6` (or the corresponding
  `DisassembledCidr4Arr` / `DisassembledCidr6Arr` form when given an array).
  IPv4 results include the netmask, wildcard, network, broadcast, address
  counts, and usable first/last addresses. IPv6 results include the network,
  multicast addresses, counts, and first/last addresses.
- `calculateCidr4Pool(cidr, offset, limit)` calculates a bounded IPv4 address
  pool and adds its `start` and `end` to the disassembled network result.
- `isCidrSubset(a, b)` checks whether one network is contained in another;
  `isCidrContainsIp(cidr, ip)` checks whether a network contains an IP address.
- Types: `DisassembledCidr`, `DisassembledCidr4`, `DisassembledCidr6`,
  `DisassembledCidrArr`, `DisassembledCidr4Arr`, `DisassembledCidr6Arr`,
  `Cidr4Pool`, and `Cidr4PoolArr`.

### IP comparison and reverse DNS

- `compareIps(a, b)` compares addresses of the same IP version and returns
  `-1`, `0`, or `1`; incompatible inputs return `null`.
- `getIpPtr(ip)` returns the reverse-DNS hostname (`in-addr.arpa` for IPv4,
  `ip6.arpa` for IPv6), or `null` for invalid input.

### URLs and query parameters

- `newURL(url, base?)` constructs a URL, resolving a relative URL against an
  optional base; invalid input throws. `isURL` checks for a URL object.
  `URL.canParse(url, base?)` checks whether construction would succeed, and
  `URL.parse(url, base?)` returns a URL or `null`.
- The `URL` instance interface exposes `protocol`, `username`, `password`,
  `hostname`, `port`, `host`, `pathname`, `search`, `hash`, `origin`, `href`,
  and `searchParams`. The `setProtocol`, `setUsername`, `setPassword`,
  `setHostname`, `setPort`, `setHost`, `setPathname`, `setSearch`, `setHash`,
  and `setHref` methods update components and return the instance.
  `toString()`, `tostring()`, and `toJSON()` serialize it.
- `newURLSearchParams(init?)` creates query parameters from a query string,
  `[key, value]` pairs, a record, or another `URLSearchParams`. The
  `URLSearchParams` interface provides `append`, `delete`, `get`, `getAll`,
  `has`, `set`, and `sort`, as well as `size`, `value`, `entries`, `keys`,
  `values`, `forEach`, and `toString()` / `tostring()`.
- `encodeURI`, `decodeURI`, `encodeURIComponent`, and `decodeURIComponent`
  encode and decode URI strings and components. `isUrl(value)` checks whether
  a string is a parseable URL.
- Types: `URL`, `URLSearchParams`, and branded `Url`.
