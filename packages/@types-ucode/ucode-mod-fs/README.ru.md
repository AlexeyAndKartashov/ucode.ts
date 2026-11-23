[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-fs/README.md) | **Russian**

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-fs`

Объявления типов для модуля ucode `fs`. Он предоставляет дескрипторы файлов, каталогов и процессов, метаданные файловой системы, а также операции с файлами и путями.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-fs
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-fs`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { open, readfile } from 'fs'

const content = readfile('/etc/hostname')
const file = open('/tmp/example.txt', 'w')
file?.write('hello')
file?.close()
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-fs`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode-ts#readme).

## API

### Дескрипторы

`stdin`, `stdout`, `stderr`, `popen`, `open`, `fdopen`, `opendir`.

- `IFsFile` — `read`, `write`, `seek`, `tell`, `truncate`, `flush`, `lock`, `ioctl`, `fileno`, `isatty`, `close`.
- `IFsDir` — `read`, `tell`, `seek`, `close`.
- `IFsProc` — операции с потоками процесса, запущенного через `popen`: `read`, `write`, `flush`, `fileno`, `close`.

### Метаданные

`stat`, `lstat`, `statvfs`, `readlink`, `realpath`, `access`, `readfile`, `writefile`, `dirname`, `basename`, `lsdir`, `glob`.

### Операции

`mkdir`, `rmdir`, `symlink`, `unlink`, `rename`, `chmod`, `chown`, `getcwd`, `chdir`, `mkdtemp`, `mkstemp`, `pipe`, `dup2`.

`error()` возвращает последнюю ошибку. Константы `IOC_DIR_*` задают направление операции `ioctl()`.
