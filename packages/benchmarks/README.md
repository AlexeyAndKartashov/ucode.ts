```sh
$ pnpm build
$ cd ./dist
```

Deploy benchmarks files to your machine with [`ucode`](https://ucode-lang.org/manual/#h-02-installing-8) and [`node.js`](https://nodejs.org/en/download) installed and run benchmarks (or run it locally if you already have `ucode` and `node.js`):

```sh
$ hyperfine --warmup 3 \
  './z.uc --runs 10' \
  './z.js --runs 10' \
  './z.js --runs 10 --compile 1'
```
