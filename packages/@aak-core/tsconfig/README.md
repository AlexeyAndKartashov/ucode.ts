# @aak-core/tsconfig

Shared TypeScript configuration presets for Node.js projects in the workspace.
The package contains JSON configs for compiler settings, checking, Node.js 24,
tooling, and different package build targets.

Install it as a development dependency:

```sh
pnpm add -D @aak-core/tsconfig typescript
```

Extend the preset that matches the project—for example,
`@aak-core/tsconfig/node/node24.json` for Node.js 24 or
`@aak-core/tsconfig/node/tooling.json` for tooling TypeScript files. Presets are
configuration only; they do not compile source code.
