# AGENTS.md

## Project context

This pnpm monorepo contains TypeScript tooling and type declarations for ucode
and OpenWrt. Builds and checks run through Turborepo.

When documenting or typing a runtime API, verify its behavior against the
relevant upstream OpenWrt or ucode source, including the C implementation where
applicable. Do not assume that ucode behaves like JavaScript.

- `packages/@ucode-ts/` contains the main tooling and configuration for ucode.
- `packages/@aak-core/` and `packages/@aak-utils/` contain shared configuration
  and utilities.
- `packages/ucode/` contains libraries and modules for the ucode runtime.

## Type declaration collections

Each of these directories is a separate
[DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped)-style
collection for its own part of the OpenWrt ecosystem:

- `packages/@types-ucode/` — declarations for ucode and its modules.
- `packages/@types-ubus/` — declarations for ubus objects and methods.
- `packages/@types-owrt/` — declarations for other OpenWrt APIs and libraries.

The analogy is about the collections of declarations, not DefinitelyTyped's
`@types/*` naming or publishing workflow.

## Working with packages

- Start with the package's `package.json`. Check its `exports`, `types`, `bin`,
  and scripts where present; packages do not all have the same structure.
- Do not read files under `node_modules`. Exclude it from searches.
- Use `workspace:*` for internal dependencies and `catalog:` for external
  dependencies. The version catalog is in `pnpm-workspace.yaml`.
- Do not edit generated files in `dist/` or `dts/` by hand. Declaration
  packages also contain source `.d.ts` files; those are not build output.

## TypeScript

- Write Rolldown and ESLint configs in TypeScript. Include them in a
  `tsconfig.tooling.json` that extends `tsconfig.node/tooling.json`, and
  reference it from the package's `tsconfig.json`, as in `packages/benchmarks/`.
- Use `any` only when there is no sound alternative. Prefer a specific type,
  a generic, or `unknown` with narrowing. Keep unavoidable uses local and
  explain why they are needed.
- For TypeScript targeting ucode, rely only on the declarations included or
  resolved by the project's effective `tsconfig` (including inherited settings).
  Its globals and available modules differ from those in JavaScript environments
  such as Node.js and browsers. Do not assume those APIs are available or add
  their ambient types to make ucode code type-check.

## Checks and documentation

- For a package-level change, start with `pnpm check --filter <package-name>`
  if the package has a `check` script. Read that script to see what it checks;
  it does not necessarily run tests.
- For changes that affect multiple packages, run `pnpm build` and `pnpm check`
  from the repository root.
- Package-local `eslint-suppressions.json` files track existing lint errors.
  Prune stale entries with the ESLint CLI's `--prune-suppressions` flag from
  the package directory; do not add ucode compatibility violations to them.
- In each package's `README.md`, explain what the package does and how to use
  its public API or CLI. Verify commands, imports, and paths against
  `package.json` and the source. State whether the package is for Node.js, the
  ucode runtime, or type checking only.
