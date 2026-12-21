**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/searchfiles/README.ru.md)

# searchfiles

A Node.js CLI for searching files by glob patterns with gitignore-style ignore
rules and optional deletion of matches. It is built on `fast-glob` and is meant
to replace one-off `find`/`rm` chains in scripts.

```sh
npm i -D @aak-utils/searchfiles
pnpm exec searchfiles 'src/**/*.ts'
```

Or run it without installing:

```sh
pnpm dlx --package @aak-utils/searchfiles searchfiles 'src/**/*.ts'
```

The package requires Node.js 24.

## Usage

```sh
searchfiles [patterns..] [options]
```

Patterns are globs relative to `--cwd`. A pattern starting with `!` is added to
the ignore list instead of the search list. At least one pattern is required.

```sh
# Find TypeScript sources but skip declarations and generated code
searchfiles 'src/**/*.ts' '!src/generated/**' --ignore '**/*.d.ts'

# Check what would be deleted
searchfiles 'dist/**' --delete --dry

# Delete build output
searchfiles 'dist/**' --delete

# Feed results to another tool
searchfiles 'src/**/*.ts' --print0 | xargs -0 wc -l
```

Directories are printed with a trailing `/` so they can be told apart from
files. Duplicate matches are removed, symbolic links are not followed, and
dotfiles are included.

## Options

| Option                       | Description                                                                  |
| ---------------------------- | ---------------------------------------------------------------------------- |
| `--ignore <glob>`            | Additional glob of paths to ignore.                                          |
| `--ignore-file <path>`       | File with ignore patterns in `.gitignore` syntax.                            |
| `--no-ignore-defaults`       | Do not ignore `.git`, which is ignored by default.                           |
| `--only-files`               | Return files only, without directories.                                      |
| `--delete`                   | Delete every match.                                                          |
| `--dry`                      | Print matches without deleting them. Only has an effect with `--delete`.     |
| `--cwd <dir>`                | Root directory for patterns. Defaults to the current directory.              |
| `--print-path-style <style>` | `relative` or `absolute`. Defaults to `relative`.                            |
| `--print-path-compat <mode>` | `portable`, `system`, or `posix`. Defaults to `portable`.                    |
| `--print-path-cwd <dir>`     | Root used to build relative output paths. Defaults to the current directory. |
| `--print0`                   | Separate entries with a NUL byte instead of newlines, for `xargs -0`.        |
| `--concurrency <n>`          | Number of concurrent glob operations. Defaults to the CPU count.             |
| `-h`, `--help`               | Show help.                                                                   |
| `--version`                  | Show the version.                                                            |

`.git` is ignored by default; pass `--no-ignore-defaults` to include it.

## Library entry

The package also exposes a root export for tooling that resolves the package,
but it exports no functions. Use it as a CLI, or use `@aak-utils/fs-search`
directly when you need the search API from code.
