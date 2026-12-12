[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/benchmarks/README.md) | **Russian**

```sh
$ pnpm build
```

Скопируйте файлы бенчмарков на компьютер, где установлены [`ucode`](https://ucode-lang.org/manual/#h-02-installing-8) и [`node.js`](https://nodejs.org/en/download), и запустите измерения. Если обе среды уже установлены локально, бенчмарки можно выполнить на этой же машине.

## Результаты

Сравниваются `zoud.ucode` на ucode и Zod на Node.js. Замеры проведены на мини-ПК с Intel N100 под OpenWrt 24.10 и Node.js 20.20.2. Это доступная x86-64-система, наиболее близкая по энергопотреблению к роутеру; OpenWrt установлен без виртуализации. Четыре ядра N100 не влияют на результаты: ucode и Node.js выполняют эти тесты в одном потоке.

Тестовые кейсы взяты из репозитория [TypeScript Runtime Type Benchmarks](https://github.com/moltar/typescript-runtime-type-benchmarks). Проверяются вложенные объекты с отсутствующими и лишними свойствами с помощью `z.object()`, `z.strictObject()` и `z.looseObject()`. Обе реализации собраны Rolldown с одинаковыми настройками; для Node.js также проверяется Zod с предварительно скомпилированными схемами - `z.compile()`. Для измерения времени и памяти используется `hyperfine --warmup 5`.

- `.safeParse()` проверяет все данные и собирает все ошибки.
- `.validate()` останавливается на первой ошибке.

### 1. Размер бандла

Бандл для ucode **в 4+ раза меньше** JavaScript-бандла.

![Размер бандлов бенчмарков](https://raw.githubusercontent.com/alexeyandkartashov/ucode.ts/master/packages/benchmarks/assets/size.png)

<details>
<summary>Вывод терминала</summary>

```sh
root@OpenWrt:/benchmarks# ls -laF
drwxr-xr-x 2 root root 4096 Dec 9 16:43 ./
drwxr-xr-x 21 root root 4096 Dec 4 17:11 ../
-rwxr-xr-x 1 root root 233769 Dec 9 16:42 z.js*
-rwxr-xr-x 1 root root 53500 Dec 9 16:42 z.uc*
```

</details>

### 2. Один проход валидации на запуск

Эти замеры учитывают запуск runtime-а.

`zoud.ucode` работает **в 18–19 раз быстрее** Zod на Node.js и потребляет примерно **в 30 раз меньше памяти**. Процесс `ucode` завершается примерно за **8 мс** и использует не более **1,4 МиБ**.

![Результаты одного прохода валидации](https://raw.githubusercontent.com/alexeyandkartashov/ucode.ts/master/packages/benchmarks/assets/benchmark.png)

<details>
<summary>Вывод терминала</summary>

```sh
root@OpenWrt:/benchmarks# hyperfine --warmup 5 './z.uc --only parse' './z.js --only parse' './z.js --only parse --compile 1'
Benchmark 1: ./z.uc --only parse (376 runs)
                mean     ±       σ          min     …     max
  Wall Time      8.4 ms  ±     0.3 ms       7.9 ms  …     9.2 ms
  Memory         1.4 MiB ±     0.0 MiB      1.4 MiB …     1.4 MiB

Benchmark 2: ./z.js --only parse (19 runs)
                mean     ±       σ          min     …     max
  Wall Time    155.7 ms  ±     2.4 ms     152.9 ms  …   161.3 ms         +1743.5%  (18.4x slower)
  Memory        41.6 MiB ±     0.1 MiB     41.5 MiB …    41.8 MiB        +2928.2%  (30.3x more)

Benchmark 3: ./z.js --only parse --compile 1 (18 runs)
                mean     ±       σ          min     …     max
  Wall Time    160.4 ms  ±     2.7 ms     157.0 ms  …   168.3 ms         +1798.6%  (19.0x slower)
  Memory        41.7 MiB ±     0.1 MiB     41.4 MiB …    41.9 MiB        +2935.2%  (30.4x more)

root@OpenWrt:/benchmarks# hyperfine --warmup 5 './z.uc --only validate' './z.js --only validate' './z.js --only validate --compile 1'
Benchmark 1: ./z.uc --only validate (393 runs)
                mean     ±       σ          min     …     max
  Wall Time      8.1 ms  ±     0.3 ms       7.6 ms  …     8.6 ms
  Memory         1.4 MiB ±     0.0 MiB      1.4 MiB …     1.4 MiB

Benchmark 2: ./z.js --only validate (19 runs)
                mean     ±       σ          min     …     max
  Wall Time    156.6 ms  ±     3.5 ms     153.7 ms  …   164.6 ms         +1823.6%  (19.2x slower)
  Memory        41.6 MiB ±     0.1 MiB     41.4 MiB …    41.9 MiB        +2927.3%  (30.3x more)

Benchmark 3: ./z.js --only validate --compile 1 (19 runs)
                mean     ±       σ          min     …     max
  Wall Time    155.1 ms  ±     3.2 ms     152.0 ms  …   163.1 ms         +1805.0%  (19.1x slower)
  Memory        41.5 MiB ±     0.1 MiB     41.3 MiB …    41.7 MiB        +2921.7%  (30.2x more)
```

</details>

### 3. 10 проходов валидации на запуск

Чтобы снизить влияние времени запуска, каждый процесс выполняет 10 проходов валидации.

`zoud.ucode` по-прежнему работает **в 6–8 раз быстрее** и потребляет **в 30+ раз меньше памяти** и укладывается в **1,5 МиБ**.

![Результаты десяти проходов валидации](https://raw.githubusercontent.com/alexeyandkartashov/ucode.ts/master/packages/benchmarks/assets/benchmark10.png)

<details>
<summary>Вывод терминала</summary>

```sh
root@OpenWrt:/benchmarks# hyperfine --warmup 5 './z.uc --only parse --runs 10' './z.js --only parse --runs 10' './z.js --only parse --runs 10 --compile 1'
Benchmark 1: ./z.uc --only parse --runs 10 (127 runs)
                mean     ±       σ          min     …     max
  Wall Time     24.7 ms  ±     0.7 ms      23.4 ms  …    27.2 ms
  Memory         1.4 MiB ±     0.0 MiB      1.4 MiB …     1.4 MiB

Benchmark 2: ./z.js --only parse --runs 10 (18 runs)
                mean     ±       σ          min     …     max
  Wall Time    159.3 ms  ±     3.3 ms     155.8 ms  …   168.5 ms          +544.9%  (6.4x slower)
  Memory        41.8 MiB ±     0.1 MiB     41.5 MiB …    42.1 MiB        +2941.4%  (30.4x more)

Benchmark 3: ./z.js --only parse --runs 10 --compile 1 (18 runs)
                mean     ±       σ          min     …     max
  Wall Time    164.8 ms  ±     5.4 ms     160.6 ms  …   181.2 ms          +567.0%  (6.7x slower)
  Memory        42.0 MiB ±     0.1 MiB     41.8 MiB …    42.2 MiB        +2957.1%  (30.6x more)

root@OpenWrt:/benchmarks# hyperfine --warmup 5 './z.uc --only validate --runs 10' './z.js --only validate --runs 10' './z.js --only validate --runs 10 --compile 1'
Benchmark 1: ./z.uc --only validate --runs 10 (141 runs)
                mean     ±       σ          min     …     max
  Wall Time     21.3 ms  ±     0.7 ms      20.2 ms  …    22.5 ms
  Memory         1.2 MiB ±     0.0 MiB      1.2 MiB …     1.2 MiB

Benchmark 2: ./z.js --only validate --runs 10 (19 runs)
                mean     ±       σ          min     …     max
  Wall Time    160.4 ms  ±     4.1 ms     155.9 ms  …   168.1 ms          +652.9%  (7.5x slower)
  Memory        41.8 MiB ±     0.1 MiB     41.5 MiB …    41.9 MiB        +3240.0%  (33.4x more)

Benchmark 3: ./z.js --only validate --runs 10 --compile 1 (19 runs)
                mean     ±       σ          min     …     max
  Wall Time    157.5 ms  ±     4.5 ms     152.6 ms  …   165.8 ms          +639.5%  (7.4x slower)
  Memory        41.5 MiB ±     0.1 MiB     41.3 MiB …    41.7 MiB        +3221.7%  (33.2x more)
```

</details>
