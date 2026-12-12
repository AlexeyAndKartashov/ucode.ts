**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/benchmarks/README.ru.md)

```sh
$ pnpm build
```

Deploy benchmarks files from `./dist` to your machine with [`ucode`](https://ucode-lang.org/manual/#h-02-installing-8) and [`node.js`](https://nodejs.org/en/download) installed and run benchmarks (or run it locally if you already have `ucode` and `node.js`):

## Results

Benchmarks compare `zoud.ucode` on ucode with Zod on Node.js. They run on an Intel N100 mini PC with OpenWrt 24.10 and Node.js 20.20.2. This is the available x86-64 system closest to a router's power class and runs OpenWrt without virtualization. Although the N100 has four cores, this does not affect the results: ucode and Node.js run these tests on a single thread.

The workload is based on cases from [TypeScript Runtime Type Benchmarks](https://github.com/moltar/typescript-runtime-type-benchmarks). It validates nested objects with missing and extra properties using `z.object()`, `z.strictObject()`, and `z.looseObject()`. Both implementations are bundled with Rolldown using the same settings; the Node.js tests also include Zod's compiled-schema variant. `hyperfine --warmup 5` is used for timing and memory measurements.

- `.safeParse()` validates the entire input and collects all validation issues.
- `.validate()` stops at the first issue.

### 1. Bundle size

The ucode bundle is over **4× smaller** than the JavaScript bundle.

![Bundled benchmark sizes](https://raw.githubusercontent.com/alexeyandkartashov/ucode.ts/master/packages/benchmarks/assets/size.png)

<details>
<summary>Terminal output</summary>

```sh
root@OpenWrt:/benchmarks# ls -laF
drwxr-xr-x 2 root root 4096 Dec 9 16:43 ./
drwxr-xr-x 21 root root 4096 Dec 4 17:11 ../
-rwxr-xr-x 1 root root 233769 Dec 9 16:42 z.js*
-rwxr-xr-x 1 root root 53500 Dec 9 16:42 z.uc*
```

</details>

### 2. One validation pass per process

These measurements include runtime startup.

`zoud.ucode` is **18–19× faster** and uses about **30× less memory** than Zod on Node.js. The `ucode` process completes in about **8 ms** and uses at most **1.4 MiB**.

![Benchmark results for one validation pass](https://raw.githubusercontent.com/alexeyandkartashov/ucode.ts/master/packages/benchmarks/assets/benchmark.png)

<details>
<summary>Terminal output</summary>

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

### 3. Ten validation passes per process

To reduce the effect of startup time, each process performs ten validation passes.

`zoud.ucode` remains **6–8× faster** and uses **30× less memory or more**; ucode stays below **1.5 MiB**.

![Benchmark results for ten validation passes](https://raw.githubusercontent.com/alexeyandkartashov/ucode.ts/master/packages/benchmarks/assets/benchmark10.png)

<details>
<summary>Terminal output</summary>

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
