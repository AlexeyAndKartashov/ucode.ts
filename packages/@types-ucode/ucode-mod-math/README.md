This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-math`

Type declarations for the `math` module of ucode. It provides the C math functions and a pseudo-random number generator.

This package is for **type checking only** and contains no runtime code.

```sh
pnpm add -D @types-ucode/ucode-mod-math
```

```ts
import { rand, sqrt } from 'math'

const root = sqrt(2)
const value = rand()
```

The module is provided at runtime by the `ucode-mod-math` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#readme)
for how to configure TypeScript to use the declaration packages.

## API

- `abs(x)`, `sqrt(x)`, `exp(x)`, `log(x)`
- `sin(x)`, `cos(x)`, `atan2(y, x)`
- `pow(x, y)`
- `rand()`, `srand(seed)`
- `isnan(x)`
