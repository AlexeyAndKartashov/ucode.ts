**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/ucode/zoud.ucode/README.ru.md)

# `zoud.ucode`

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

An implementation of [Zod](https://github.com/colinhacks/zod) for the
**[ucode](https://ucode.mein.io/) runtime**. It provides schemas for primitive values, arrays, objects,
unions, numbers, strings, and OpenWrt address formats, with parsing, safe
parsing, refinement, transformation, and inferred input/output types. Its API
follows Zod where that fits ucode, with platform-driven differences described
below. For the original API reference, see the [Zod API documentation](https://zod.dev/api).

## Important: source is not ucode

The source in this package is still JavaScript/TypeScript targeting ucode; it is
not ready-to-run ucode. Transform it with
[`js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/js2uc)
or [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/rolldown-plugin-js2uc).
Prefer the plugin: it is already integrated and configured in
[`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown).

```sh
npm i zoud.ucode
```

```ts
import { z } from 'zoud.ucode'

const schema = z.object({
  name: z.string(),
  port: z.port(),
})

const result = z.safeParse(schema, input)
```

The package exports the schema API under the `z` namespace, along with parsing
result and inferred-type helpers. It is designed for ucode, not Node.js or
browser execution.

## Differences from Zod

These differences reflect ucode's runtime capabilities and the needs of
embedded systems like OpenWrt.

### JSON Schema and issues

- There is no JSON Schema generation/export API.
- `z.compile()` is not implemented: it is unnecessary because Zoud is already fast without compilation (see [benchmarks](#benchmarks)).
- Issues use a structured, code-based format rather than localized message
  strings. Each issue carries its `code`, input value, optional `path`,
  and code-specific details. This keeps validation results useful for custom
  formatting, pluralization, and display without carrying translations in
  embedded-system logs.
- Per-schema message formatting with an option such as
  `{ error: issue => ... }` is not supported. Use `safeParse()` and format its
  returned `issues` for the application or UI.

### Schemas unavailable or adapted for ucode

- `z.object({}).safeExtend()`, `z.void()`, `z.string().normalize()`, `z.emoji()`, and
  `z.templateLiteral()` are not implemented. ucode has no built-in Unicode
  normalization, its regular-expression engine has no `u` modifier, and
  although it supports template literals such as `` `str${value}` ``, it does
  not support JavaScript tagged templates such as `` tag`str${value}` ``.
- `z.bigint()` is not implemented because ucode has no arbitrary-precision
  BigInt type. Instead, use `z.int32()`, `z.uint32()`, `z.int64()`, or
  `z.uint64()` for the native integer widths. `z.infinity()` validates both
  positive and negative infinity.
- `z.date()` (with `.min()` and `.max()` methods) are not provided: this
  ucode-oriented API has no JavaScript `Date` schema. `z.iso.date()` validates
  an ISO date string instead.
- `z.map()` and `z.set()` schemas are not provided, even though
  [`loudash.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/loudash.ucode)
  supplies `Map` and `Set` polyfills. `z.file()`, `z.promise()`,
  and `z.instanceof()` are also absent because they do not map to ucode runtime
  concepts.
- Codec APIs (`z.codec()`, `z.invertCodec()`, `z.encode()`, and `z.decode()`)
  are not implemented. `z.input<typeof Schema>` and
  `z.output<typeof Schema>` remain available as **type-level** helpers,
  alongside `z.infer<typeof Schema>`.
- `z.readonly()` makes the inferred input/output types readonly, but does not
  freeze values at runtime: ucode has no `Object.freeze()` equivalent.

### ucode-specific validators

- `z.symbol()` validates symbols provided by the [`loudash.ucode`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/loudash.ucode)
  compatibility polyfill; ucode itself has no native symbol type.
- URL, IP, CIDR, prefix, range, and socket-address schemas use the dedicated
  validators from `address.ucode` instead of porting Zod's regular
  expressions. That implementation is tailored to these formats for more
  accurate and faster validation.

## Representing `undefined` and omitted properties

ucode does not have JavaScript's `undefined` value, only `null`. Zoud uses the
exported `z.UNDEFINED` sentinel to represent an undefined or omitted value.
For a standalone optional value, pass the sentinel when the input is absent:

```ts
const optionalName = z.string().optional()
const name = optionalName.parse(data ?? z.UNDEFINED)
```

The nullish-coalescing expression above treats both `null` and an absent value
as `z.UNDEFINED`. If `null` must remain distinct from a missing property, use
ucode's `exists()` check:

```ts
const value = exists(input, 'name') ? input.name : z.UNDEFINED
const name = z.string().nullable().optional().parse(value)
```

`z.object()` and `z.tuple()` already checks property presence with `exists()` and supplies the
sentinel for a missing field, so object-schema callers usually do not need to
construct it themselves. `z.undefined()` validates this sentinel. If parsing
leaves the sentinel as its result, `safeParse()` exposes `data: null` rather
than leaking the internal sentinel `z.UNDEFINED`.

## Benchmarks

See the [`benchmarks` package README](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/benchmarks/README.md)
for instructions to build and run the ucode and JavaScript benchmarks.

The same schema-validation workload, same data, bundled with the same settings and measured on the same machine.
Result shows mean running time and amount of RAM used.

### Validation

#### `.validate()`

```sh
hyperfine --warmup 3 \
  './z.uc --runs 10 --type validate' \
  './z.js --runs 10 --type validate' \
  './z.js --runs 10 --type validate --compile 1'
```

- `zoud.ucode`: `21.4 ms` (**7.6× faster**) / `1.2 MiB` (**33.8× less**)
- `zod`: `163.9 ms` / `42.2 MiB`
- `zod` with `z.compile()`: `159.7 ms` / `42.2 MiB`

![Benchmark results comparing zoud.ucode and Zod .validate()](https://raw.githubusercontent.com/alexeyandkartashov/ucode.ts/master/packages/ucode/zoud.ucode/assets/validate.png)

#### `.safeParse()`

```sh
hyperfine --warmup 3 \
  './z.uc --runs 10 --type parse' \
  './z.js --runs 10 --type parse' \
  './z.js --runs 10 --type parse --compile 1'
```

- `zoud.ucode`: `24.8 ms` (**6.6× faster**) / `1.4 MiB` (**31× less**)
- `zod`: `161.9 ms` / `42.5 MiB`
- `zod` with `z.compile()`: `167.4 ms` / `42.6 MiB`

![Benchmark results comparing zoud.ucode and Zod .parse()](https://raw.githubusercontent.com/alexeyandkartashov/ucode.ts/master/packages/ucode/zoud.ucode/assets/parse.png)

#### `.validate()` and `.safeParse()`

```sh
hyperfine --warmup 3 \
  './z.uc --runs 10' \
  './z.js --runs 10' \
  './z.js --runs 10 --compile 1'
```

- `zoud.ucode`: `39.4 ms` (**4.1× faster**) / `1.2 MiB` (**34× less**)
- `zod`: `162.2 ms` / `42.6 MiB`
- `zod` with `z.compile()`: `165.4 ms` / `42.6 MiB`

![Benchmark results comparing zoud.ucode and Zod .validate() and .parse()](https://raw.githubusercontent.com/alexeyandkartashov/ucode.ts/master/packages/ucode/zoud.ucode/assets/all.png)

### Bundle size

`zoud.ucode` producing a bundle about **4.4× smaller** than `zod` (`52,788` vs. `233,826` bytes):

![Benchmark results comparing zoud.ucode and Zod bundled code](https://raw.githubusercontent.com/alexeyandkartashov/ucode.ts/master/packages/ucode/zoud.ucode/assets/size.png)
