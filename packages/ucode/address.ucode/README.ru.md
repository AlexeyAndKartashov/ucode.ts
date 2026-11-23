[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/ucode/address.ucode/README.md) | **Russian**

# `address.ucode`

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

Утилиты для адресов и URL в рантайме **[ucode](https://ucode.mein.io/)**. Пакет разбирает и проверяет IP-адреса, префиксы, CIDR, диапазоны портов, имена хостов и адреса сокетов; он также предоставляет сравнение адресов и хэлперы для URL и `URLSearchParams`.

## Важно: исходный код ещё не является кодом ucode

Исходники этого пакета написаны на JavaScript/TypeScript с расчётом на ucode; их нельзя запускать в ucode напрямую. Преобразуйте их с помощью [`js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/js2uc/README.ru.md) или [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/rolldown-plugin-js2uc/README.ru.md). Рекомендуется плагин: он уже интегрирован и настроен в [`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/@ucode-ts/rolldown/README.ru.md).

```sh
npm i address.ucode
```

```ts
import { newURL, parseCidr, parseIp } from 'address.ucode'

const address = parseIp('192.0.2.10')
const url = newURL('https://example.com/path')
```

Для проверки исходных значений используйте экспортируемые брендированные типы и предикаты. Пакет рассчитан на ucode и не заменяет сетевые API Node.js.

## Публичный API

Точка входа пакета экспортирует перечисленные ниже функции и типы. Где это применимо, парсеры принимают строку или соответствующее представление в виде массива. При некорректном вводе они возвращают `null`; функции `is*` являются предикатами типов. Предикаты с окончанием `Like` проверяют форму значения и могут быть менее строгими, чем соответствующий парсер. Это быстрые проверки для сужения типа уже проверенных данных без повторного разбора:

```ts
// `str` is an IP value that has already been validated.
if (isIp6Like(str)) {
  // str is an IPv6 address
} else {
  // str is an IPv4 address
}
```

Брендированные типы различают проверенные значения при проверке типов, не меняя их представление во время выполнения.

Точка входа также экспортирует вспомогательные типы, объявленные рядом с API: типы `*Example` описывают примеры литеральных форм, `*Raw` — непроверенный ввод, `*Like` — ввод с проверенной формой, а типы `*Base` и `__*` используются при составлении брендированных типов. Вспомогательные типы результатов разбора и преобразования представлений, например `ParseIp` и `Arr2Cidr`, позволяют TypeScript выводить более конкретные типы для литеральных аргументов.

### IP-адреса

**Функции**

- `parseIp(value)` проверяет и канонизирует строковый IP-адрес или массив байтов, сохраняя исходное представление. `isIp4Like` и `isIp6Like` проверяют только форму; для проверки корректности адреса используйте `parseIp` или `isIp`.
- `getIpArr(value)` возвращает массив байтов IP-адреса, при необходимости преобразуя строку.
- `isIp`, `isIp4Like`, `isIp6Like` и `isIpLike` проверяют IP-адрес в строковой форме или в виде массива. `isIpArr`, `isIp4Arr` и `isIp6Arr` проверяют форму и содержимое массива байтов.
- `isIpStart` и `isIpEnd` распознают адрес, состоящий из одних нулей или одних `255`, для обеих версий IP.
- `ip4ToNum`, `numToIp4` и `numToIp4Arr` преобразуют IPv4-адрес в беззнаковое 32-битное число и обратно. `isUint32Contiguous` проверяет, что единичные биты в 32-битном числе идут подряд.
- `isIpNetmaskLike`, `isIpNetmask` и `parseIpNetmask` распознают маски IPv4; `isIpNetmaskAny` и `isIpNetmaskHost` проверяют маски из одних нулей и из одних единиц.
- `isIp4RFC1918`, `isIp4RFC3927`, `isIp4Loopback` и `isIp4Multicast` распознают соответствующие диапазоны IPv4. `isIp6LinkLocal` и `isIp6Ula` распознают локальные для канала и уникальные локальные адреса IPv6.

**Типы и константы**

- `ParseIp` описывает тип результата `parseIp`.
- `Ip4RFC1918` / `Ip4RFC1918Arr`, `Ip4RFC3927` / `Ip4RFC3927Arr`, `Ip4Loopback` / `Ip4LoopbackArr`, `Ip4Multicast` / `Ip4MulticastArr`, `Ip6LinkLocal` / `Ip6LinkLocalArr` и `Ip6Ula` / `Ip6UlaArr` — брендированные типы, к которым сужают тип соответствующие предикаты.
- `ParseNetmask` описывает тип результата `parseIpNetmask`.
- `IP4_ARR_LENGTH`, `IP6_ARR_LENGTH`, `IP4_START`, `IP4_START_ARR`, `IP4_END`, `IP4_END_ARR`, `IP6_START`, `IP6_START_ARR`, `IP6_END`, `IP6_END_ARR`, `IP4_MIN_NUM` и `IP4_MAX_NUM` задают размеры адресов и граничные значения.

### Префиксы и маски подсети

- `parseIpPrefix(value, ipVersion?)` разбирает префикс, при необходимости ограничивая версию IPv4 (`4`) или IPv6 (`6`). `isIpPrefix`, `isIp4Prefix` и `isIp6Prefix` проверяют префиксы; `isIpPrefixLike` проверяет форму входного значения. Предикаты `isIpPrefixMin`, `isIp4PrefixMax` и `isIp6PrefixMax` проверяют граничные значения.
- `prefix2netmaskNum` преобразует длину префикса IPv4 в числовую маску; `prefix2netmask` — в десятичную запись с точками. `netmask2prefix` преобразует непрерывную маску IPv4 (строку, массив или число) обратно в префикс.
- Типы: `IpPrefix`, `Ip4Prefix`, `Ip6Prefix`, `IpPrefixMin`, `Ip4PrefixMax`, `Ip6PrefixMax`, `IpPrefixBase`, `IpPrefixLike`, `IpPrefixRaw`, `ParseIpPrefix`, `Prefix2Netmask` и `Netmask2Prefix`.
- Константы: `IP_PREFIX_MIN`, `IP4_PREFIX_MAX` и `IP6_PREFIX_MAX`.

### Диапазоны IP-адресов

- `parseIpRange(value)` разбирает и нормализует диапазон IP-адресов. `ipRange2arr` и `arr2ipRange` преобразуют строку `start-end` в пару массивов адресов и обратно; передайте `normalize: true`, чтобы поменять местами границы, если они заданы в обратном порядке.
- `isIpRange`, `isIp4RangeLike` и `isIp6RangeLike` проверяют диапазоны. `isIpInRange(ip, range)` проверяет, входит ли адрес в диапазон включительно.
- Типы: `IpRange`, `Ip4Range`, `Ip6Range`, `IpRangeArr`, `Ip4RangeArr`, `Ip6RangeArr`, соответствующие формы входных данных `*Raw` и `*Like`, а также условные типы преобразования `ParseIpRange`, `IpRange2Arr` и `Arr2IpRange`.

### Порты и диапазоны портов

- `parsePort(value)` разбирает целое число или строку из цифр в диапазоне 0–65535. `isPort`, `isPortSystem`, `isPortUser` и `isPortDynamic` проверяют порт либо системный диапазон (0–1023), пользовательский (1024–49151) или динамический (49152–65535).
- `parsePortRange(value)` разбирает диапазон портов. `portRange2arr` и `arr2PortRange` преобразуют строку `start-end` в пару чисел и обратно; параметр `normalize: true` разрешает переставить границы, заданные в обратном порядке. `isPortRange` проверяет обе формы представления.
- Типы: `Port`, `PortSystem`, `PortUser`, `PortDynamic`, `PortBase`, `PortRaw`, `ParsePort`, `PortRange`, `PortRangeArr`, `PortRangeRaw`, `PortRangeArrRaw`, `ParsePortRange`, `PortRange2Arr` и `Arr2PortRange`.
- Константы: `PORT_MIN`, `PORT_MAX`, `PORT_SYSTEM_MIN`, `PORT_SYSTEM_MAX`, `PORT_USER_MIN`, `PORT_USER_MAX`, `PORT_DYNAMIC_MIN` и `PORT_DYNAMIC_MAX`.

### Имена хостов и адреса сокетов

- `isHostname(value)` проверяет имя хоста, включая ограничения DNS на метки и длину.
- `parseHostnamePort(value)` разбирает строку `hostname:port`. `hostnamePort2arr` и `arr2hostnamePort` преобразуют строку в `[hostname, port]` и обратно; `isHostnamePort` проверяет обе формы.
- `parseSockAddr(value)` разбирает адрес сокета IPv4 в виде `address:port` или IPv6 в виде `[address]:port`. `sockAddr2arr` и `arr2sockAddr` преобразуют текст в `[массив байтов IP, порт]` и обратно. `isSockAddr`, `isSockAddr4Like`, `isSockAddr6Like` и `isSockAddrAny` проверяют адрес сокета, семейство адресов или неопределённый адрес (состоящий из нулей).
- Типы: `Hostname`, `HostnameRaw`, `HostnamePort`, `HostnamePortArr`, `HostnamePortRaw`, `HostnamePortArrRaw`, `ParseHostnamePort`, `HostnamePort2Arr`, `Arr2HostnamePort`, `SockAddr`, `SockAddr4`, `SockAddr6`, `SockAddrAny`, `SockAddr4Any`, `SockAddr6Any`, `SockAddrArr`, `SockAddr4Arr`, `SockAddr6Arr`, `SockAddrAnyArr`, `SockAddr4AnyArr`, `SockAddr6AnyArr`, соответствующие формы `*Raw` и `*Like`, а также `ParseSockAddr`, `SockAddr2Arr` и `Arr2SockAddr`.

### Сети CIDR

- `parseCidr(value)` разбирает строку CIDR или кортеж. `cidr2arr` и `arr2cidr` преобразуют строковую и кортежную формы; `getCidrArr` возвращает кортеж. Для IPv4 можно использовать префикс или маску с точечной записью; для IPv6 используется префикс.
- `isCidr`, `isCidrMaskLike`, `isCidrPrefixLike`, `isCidr4Like` и `isCidr6Like` проверяют сеть CIDR, форму или версию. `getCidrRange` возвращает включительный диапазон адресов сети. `isCidrHost`, `isCidrNet`, `isCidrNetHost` и `isCidrNetDefault` распознают CIDR узла, сети, сеть с маской размера хоста и сеть по умолчанию.
- Типы: `Cidr`, `Cidr4`, `Cidr6`, `CidrMask`, `CidrPrefix`, `Cidr4Prefix`, `Cidr6Prefix` и их кортежные формы `*Arr`. Семейства `CidrHost`, `CidrNet`, `CidrNetHost` и `CidrNetDefault` (также в вариантах `*Arr`) описывают соответствующие роли CIDR. `CidrMaskHost`, `CidrMaskNet`, `CidrMaskNetHost`, `CidrMaskNetDefault` и соответствующие формы `*Arr` задают варианты для масок IPv4. `Cidr4PrefixHost`, `Cidr6PrefixHost`, `Cidr4PrefixNet`, `Cidr6PrefixNet`, `Cidr4PrefixNetHost`, `Cidr6PrefixNetHost`, `Cidr4PrefixNetDefault`, `Cidr6PrefixNetDefault` и их формы `*Arr` — варианты для префиксов. `CidrRaw`, `Cidr4Raw`, `Cidr6Raw`, `CidrMaskRaw`, `CidrPrefixRaw`, `Cidr4PrefixRaw`, `Cidr6PrefixRaw`, `CidrArrRaw`, `ParseCidr`, `Cidr2Arr` и `Arr2Cidr` описывают входные данные и преобразования.

### Вычисления для CIDR

- `disassembleCidr(cidr)` возвращает вычисленные сведения о сети. Результат имеет тип `DisassembledCidr4` или `DisassembledCidr6` (либо соответствующий тип `DisassembledCidr4Arr` / `DisassembledCidr6Arr`, если передан массив). Для IPv4 результат содержит маску подсети, wildcard-маску, адрес сети, широковещательный адрес, количество адресов и первый/последний доступные адреса. Для IPv6 — адрес сети, адреса multicast, количество адресов и первый/последний адреса.
- `calculateCidr4Pool(cidr, offset, limit)` вычисляет ограниченный пул адресов IPv4 и добавляет его `start` и `end` к результату разбора сети.
- `isCidrSubset(a, b)` проверяет, входит ли одна сеть в другую; `isCidrContainsIp(cidr, ip)` проверяет, содержит ли сеть IP-адрес.
- Типы: `DisassembledCidr`, `DisassembledCidr4`, `DisassembledCidr6`, `DisassembledCidrArr`, `DisassembledCidr4Arr`, `DisassembledCidr6Arr`, `Cidr4Pool` и `Cidr4PoolArr`.

### Сравнение IP и обратный DNS

- `compareIps(a, b)` сравнивает адреса одной версии IP и возвращает `-1`, `0` или `1`; для несовместимых аргументов возвращается `null`.
- `getIpPtr(ip)` возвращает имя обратного DNS (`in-addr.arpa` для IPv4, `ip6.arpa` для IPv6) либо `null` при неверном вводе.

### URL и параметры запроса

- `newURL(url, base?)` создаёт URL, разрешая относительный адрес относительно необязательного `base`; при некорректном значении выбрасывает исключение. `isURL` проверяет, является ли значение объектом URL. `URL.canParse(url, base?)` проверяет возможность создания URL, а `URL.parse(url, base?)` возвращает объект URL или `null`.
- Экземпляр `URL` предоставляет свойства `protocol`, `username`, `password`, `hostname`, `port`, `host`, `pathname`, `search`, `hash`, `origin`, `href` и `searchParams`. Методы `setProtocol`, `setUsername`, `setPassword`, `setHostname`, `setPort`, `setHost`, `setPathname`, `setSearch`, `setHash` и `setHref` обновляют компоненты и возвращают экземпляр. Методы `toString()`, `tostring()` и `toJSON()` сериализуют его.
- `newURLSearchParams(init?)` создаёт параметры запроса из строки запроса, пар `[key, value]`, объекта или другого `URLSearchParams`. Интерфейс `URLSearchParams` предоставляет `append`, `delete`, `get`, `getAll`, `has`, `set` и `sort`, а также `size`, `value`, `entries`, `keys`, `values`, `forEach` и `toString()` / `tostring()`.
- `encodeURI`, `decodeURI`, `encodeURIComponent` и `decodeURIComponent` кодируют и декодируют URI и его компоненты. `isUrl(value)` проверяет, можно ли разобрать строку как URL.
- Типы: `URL`, `URLSearchParams` и брендированный тип `Url`.
