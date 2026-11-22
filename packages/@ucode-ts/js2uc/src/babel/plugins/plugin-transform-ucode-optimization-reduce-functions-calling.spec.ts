/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeOptimizationReduceFunctionsCalling } from './plugin-transform-ucode-optimization-reduce-functions-calling.ts'

describe('plugin-transform-ucode-optimization-reduce-functions-calling', () => {
  const plugins = [pluginTransformUcodeOptimizationReduceFunctionsCalling]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should works correctly works with constants and literals', async () => {
    await expect.soft(
      transform(`
const a = 3;
log(type(a));
      `),
    ).resolves.toMatchInlineSnapshot(`
"const a = 3;
log(type(a));"
      `)

    await expect.soft(transform('log(type(3));')).resolves.toBe('log(type(3));')

    await expect.soft(
      transform(`
const a = 1;
log(type(a));
log(type(a));

log(type(1));
log(type(1));
      `),
    ).resolves.toMatchInlineSnapshot(`
"const a = 1;
const _t_a = type(a);
log(_t_a);
log(_t_a);
const _t_n = type(1);
log(_t_n);
log(_t_n);"
      `)

    await expect.soft(
      transform(`
const str = ' str ';
log(trim(str));
log(trim(str));
log(trim(str, ' '));

log(trim(' str '));
log(trim(' str '));
log(trim(' str ', ' '));
      `),
    ).resolves.toMatchInlineSnapshot(`
"const str = ' str ';
const _t_str = trim(str);
log(_t_str);
log(_t_str);
log(trim(str, ' '));
const _t_s = trim(' str ');
log(_t_s);
log(_t_s);
log(trim(' str ', ' '));"
      `)

    await expect.soft(
      transform(`
const { a } = obj;
log(type(a));
log(type(a));

const [b] = arr;
log(type(b));
log(type(b));
      `),
    ).resolves.toMatchInlineSnapshot(`
"const {
  a
} = obj;
const _t_a = type(a);
log(_t_a);
log(_t_a);
const [b] = arr;
const _t_b = type(b);
log(_t_b);
log(_t_b);"
      `)

    await expect.soft(
      transform(`
const b = 2;
const run = () => type(b) + type(b);

const run2 = () => type(true) + type(true);
      `),
    ).resolves.toMatchInlineSnapshot(`
"const b = 2;
const run = () => {
  const _t_b = type(b);
  return _t_b + _t_b;
};
const run2 = () => {
  const _t_b2 = type(true);
  return _t_b2 + _t_b2;
};"
      `)
    await expect.soft(
      transform(`
function testGuard(a) {
  if (!a) return null;
  log(type(a));
  log(type(a));
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"function testGuard(a) {
  if (!a) return null;
  const _t_a = type(a);
  log(_t_a);
  log(_t_a);
}"
      `)

    await expect.soft(
      transform(`
const d = 4;
if (cond) {
  log(type(d));
} else {
  log(type(d));
}

if (cond) {
  log(type(4));
} else {
  log(type(4));
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"const d = 4;
const _t_d = type(d);
if (cond) log(_t_d);else log(_t_d);
const _t_n = type(4);
if (cond) log(_t_n);else log(_t_n);"
      `)

    await expect.soft(
      transform(`
const i = 9;
print(type(i), test(type(i)));

print(type('i'), test(type('i')));
      `),
    ).resolves.toMatchInlineSnapshot(`
"const i = 9;
const _t_i = type(i);
print(_t_i, test(_t_i));
const _t_s = type('i');
print(_t_s, test(_t_s));"
      `)

    await expect.soft(
      transform(`
const j = 10;
const res = cond && type(j) && type(j);

const res2 = cond && type('j') && type('j');
      `),
    ).resolves.toMatchInlineSnapshot(`
"const j = 10;
const _t_j = type(j);
const res = cond && _t_j && _t_j;
const _t_s = type('j');
const res2 = cond && _t_s && _t_s;"
      `)

    await expect.soft(
      transform(`
function processParam(param) {
  log(type(param));
  log(type(param));
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"function processParam(param) {
  const _t_param = type(param);
  log(_t_param);
  log(_t_param);
}"
      `)

    await expect.soft(
      transform(`
target = type(target) + type(target);
const target2 = type(target2) + type(target2);
      `),
    ).resolves.toMatchInlineSnapshot(`
"target = type(target) + type(target);
const target2 = type(target2) + type(target2);"
      `)

    await expect.soft(
      transform(`
const m = 12;
function shadow() {
  const m = 13;
  log(type(m));
  log(type(m));
}
log(type(m));
      `),
    ).resolves.toMatchInlineSnapshot(`
"const m = 12;
function shadow() {
  const m = 13;
  const _t_m = type(m);
  log(_t_m);
  log(_t_m);
}
log(type(m));"
      `)

    await expect.soft(
      transform(`
function isEqual(a, b) {
  if (a === b) return true;
  if ((type(a) === "int" || type(a) === "double") && (type(b) === "int" || type(b) === "double")) {
    return true;
  }
  return false;
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"function isEqual(a, b) {
  if (a === b) return true;
  const _t_a = type(a);
  const _t_b = type(b);
  if ((_t_a === "int" || _t_a === "double") && (_t_b === "int" || _t_b === "double")) return true;
  return false;
}"
      `)

    await expect.soft(
      transform(`
const y = 11;
if (condition) {
  type(y);
  type(y);
} else {
  type(y);
}

if (condition) {
  type(1);
  type(1);
} else {
  type(1);
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"const y = 11;
const _t_y = type(y);
if (condition) {
  _t_y;
  _t_y;
} else _t_y;
const _t_n = type(1);
if (condition) {
  _t_n;
  _t_n;
} else _t_n;"
      `)

    await expect.soft(
      transform(`
const z = 12;
{
  type(z);
  const zxc = 321;
  print(\`\${zxc}\`);
}
{
  type(z);
}

{
  type(false);
  print(\`\${false}\`);
}
{
  type(false);
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"const z = 12;
const _t_z = type(z);
{
  _t_z;
  const zxc = 321;
  print(\`\${zxc}\`);
}
{
  _t_z;
}
const _t_b = type(false);
{
  _t_b;
  print(\`\${false}\`);
}
{
  _t_b;
}"
      `)

    await expect.soft(
      transform(`
const b = "key";
const obj = {
  [b]: type(b),
  nested: type(b)
};
const obj2 = {
  [b]: type(1),
  nested: type(1)
};
      `),
    ).resolves.toMatchInlineSnapshot(`
"const b = "key";
const _t_b = type(b);
const obj = {
  [b]: _t_b,
  nested: _t_b
};
const _t_n = type(1);
const obj2 = {
  [b]: _t_n,
  nested: _t_n
};"
    `)

    await expect.soft(
      transform(`
const n = 40;
((x) => {
  print(type(n));
  print(type(n));
})(1);

((x) => {
  print(type(40));
  print(type(40));
})(1);
      `),
    ).resolves.toMatchInlineSnapshot(`
"const n = 40;
(x => {
  const _t_n2 = type(n);
  print(_t_n2);
  print(_t_n2);
})(1);
(x => {
  const _t_n = type(40);
  print(_t_n);
  print(_t_n);
})(1);"
      `)

    await expect.soft(
      transform(`
const n = 40;
((x) => {
  print(type(n));
  print(type(n));
})(1);
print(type(n));

((x) => {
  print(type(40));
  print(type(40));
})(1);
print(type(40));
      `),
    ).resolves.toMatchInlineSnapshot(`
"const n = 40;
const _t_n2 = type(n);
(x => {
  print(_t_n2);
  print(_t_n2);
})(1);
print(_t_n2);
const _t_n = type(40);
(x => {
  print(_t_n);
  print(_t_n);
})(1);
print(_t_n);"
    `)
  })

  it(`should works don't touch non-constant variables`, async () => {
    await expect.soft(
      transform(`
let nonConst = 10;
print(type(nonConst));
nonConst = 20;
print(type(nonConst));
      `),
    ).resolves.toMatchInlineSnapshot(`
"let nonConst = 10;
print(type(nonConst));
nonConst = 20;
print(type(nonConst));"
      `)

    await expect.soft(
      transform(`
let mutatedInPlace = 5;
mutatedInPlace = type(mutatedInPlace) + type(mutatedInPlace);
      `),
    ).resolves.toMatchInlineSnapshot(`
"let mutatedInPlace = 5;
mutatedInPlace = type(mutatedInPlace) + type(mutatedInPlace);"
      `)
  })

  it(`should works with optional calls`, async () => {
    await expect.soft(
      transform(`
const s = 'str';
print(type?.(s));
print(type(s));

print(type?.('c'));
print(type('c'));
      `),
    ).resolves.toMatchInlineSnapshot(`
"const s = 'str';
const _t_s = type?.(s);
print(_t_s);
print(_t_s);
const _t_s2 = type?.('c');
print(_t_s2);
print(_t_s2);"
      `)
  })

  it(`should don't touch global variables`, async () => {
    await expect.soft(
      transform(`
print(type(globalUnannouncedVar));
print(type(globalUnannouncedVar));
      `),
    ).resolves.toMatchInlineSnapshot(`
"print(type(globalUnannouncedVar));
print(type(globalUnannouncedVar));"
    `)
  })

  it(`should convert expression (one-line) body to block`, async () => {
    await expect.soft(
      transform(`
const e = 5;
if (cond) log(type(e) + type(e));

if (cond) log(type(5) + type(5));
        `),
    ).resolves.toMatchInlineSnapshot(`
"const e = 5;
if (cond) {
  const _t_e = type(e);
  log(_t_e + _t_e);
}
if (cond) {
  const _t_n = type(5);
  log(_t_n + _t_n);
}"
      `)

    await expect.soft(
      transform(`
const processArr = (item) => type(item) === type(item);
      `),
    ).resolves.toMatchInlineSnapshot(`
"const processArr = item => {
  const _t_item = type(item);
  return _t_item === _t_item;
};"
    `)
  })

  it(`should hoist declaration out of loops`, async () => {
    await expect.soft(
      transform(`
const f = 6;
log(type(f));
while (cond) {
  log(type(f));
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"const f = 6;
const _t_f = type(f);
log(_t_f);
while (cond) log(_t_f);"
      `)

    await expect.soft(
      transform(`
const f = 6;
while (cond) (log(type(f)), log(type(f)))
      `),
    ).resolves.toMatchInlineSnapshot(`
"const f = 6;
const _t_f = type(f);
while (cond) (log(_t_f), log(_t_f));"
      `)

    await expect.soft(
      transform(`
const g = 7;
for (let i = 0; i < 10; i++) {
  log(type(g) + type(g));
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"const g = 7;
const _t_g = type(g);
for (let i = 0; i < 10; i++) log(_t_g + _t_g);"
      `)

    await expect.soft(
      transform(`
const g = 7;
for (let i = 0; i < 10; i++) {
  for (let j = 0; j < 10; i++) {
    log(type(g) + type(g));
  }
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"const g = 7;
const _t_g = type(g);
for (let i = 0; i < 10; i++) for (let j = 0; j < 10; i++) log(_t_g + _t_g);"
      `)

    await expect.soft(
      transform(`
for (let i = 0; i < 10; i++) {
  const g = 7;
  for (let j = 0; j < 10; i++) {
    log(type(g) + type(g) + type(i) + type(j));
  }
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"for (let i = 0; i < 10; i++) {
  const g = 7;
  const _t_g = type(g);
  for (let j = 0; j < 10; i++) log(_t_g + _t_g + type(i) + type(j));
}"
      `)

    await expect.soft(
      transform(`
const h = 8;
while (true) {
  log(type(h) > type(h));
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"const h = 8;
const _t_h = type(h);
while (true) log(_t_h > _t_h);"
      `)

    await expect.soft(
      transform(`
const h = 8;
while (type(h) > type(h)) {
  log(1);
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"const h = 8;
const _t_h = type(h);
while (_t_h > _t_h) log(1);"
      `)
  })
})
