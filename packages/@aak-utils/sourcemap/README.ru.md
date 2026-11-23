[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@aak-utils/sourcemap/README.md) | **Russian**

# @aak-utils/sourcemap

Утилиты Node.js для работы с файлами карт исходного кода и встроенными картами. Пакет умеет разделять и объединять сгенерированный код с картой, объединять карты и вычислять имя соответствующего файла `.map`.

```sh
npm i @aak-utils/sourcemap
```

```ts
import { getMapFilename, joinContentAndSourcemap, mergeSourceMaps, splitContentAndSourcemap } from '@aak-utils/sourcemap'
```

При создании или объединении карт исходного кода используйте экспортируемые типы вместе с этими функциями.
