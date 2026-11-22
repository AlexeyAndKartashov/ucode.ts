/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixImportMemberNew } from './plugin-transform-ucode-fix-import-member-new.ts'

describe('plugin-transform-ucode-fix-import-member-new', () => {
  it('should works correctly with defaults opts', async () => {
    const plugins = [pluginTransformUcodeFixImportMemberNew()]

    await expect.soft(
      ucTransform(
        `
      import { _new } from 'uclient'
      import { _new as newInstance } from 'uclient'
      import { create } from 'uclient'
      import { create as getInstance } from 'uclient'
      import * as client from 'uclient'
      import * as struct from 'struct'

      client.create()

      function test() {
        function test2() {
          const client = {
            create() {}
          }
          client.create(234)
          struct.create()
        }
        {
          client._new(123)
        }
      }
    `,
        { plugins },
      ),
    ).resolves.toMatchInlineSnapshot(`
      "import { new as _new } from 'uclient';
      import { new as newInstance } from 'uclient';
      import { new as create } from 'uclient';
      import { new as getInstance } from 'uclient';
      import * as client from 'uclient';
      import * as struct from 'struct';
      client.new();
      function test() {
        function test2() {
          const client = {
            create() {}
          };
          client.create(234);
          struct.new();
        }
        {
          client.new(123);
        }
      }"
    `)
  })

  it('should works correctly with custom opts', async () => {
    const plugins = [
      pluginTransformUcodeFixImportMemberNew({
        replacements: {
          'custom-module': {
            getInstance: 'new',
          },
        },
      }),
    ]

    await expect.soft(
      ucTransform(
        `
      import { getInstance } from 'custom-module'
      import { getInstance as newInstance } from 'custom-module'
      import * as client from 'custom-module'

      client.getInstance()

      function test() {
        function test2() {
          const client = {
            getInstance() {}
          }
          client.getInstance(234)
        }
        {
          client.getInstance(123)
        }
      }
    `,
        { plugins },
      ),
    ).resolves.toMatchInlineSnapshot(`
      "import { new as getInstance } from 'custom-module';
      import { new as newInstance } from 'custom-module';
      import * as client from 'custom-module';
      client.new();
      function test() {
        function test2() {
          const client = {
            getInstance() {}
          };
          client.getInstance(234);
        }
        {
          client.new(123);
        }
      }"
    `)
  })
})
