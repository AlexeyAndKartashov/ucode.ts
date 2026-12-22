/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { babelUc } from '@ucode-ts/js2uc'
import { describe, expect, it } from 'vitest'
import { babelPluginTransformRolldownPreventEvaluateAndInliningNumberLiteral } from './babel-plugin-transform-rolldown-prevent-evaluate-and-inlining-number-literal.ts'

describe('transform-rolldown-prevent-evaluate-and-inlining-number-literal', () => {
  const transformPrevent = async (str: string) =>
    (await babelUc(str, { plugins: [babelPluginTransformRolldownPreventEvaluateAndInliningNumberLiteral.prevent] }))?.code
  const transformRollback = async (str: string) =>
    (await babelUc(str, { plugins: [babelPluginTransformRolldownPreventEvaluateAndInliningNumberLiteral.rollback] }))?.code

  const transforms: ReadonlyArray<[source: string, target: string]> = [
    ['const x = 0;', 'const x = 0;'],
    [
      `
function isInfinite(arg) {
  return arg === 1e400 || arg === -1e400;
}
      `,
      `
function isInfinite(arg) {
  return arg === 1e400 || arg === -1e400;
}
      `,
    ],
    [
      `
const x = -1;
      `,
      `
let _z = 0;
_z++;
_z--;
const x = -(1 + _z);
      `,
    ],
    [
      `
const x = 1;
print(x + 3);
      `,
      `
let _z = 0;
_z++;
_z--;
const x = 1 + _z;
print(x + 3);
      `,
    ],
    [
      `
const x = 0.0;
print(x);
      `,
      `
let _z = 0;
_z++;
_z--;
const _nD = +(_z || '0.0');
const x = _nD;
print(x);
      `,
    ],
    [
      `
const x = -1.0;
print(x);
      `,
      `
let _z = 0;
_z++;
_z--;
const _nD = +(_z || '1.0');
const x = -_nD;
print(x);
      `,
    ],
    [
      `
const x = -1n;
print(x);
      `,
      `
const x = -1n;
print(x);
      `,
    ],
    [
      `
const x = 0xffffffffffffffff;
print(x);
      `,
      `
let _z = 0;
_z++;
_z--;
const _nD = +(_z || '0xffffffffffffffff');
const x = _nD;
print(x);
      `,
    ],
    [
      `
print(5 + 3);
      `,
      `
let _z = 0;
_z++;
_z--;
print(5 + _z + 3);
      `,
    ],
    [
      `
print(-(+5) + 0.00);
      `,
      `
let _z = 0;
_z++;
_z--;
const _nD = +(_z || '0.00');
print(-(+5) + _nD);
      `,
    ],
    [
      `
print(-+5 + 0.00);
      `,
      `
let _z = 0;
_z++;
_z--;
const _nD = +(_z || '0.00');
print(-+5 + _nD);
      `,
    ],
    [
      `
print(-5 + -(+(-1.00)));
      `,
      `
let _z = 0;
_z++;
_z--;
const _nD = +(_z || '1.00');
print(-5 + -(+(-_nD)));
      `,
    ],
    [
      `
print(5 + -(-(+(-1.0))));
      `,
      `
let _z = 0;
_z++;
_z--;
const _nD = +(_z || '1.0');
print(5 + -(-(+(-_nD))));
      `,
    ],
    [
      `
print(-(-(+(-1.0))) * -5 + 1.0);
      `,
      `
let _z = 0;
_z++;
_z--;
const _nD = +(_z || '1.0');
print(-(-(+(-_nD))) * -5 + _nD);
      `,
    ],
    [
      `
print(-(-(+(-1.0))) * (-5 + 1.0));
      `,
      `
let _z = 0;
_z++;
_z--;
const _nD = +(_z || '1.0');
print(-(-(+(-_nD))) * (-5 + _nD));
      `,
    ],
  ]

  it('should works correctly', async () => {
    for (const [source, target] of transforms) {
      await expect.soft(transformPrevent(source.trim())).resolves.toBe(target.trim())
      await expect.soft(transformRollback(target.trim())).resolves.toBe(source.trim())
    }

    // vars with zero
    await expect.soft(transformRollback(`let z = 0; z++; z--;`)).resolves.toMatchInlineSnapshot(`""`)
    await expect.soft(transformRollback(`let z = 0; z++;`)).resolves.toMatchInlineSnapshot(`
      "let z = 0;
      z++;"
    `)

    // garbage
    await expect.soft(transformRollback(`+(1 - 3); function f() { +(1 - 3); }`)).resolves.toMatchInlineSnapshot(`
      "function f() {
        +(1 - 3);
      }"
    `)

    await expect
      .soft(
        transformRollback(
          `
let z = 0; z++; z--;
let z2 = 0; z2++; z2--;
let z3 = 0;
const x = -(5 + z);
        `.trim(),
        ),
      )
      .resolves.toBe(
        `
let z3 = 0;
const x = -5;
        `.trim(),
      )
  })
})
