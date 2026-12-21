# AGENTS.md

## Project context

This pnpm monorepo contains TypeScript tooling and type declarations for ucode
and OpenWrt. Builds and checks run through Turborepo.

When documenting or typing a runtime API, verify its behavior against the
relevant upstream OpenWrt or ucode source, including the C implementation where
applicable. Do not assume that ucode behaves like JavaScript.

ucode supports ERE (Extended Regular Expressions), not PCRE. Do not use PCRE-only
syntax in code or examples intended to run in ucode.

ucode natively supports 64-bit integers, but does not support JavaScript `BigInt`
or the `n` integer literal suffix. Do not use either in code or examples intended
to run in ucode.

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
- Before adding files or scripts, compare one or more packages with the same
  role (for example, a Node.js library, a ucode library, a CLI/tool, or a
  declaration-only package). Follow that package's existing conventions rather
  than copying a generic template; preserve intentional differences.
- Do not read files under `node_modules`. Exclude it from searches.
- Use `workspace:*` for internal dependencies and `catalog:` for external
  dependencies. The version catalog is in `pnpm-workspace.yaml`.
- Do not edit generated files in `dist/` or `dts/` by hand. Declaration
  packages also contain source `.d.ts` files; those are not build output.

## TypeScript

- Keep TypeScript projects separated by execution/type-checking environment.
  Packages commonly use a root `tsconfig.json` with project references to
  configs such as `tsconfig.pkg.json`, `tsconfig.ucode.json`,
  `tsconfig.spec.json`, and `tsconfig.tooling.json`; only add the projects the
  package needs. Extend the matching shared config (for example,
  `tsconfig.node/pkg.json`, `tsconfig.node/@types.json`,
  `tsconfig.ucode/lib.json`, or `tsconfig.node/tooling.json`) rather than
  duplicating its settings. Check the package's existing layout and the shared
  config package before choosing one.
- Write Rolldown and ESLint configs in TypeScript. Include tooling configs in a
  `tsconfig.tooling.json` extending `tsconfig.node/tooling.json`, and reference
  it from the package's `tsconfig.json`, as in `packages/benchmarks/`. Keep
  tooling's Node.js types separate from source projects targeting ucode.
- Use `any` only when there is no sound alternative. Prefer a specific type,
  a generic, or `unknown` with narrowing. Keep unavoidable uses local and
  explain why they are needed.
- For TypeScript targeting ucode, rely only on the declarations included or
  resolved by the project's effective `tsconfig` (including inherited settings).
  Its globals and available modules differ from those in JavaScript environments
  such as Node.js and browsers. Do not assume those APIs are available or add
  their ambient types to make ucode code type-check.

## ESLint and package scripts

- For packages with lintable source, use a package-local `eslint.config.ts`
  based on the appropriate shared config: `@aak-core/eslint` for general
  TypeScript/Node.js code and `@ucode-ts/eslint` for ucode-targeted source.
  Mixed packages may need both; apply ucode compatibility rules to ucode source
  files, not indiscriminately to tooling. Set `tsconfigRootDir` as in comparable
  package configs.
- Don't add ESLint or lint scripts to declaration-only packages just for
  uniformity. Follow the conventions of the same package type and keep
  suppressions local; do not suppress ucode compatibility violations.
- For source packages that support both checks, the common pattern is
  `check:types`, `check:lint`, and `check` combining them (often with
  `run-p --continue-on-error`). Declaration packages commonly use a `check`
  script running `tsc --build` without a separate lint step. Treat these as
  patterns, not mandatory scripts: inspect the package and its `package.json`
  before changing scripts, and keep build, cleanup, test, and publish lifecycle
  commands consistent with its current role.
- For packages using Vitest, use `vitest run` for non-watch test runs. The
  existing pattern runs type-checking and lint in parallel, then tests:
  `check: "run-p --continue-on-error check:types check:lint && vitest run"`.
  If tests should run in parallel with those checks, expose them as a package
  script (for example, `"test": "vitest run"`) and include `test` as a task in
  `run-p` (for example, `run-p --continue-on-error check:types check:lint test`);
  only do this when the tasks are independent.
- Use the root scripts for workspace-wide operations and the package's own
  scripts for package-level checks. Check the script definition before relying
  on what a `check` command covers.

## Checks and documentation

- Use absolute GitHub URLs for links between package READMEs and links from
  package READMEs to repository documentation. Relative Markdown paths only
  resolve in the GitHub repository interface and can break when READMEs are
  viewed or published elsewhere.
- For a package-level change, start with `pnpm check -F <package-name>`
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
