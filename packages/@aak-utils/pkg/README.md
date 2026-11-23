**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@aak-utils/pkg/README.ru.md)

# @aak-utils/pkg

Node.js helpers for locating and reading the host project's `package.json`.
They are useful in tools that run from a dependency but need metadata from the
calling project.

```sh
npm i @aak-utils/pkg
```

```ts
import { findHostPackageJson, resolveHostPackageJson } from '@aak-utils/pkg'

const packageJsonPath = await findHostPackageJson()
const hostPackage = await resolveHostPackageJson()
```

Both helpers have synchronous variants. `findHostPackageJson` returns a path
or `null`; `resolveHostPackageJson` returns the parsed package data or `null`.
