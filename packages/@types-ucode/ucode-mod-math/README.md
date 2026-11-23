**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-math/README.ru.md)

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-math`

Type declarations for the `math` module of ucode. It provides the C math functions and a pseudo-random number generator.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-math
```

**OpenWrt runtime:** `ucode`, `ucode-mod-math`. The `ucode` interpreter must be installed
on the router to run ucode programs; install the module package too if it is not already
present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { rand, sqrt } from 'math'

const root = sqrt(2)
const value = rand()
```

The module is provided at runtime by the `ucode-mod-math` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode.ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

- `abs(x)`, `sqrt(x)`, `exp(x)`, `log(x)`
- `sin(x)`, `cos(x)`, `atan2(y, x)`
- `pow(x, y)`
- `rand()`, `srand(seed)`
- `isnan(x)`
