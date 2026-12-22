**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/README.ru.md)

# ucode.ts

[ucode](https://ucode.mein.io/) is a small, synchronous scripting language for
Linux systems. OpenWrt uses it in system components such as its firewall and web
interface; its lightweight runtime, native JSON data type, and system modules
make it a good fit for router automation.

[TypeScript](https://www.typescriptlang.org/) adds static types and editor
support to JavaScript, helping catch mistakes before runtime.

`ucode.ts` project connects TypeScript to ucode with ucode-aware type declarations
and configs, compatibility checks, and tools that transform and bundle supported
TypeScript/JavaScript into ucode. The result is the editor and type-checking
experience of TypeScript with a deployable program that runs in ucode on the
router, without a JavaScript runtime.

This project is not affiliated with the OpenWrt project.

The monorepo contains independently versioned workspace packages:

- `packages/@types-ucode/` — declarations for ucode and its runtime modules.
- `packages/@types-ubus/` — declarations for ubus objects and methods.
- `packages/@types-owrt/` — shared OpenWrt API and libubox declarations.
- `packages/ucode/` — libraries that run in the ucode runtime.
- `packages/@ucode-ts/` — ucode-oriented TypeScript configuration, transforms, and Rolldown helpers.
- `packages/@aak-core/` and `packages/@aak-utils/` — shared Node.js tooling, configuration, and utility packages.

Each package directory contains its own README with package-specific setup, exports, and usage examples. Declaration packages are for type checking only; they do not install or implement the corresponding OpenWrt runtime APIs.

## Quick start

For a complete project example, see the [`ucode-ts-example` repository](https://github.com/alexeyandkartashov/ucode-ts-example).

Install [Node.js 24.16.x](https://nodejs.org/) and pnpm
11.11.x (for example, with `npm install --global pnpm@11.11.0`), then create a
project and add the compiler, ucode declarations, and build tools:

```sh
mkdir router-script
cd router-script
pnpm init
npm i -D typescript @types/node @types-ucode/ucode @aak-core/tsconfig @aak-core/eslint @ucode-ts/tsconfig @ucode-ts/eslint @ucode-ts/rolldown eslint rolldown
```

Set `"type": "module"` in `package.json` and add scripts to check the projects
referenced by the root TypeScript config and build the ucode program:

```json
{
  "type": "module",
  "scripts": {
    "check": "tsc --build && eslint --flag unstable_native_nodejs_ts_config .",
    "build": "rolldown -c rolldown.config.ts",
    "build:watch": "rolldown -c rolldown.config.ts -w"
  }
}
```

Use a root `tsconfig.json` as a solution config that references the two
separate TypeScript projects. This lets the IDE discover both projects and use
the right settings for each file: `tsconfig.ucode.json` for the application
that runs in ucode, and `tsconfig.tooling.json` for Node.js tooling such as the
Rolldown and ESLint configs.

Create the root `tsconfig.json`:

```json
{
  "files": [],
  "references": [{ "path": "./tsconfig.ucode.json" }, { "path": "./tsconfig.tooling.json" }]
}
```

Create `tsconfig.ucode.json` for the application:

```json
{
  "extends": "@ucode-ts/tsconfig/program.json",
  "include": ["src"]
}
```

For a ucode program, extend `@ucode-ts/tsconfig/program.json`; for a library, extend `@ucode-ts/tsconfig/lib.json`.

Create `tsconfig.tooling.json` for the Node.js tooling:

```json
{
  "extends": "@aak-core/tsconfig/node/tooling.json"
}
```

Create `eslint.config.ts` to apply shared ESLint rules to Node.js tooling and
ucode compatibility rules only to application source files.
`@ucode-ts/eslint` exports `base` for custom file selectors, `lib` for sources
in `src/`, and a default config for sources in `ts/`:

```ts
import core from '@aak-core/eslint'
import { base } from '@ucode-ts/eslint'
import { defineConfig } from 'eslint/config'

export default defineConfig(
  {
    files: ['*.config.ts', 'scripts/**/*.ts'], // Adjust to match Node.js tooling.
    extends: core,
  },
  {
    files: ['src/**/*.ts'], // Adjust to match all ucode sources.
    extends: base,
  },
)
```

This keeps ucode compatibility rules off Node.js tooling while applying the
shared rules to tooling files. The `check` script lints the whole project. To
lint manually, run `npx eslint --flag unstable_native_nodejs_ts_config .` (or
`pnpm exec` instead of `npx`); the Node.js flag enables native loading of
`eslint.config.ts`.

Create `rolldown.config.ts` to bundle an executable ucode program:

```ts
import { defineConfigUcodeProgram } from '@ucode-ts/rolldown'

export default defineConfigUcodeProgram({ input: 'src/app.ts' })
// for multi-app build:
// export default [defineConfigUcodeProgram({ input: 'src/app.ts' }), defineConfigUcodeProgram({ input: 'src/service.ts' })]
```

Add `src/main.ts`:

```ts
print('Hello from OpenWrt')
```

Add the relevant [`@types-ucode/*`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/) [`@types-ubus/*`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/) or [`@types-owrt/*`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-owrt/) packages to the project as needed. These presets target the ucode environment, whose globals and modules differ from Node.js and browsers.

Type-check and build with `npm check` and `npm build`. Rolldown writes the
bundled program to `dist/` with a ucode shebang; copy it to the router and run
it with `ucode` (or execute it directly). Install `ucode` and any runtime
modules your program imports on the router. When using APIs beyond ucode's
built-ins, add their matching `@types-ucode/*`, `@types-ubus/*`, or
`@types-owrt/*` package as a development dependency; declarations provide types
only, not the router-side implementation.

### Installing runtime packages on OpenWrt

Type declaration packages are installed on the development machine for
type-checking; they do not install anything on the router. Install the runtime
package that provides each API you use. Programs running in ucode require the
`ucode` interpreter on the router; ucode module declarations may also name an
additional `ucode-mod-*` or LuCI runtime package. Check each declaration
package's README for the corresponding runtime package. These packages may
already be installed by the firmware.

In LuCI, open **System → Software**, update the package lists, then search for
and install the required package names.

Over SSH, use the package manager provided by your OpenWrt release. For example,
to install ucode and its filesystem module:

```sh
opkg update
opkg install ucode ucode-mod-fs
```

On releases using `apk` (OpenWrt >= 25.15), run:

```sh
apk -U add ucode ucode-mod-fs
```

Replace `ucode-mod-fs` with the runtime package named by the declaration
package. For ubus and other OpenWrt declarations, install the package providing
the service or API described in that package's README; the ucode interpreter
is only required when the program itself runs in ucode.

For detailed configuration and options, see the READMEs for
[`@ucode-ts/tsconfig`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/tsconfig/README.md),
[`@aak-core/tsconfig`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@aak-core/tsconfig/README.md),
[`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown/README.md),
[`@aak-core/eslint`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@aak-core/eslint/README.md), and
[`@ucode-ts/eslint`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/eslint/README.md).

## Runtime compatibility fixes

`@ucode-ts/js2uc` adapts JavaScript code to ucode and applies small optimizations:

- Preserves JavaScript number behavior: `5 / 2` stays fractional, and
  `0.1 - 0.1 === 0` evaluates to `true` across ucode's integer and double types.
- Makes `in` and `for...in` include inherited properties.
- Add support for `try {} finally {}`.
- Maps `throw value` to ucode's `die(value)` and `undefined` to `null`.
- Inlines eligible short functions at their call sites, which can also expose
  repeated calls for optimization.
- Reuses repeated calls to selected pure ucode globals, for example caching
  `type(value)` when it is called multiple times with the same stable argument.
- and more.

These are targeted transforms, not full JavaScript runtime compatibility. For
more details, see the
[`@ucode-ts/js2uc` README](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/js2uc/README.md).

## Ecosystem

### Runtime libraries

These libraries are written for the ucode runtime, not Node.js or browsers.
Their published package entries target ucode; build your application for ucode
before deploying it.

- [`zoud.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/zoud.ucode/README.md) — Zod implementation for
  ucode - schema validation, parsing, refinements, and transformations, with
  ucode-specific types and address validators.
- [`openwrt.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/openwrt.ucode/README.md) — OpenWrt's shell utils
  and functions on ucode for services, board and system information, network and
  storage queries, users and groups, LEDs, configuration reloads.
- [`loudash.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/loudash.ucode/README.md) — lodash-inspired utilities
  with all you need:
  - typeguards for all ucode's runtime types translated to js/ts-specific types;
  - arrays, objects, numeric, strings, equality and more utils;
  - `JSON.parse`/`JSON.stringify`, base64 - `btoa`/`atob`, `Map`/`Set` polyfills.
- [`system.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/system.ucode/README.md) — common system
  helpers for shell commands and quoting, errors, logging, durations,
  executable checks, users, and signals.
- [`address.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/address.ucode/README.md) — parsing and
  validation for IP addresses, prefixes, CIDRs, ports, hostnames, socket
  addresses, and URLs (with `URL` polyfill).
- [`path.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/path.ucode/README.md) — POSIX-style path
  helpers, including normalization, resolution, joining, and path segments.
- [`flatry.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/flatry.ucode/README.md) — wraps callbacks in
  a result tuple and normalizes thrown errors.
- [`ucode-mod`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/ucode-mod/README.md) — typed wrappers for native
  ucode modules: filesystem, I/O, DNS, netlink, sockets, ubus, UCI, and uloop.
  The corresponding native modules must also be installed on the router.

### ucode type declarations

These packages are for type checking only; they do not install or implement the
corresponding runtime modules. Install the matching OpenWrt package on the
router when your program uses a native module.

- [`@types-ucode/ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode/README.md) — ucode
  built-in globals, functions, and runtime types.
- [`@types-ucode/ucode-mod-bpf`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-bpf/README.md)
  — **WIP (stub)**: eBPF modules, maps, programs, and TC classifiers.
- [`@types-ucode/ucode-mod-debug`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-debug/README.md)
  — memory dumps, stack traces, source locations, and variable inspection.
- [`@types-ucode/ucode-mod-digest`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-digest/README.md)
  — message digests for strings and files.
- [`@types-ucode/ucode-mod-fs`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-fs/README.md)
  — filesystem operations, metadata, and file, directory, and process handles.
- [`@types-ucode/ucode-mod-html`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-html/README.md)
  — HTML tokenization and entity encoding/decoding.
- [`@types-ucode/ucode-mod-log`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-log/README.md)
  — syslog and OpenWrt ulog APIs.
- [`@types-ucode/ucode-mod-lua`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-lua/README.md)
  — **WIP (stub)**: the ucode-to-Lua bridge.
- [`@types-ucode/ucode-mod-math`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-math/README.md)
  — C math functions and pseudo-random number generation.
- [`@types-ucode/ucode-mod-nl80211`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-nl80211/README.md)
  — **WIP (stub)**: the Linux wireless 802.11 netlink API.
- [`@types-ucode/ucode-mod-pkgen`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-pkgen/README.md)
  — cryptographic key and certificate generation.
- [`@types-ucode/ucode-mod-resolv`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-resolv/README.md)
  — DNS queries for common record types.
- [`@types-ucode/ucode-mod-rtnl`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-rtnl/README.md)
  — **WIP (incomplete)**: Linux routing netlink declarations.
- [`@types-ucode/ucode-mod-socket`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-socket/README.md)
  — BSD sockets, address resolution, polling, and socket options.
- [`@types-ucode/ucode-mod-struct`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-struct/README.md)
  — packing and unpacking binary data.
- [`@types-ucode/ucode-mod-ubus`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-ubus/README.md)
  — ubus connections, procedure calls, events, and object registration.
- [`@types-ucode/ucode-mod-uci`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-uci/README.md)
  — reading and changing OpenWrt UCI configuration.
- [`@types-ucode/ucode-mod-uclient`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-uclient/README.md)
  — HTTP client bindings for OpenWrt's uclient library.
- [`@types-ucode/ucode-mod-udebug`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-udebug/README.md)
  — capture and export of debug messages and packet traces.
- [`@types-ucode/ucode-mod-uline`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-uline/README.md)
  — **WIP (stub)**: a readline-like line editor without ncurses.
- [`@types-ucode/ucode-mod-uloop`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-uloop/README.md)
  — OpenWrt event loop, timers, and event sources.
- [`@types-ucode/ucode-mod-zlib`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/ucode-mod-zlib/README.md)
  — Zlib and gzip compression/decompression, including streams.
- [`@types-ucode/liblucihttp-ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/liblucihttp-ucode/README.md)
  — LuCI HTTP form parsing and URL encoding/decoding.
- [`@types-ucode/luci-base`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/luci-base/README.md) —
  LuCI base modules such as `luci.http`, `luci.sys`, and `luci.dispatcher`.
- [`@types-ucode/rpcd`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ucode/rpcd/README.md) — rpcd ucode
  globals, status constants, and RPC object-map types.

### ubus type declarations

These declarations describe ubus methods, events, and service APIs; they do not
provide the ubus services themselves.

- [`@types-ubus/ubus`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/ubus/README.md) — shared ubus
  method, notification, and RPC-session types.
- [`@types-ubus/acme-common`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/acme-common/README.md) —
  ACME issue and renewal events.
- [`@types-ubus/blockd`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/blockd/README.md) — storage
  hotplug, mount/unmount, and device information methods.
- [`@types-ubus/firewall4`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/firewall4/README.md) —
  firewall4 package metadata and procd service configuration types.
- [`@types-ubus/luci-base`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/luci-base/README.md) — LuCI
  ubus methods and events.
- [`@types-ubus/netifd`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/netifd/README.md) — network,
  device, interface, and wireless ubus APIs.
- [`@types-ubus/procd`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/procd/README.md) — service
  management, system control, containers, and hotplug events.
- [`@types-ubus/rpcd`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd/README.md) — rpcd service
  control, RPC sessions, and UCI methods/events.
- [`@types-ubus/rpcd-mod-file`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd-mod-file/README.md)
  — authenticated file read/write, listing, metadata, and execution methods.
- [`@types-ubus/rpcd-mod-iwinfo`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd-mod-iwinfo/README.md)
  — wireless device information, status, and scan results.
- [`@types-ubus/rpcd-mod-luci`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd-mod-luci/README.md)
  — LuCI RPC helpers for network, wireless, and host information.
- [`@types-ubus/rpcd-mod-lxc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd-mod-lxc/README.md) —
  container lifecycle and information methods.
- [`@types-ubus/rpcd-mod-rpcsys`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd-mod-rpcsys/README.md)
  — system package listing, password updates, and firmware-upgrade checks.
- [`@types-ubus/rpcd-mod-rrdns`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd-mod-rrdns/README.md)
  — reverse DNS lookup.
- [`@types-ubus/rpcd-mod-wireguard`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/rpcd-mod-wireguard/README.md)
  — WireGuard device status and peer information.
- [`@types-ubus/ubusd`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/ubusd/README.md) — ubus daemon
  package metadata and object/ACL events.
- [`@types-ubus/udebugd`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/udebugd/README.md) — udebug
  stream discovery and control API.
- [`@types-ubus/umdns`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-ubus/umdns/README.md) — mDNS
  configuration, queries, and record lookup.

### Build-time and type checking

- [`@ucode-ts/tsconfig`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/tsconfig/README.md) — TypeScript
  presets for ucode programs, libraries, and declaration packages.
- [`@aak-core/tsconfig`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@aak-core/tsconfig/README.md) — Node.js
  presets, including one for tooling configs, plus shared checking options.
- [`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown/README.md) — Rolldown
  helpers for bundling executable ucode programs and importable modules;
  integrates the ucode transform and can generate declarations.
- [`@ucode-ts/js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/js2uc/README.md) — transforms a
  supported subset of JavaScript/TypeScript into ucode-compatible source.
  Usually used through the Rolldown integration.
- [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/rolldown-plugin-js2uc/README.md) — adds
  the transform to custom Rolldown builds; the
  [`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown/README.md) helpers already
  include it.
- [`@ucode-ts/eslint`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/eslint/README.md) — ESLint flat configs for
  ucode-targeted TypeScript, including recommended TypeScript rules and checks
  for unsupported syntax and APIs; exports `base`, a `lib` config for `src/`,
  and a default config for `ts/`. Combine it with
  [`@aak-core/eslint`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@aak-core/eslint/README.md)
  for Node.js tooling.
- [`@ucode-ts/types`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/types/README.md) — reusable
  TypeScript utility types that work in both Node.js and ucode type
  environments; adds no runtime code.
- [`@types-owrt/owrt`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-owrt/owrt/README.md) — shared OpenWrt
  declarations; [`@types-owrt/libubox20240329`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@types-owrt/libubox20240329/README.md)
  covers selected libubox APIs. These declarations are also type-checking only.
- [`@ucode-ts/dts4ucm`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/dts4ucm/README.md) — optional
  conversion of TypeScript declarations to ucode module declaration (UCM)
  files; [`rolldown-plugin-dts4ucm`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/rolldown-plugin-dts4ucm/README.md)
  integrates that conversion into a Rolldown build.

## Benchmarks

See the [`benchmarks` README](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/benchmarks/README.md) for the comparison with Zod on Node.js.

![Benchmark results comparing zoud.ucode and Zod](https://raw.githubusercontent.com/alexeyandkartashov/ucode.ts/master/packages/benchmarks/assets/benchmark.png)

## Development

The workspace uses pnpm and Turborepo.

Install pnpm first:

```sh
npm install -g pnpm
```

With the repository's supported Node.js and pnpm versions installed, install dependencies, git hooks and run builds and checks from the repository root.

```sh
pnpm ci
pnpm lefthook install
pnpm build
pnpm check
```

To check one package, filter by its `name` from `package.json`:

```sh
pnpm --filter @aak-utils/path check
```

For packages that declare Vitest as a development dependency, run tests directly
without watch mode with:

```sh
pnpm --filter @aak-utils/path exec vitest run
```

Some packages include tests in their `check` script; inspect that package's
`package.json` to see which checks it runs.

### Releasing packages

This workspace uses [Changesets](https://github.com/changesets/changesets) to
version and publish packages independently. For each user-facing package
change, run `pnpm changeset`, select the affected packages and bump type
(`patch`, `minor`, or `major`), and commit the generated changeset file with
your change. Choose `patch` for fixes, `minor` for backward-compatible
features, and `major` for breaking changes.

After changesets reach `master`, the `release` workflow opens or updates a
version pull request with package version and changelog updates. Review and
merge that PR to publish the changed public packages to npm. Private workspace
packages are excluded. The workflow requires an `NPM_TOKEN` repository secret
with permission to publish the project packages. See [`.changeset/README.md`](.changeset/README.md)
for the local preview command.
