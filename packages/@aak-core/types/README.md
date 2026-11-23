**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-core/types/README.ru.md)

# @aak-core/types

For full documentation of the utility types, see the
[`@ucode-ts/types` README](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/types/README.md).

Reusable TypeScript-only utility types. The root entry re-exports types for
arrays, functions, JSON, string and object manipulation, type predicates,
literal values, branding, and compile-time assertions.

```sh
npm i -D @aak-core/types
```

```ts
import type { Json, Prettify } from '@aak-core/types'
import type { IsUnion } from '@aak-core/types/is'
```

Subpath exports correspond to the areas above (for example `/array`, `/json`,
`/object`, `/string`, and `/utils`). This package contains declarations only;
it does not ship runtime code.
