**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode/README.ru.md)

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

# `@types-ucode/ucode`

Type declarations for the [ucode](https://ucode.mein.io/) language: builtin globals and functions, plus runtime-specific types such as `Int`, `Ip`, `TType`, and `TimeSpec`.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode
```

**OpenWrt runtime:** `ucode` provides the interpreter described by these declarations.
Install it on the router to run ucode programs.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
const args = ARGV
const line = sprintf('%s: %d', 'count', length(args))
```

The declarations describe the builtins of the `ucode` interpreter; no module import is needed.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode-ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

### Globals

`ARGV`, `SCRIPT_NAME`, `REQUIRE_SEARCH_PATH`, `modules`, `global`.

### Output and process

`print`, `printf`, `warn`, `die`, `exit`, `system`, `getenv`, `sleep`, `signal`, `gc`, `include`, `require`.

### Values and conversions

`type`, `int`, `exists`, `json`, `sprintf`, `b64enc`, `b64dec`, `hexenc`, `hexdec`, `hex`, `chr`, `ord`, `uchr`, `assert`.

### Strings

`length`, `substr`, `split`, `join`, `replace`, `match`, `trim`, `ltrim`, `rtrim`, `lc`, `uc`, `index`, `rindex`.

### Arrays and objects

`push`, `pop`, `shift`, `unshift`, `splice`, `slice`, `sort`, `reverse`, `filter`, `map`, `keys`, `values`, `uniq`, `min`, `max`.

### Patterns

- `regexp(source, flags?)` — compiles a regular expression. Flags are `i`, `s`, and `g`.
- `wildcard(subject, pattern, nocase?)` — matches a value against a file glob pattern.

### Prototypes and templates

- `proto(value, proto?)` — gets or sets the prototype of an array or object.
- `render(pathOrFunction, ...args)` — runs a template file or a function and returns the captured output as a string.

### Time

`time`, `clock`, `localtime`, `gmtime`, `timelocal`, `timegm`.

### Networking

`iptoarr`, `arrtoip`.

### Debugging

- `sourcepath(depth?, dironly?)` — returns the path of the source file being executed.
- `trace(level)` — enables or disables VM opcode tracing.

### Code loading

`loadstring`, `loadfile`, `call`.
