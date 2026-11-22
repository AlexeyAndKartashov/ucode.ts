/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeAdvancedImportStripScriptsExtname } from './plugin-transform-ucode-advanced-import-strip-scripts-extname.ts'

describe('plugin-transform-ucode-advanced-import-strip-scripts-extname', () => {
  const plugins = [pluginTransformUcodeAdvancedImportStripScriptsExtname]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should not change default extentions', async () => {
    await expect.soft(
      transform(`
      import a from 'a';
      import b from 'b.uc';
      import c from 'c.ucode';
    `),
    ).resolves.toMatchInlineSnapshot(`
      "import a from 'a';
      import b from 'b.uc';
      import c from 'c.ucode';"
    `)

    await expect.soft(
      transform(`
      import a from './a';
      import b from './b.uc';
      import c from './c.ucode';
    `),
    ).resolves.toMatchInlineSnapshot(`
      "import a from './a';
      import b from './b.uc';
      import c from './c.ucode';"
    `)
  })

  it('should remove ".[mc]?[jt]s" extentions from imports', async () => {
    await expect.soft(
      transform(`
      import js from 'a.js';
      import ucjs from 'a.uc.js';
      import ucodejs from 'a.ucode.js';
      import mjs from 'a.mjs';
      import ucmjs from 'a.uc.mjs';
      import ucodemjs from 'a.ucode.mjs';
      import cjs from 'a.cjs';
      import uccjs from 'a.uc.cjs';
      import ucodecjs from 'a.ucode.cjs';
      import ts from 'a.ts';
      import ucts from 'a.uc.ts';
      import ucodets from 'a.ucode.ts';
      import mts from 'a.mts';
      import ucmts from 'a.uc.mts';
      import ucodemts from 'a.ucode.mts';
      import cts from 'a.cts';
      import uccts from 'a.uc.cts';
      import ucodects from 'a.ucode.cts';
    `),
    ).resolves.toMatchInlineSnapshot(`
      "import js from 'a';
      import ucjs from 'a.uc';
      import ucodejs from 'a.ucode';
      import mjs from 'a';
      import ucmjs from 'a.uc';
      import ucodemjs from 'a.ucode';
      import cjs from 'a';
      import uccjs from 'a.uc';
      import ucodecjs from 'a.ucode';
      import ts from 'a';
      import ucts from 'a.uc';
      import ucodets from 'a.ucode';
      import mts from 'a';
      import ucmts from 'a.uc';
      import ucodemts from 'a.ucode';
      import cts from 'a';
      import uccts from 'a.uc';
      import ucodects from 'a.ucode';"
    `)
  })

  it('should remove ".[mc]?[jt]s" extentions from "loadfile()"', async () => {
    await expect.soft(
      transform(`
      const js = loadfile('a.js');
      const ucjs = loadfile('a.uc.js');
      const ucodejs = loadfile('a.ucode.js');
      const mjs = loadfile('a.mjs');
      const ucmjs = loadfile('a.uc.mjs');
      const ucodemjs = loadfile('a.ucode.mjs');
      const cjs = loadfile('a.cjs');
      const uccjs = loadfile('a.uc.cjs');
      const ucodecjs = loadfile('a.ucode.cjs');
      const ts = loadfile('a.ts');
      const ucts = loadfile('a.uc.ts');
      const ucodets = loadfile('a.ucode.ts');
      const mts = loadfile('a.mts');
      const ucmts = loadfile('a.uc.mts');
      const ucodemts = loadfile('a.ucode.mts');
      const cts = loadfile('a.cts');
      const uccts = loadfile('a.uc.cts');
      const ucodects = loadfile('a.ucode.cts');
    `),
    ).resolves.toMatchInlineSnapshot(`
      "const js = loadfile('a');
      const ucjs = loadfile('a.uc');
      const ucodejs = loadfile('a.ucode');
      const mjs = loadfile('a');
      const ucmjs = loadfile('a.uc');
      const ucodemjs = loadfile('a.ucode');
      const cjs = loadfile('a');
      const uccjs = loadfile('a.uc');
      const ucodecjs = loadfile('a.ucode');
      const ts = loadfile('a');
      const ucts = loadfile('a.uc');
      const ucodets = loadfile('a.ucode');
      const mts = loadfile('a');
      const ucmts = loadfile('a.uc');
      const ucodemts = loadfile('a.ucode');
      const cts = loadfile('a');
      const uccts = loadfile('a.uc');
      const ucodects = loadfile('a.ucode');"
    `)
  })

  it('should remove ".[mc]?[jt]s" extentions from "require()"', async () => {
    await expect.soft(
      transform(`
      const js = require('a.js');
      const ucjs = require('a.uc.js');
      const ucodejs = require('a.ucode.js');
      const mjs = require('a.mjs');
      const ucmjs = require('a.uc.mjs');
      const ucodemjs = require('a.ucode.mjs');
      const cjs = require('a.cjs');
      const uccjs = require('a.uc.cjs');
      const ucodecjs = require('a.ucode.cjs');
      const ts = require('a.ts');
      const ucts = require('a.uc.ts');
      const ucodets = require('a.ucode.ts');
      const mts = require('a.mts');
      const ucmts = require('a.uc.mts');
      const ucodemts = require('a.ucode.mts');
      const cts = require('a.cts');
      const uccts = require('a.uc.cts');
      const ucodects = require('a.ucode.cts');
    `),
    ).resolves.toMatchInlineSnapshot(`
      "const js = require('a');
      const ucjs = require('a.uc');
      const ucodejs = require('a.ucode');
      const mjs = require('a');
      const ucmjs = require('a.uc');
      const ucodemjs = require('a.ucode');
      const cjs = require('a');
      const uccjs = require('a.uc');
      const ucodecjs = require('a.ucode');
      const ts = require('a');
      const ucts = require('a.uc');
      const ucodets = require('a.ucode');
      const mts = require('a');
      const ucmts = require('a.uc');
      const ucodemts = require('a.ucode');
      const cts = require('a');
      const uccts = require('a.uc');
      const ucodects = require('a.ucode');"
    `)
  })
})
