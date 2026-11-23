[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-utils/cli-yargs/README.md) | **Russian**

# @aak-utils/cli-yargs

Составные хэлперы для добавления распространённых параметров в парсер командной строки `yargs`: исключения для glob, рабочий каталог, параллелизм и форматирование выводимых путей.

```sh
npm i @aak-utils/cli-yargs yargs
```

```ts
import { useYargsCwd, useYargsGlobIgnore, useYargsPrintPath } from '@aak-utils/cli-yargs'
import yargs from 'yargs'

const cli = useYargsPrintPath(useYargsGlobIgnore(useYargsCwd(yargs())))
```

Каждый хэлпер `useYargs...` добавляет соответствующие параметры экземпляру yargs и расширяет выводимый из него тип аргументов. `yargsPrintPathFormat` и `yargsPrint0Log` предоставляют средства форматирования вывода команд.
