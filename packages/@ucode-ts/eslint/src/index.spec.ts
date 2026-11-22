/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import base from '@aak-core/eslint'
import { ESLint } from 'eslint'
import { defineConfig } from 'eslint/config'
import { describe, expect, it } from 'vitest'
import config, { compatibility } from './index.ts'

const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: config })

describe('@ucode-ts/eslint', () => {
  it.each([
    ['export const kind = typeof value', 'typeof'],
    ['export const matches = value instanceof SomeType', 'instanceof'],
    ['export class Example {}', 'classes'],
    ['export const Example = class {}', 'classes'],
    ['export const value = { get count() { return 1 } }', 'accessor'],
    ['export const value = { set count(value: number) { print(value) } }', 'accessor'],
    ['export const value = await read()', 'Await'],
    ['for await (const value of values) print(value)', 'Await'],
    ['export const read = async () => 1', 'Async'],
    ['export function* read() { yield 1 }', 'Generator'],
    ['using resource = open(); resource.read()', 'resource management'],
    ['await using resource = open(); resource.read()', 'resource management'],
    ['end: { break end }', 'labels'],
  ])('rejects unsupported syntax: %s', async (code, message) => {
    const [result] = await eslint.lintText(code, { filePath: 'example.uc.ts' })

    expect(result?.messages).toContainEqual(
      expect.objectContaining({ ruleId: 'no-restricted-syntax', severity: 2, message: expect.stringContaining(message) }),
    )
  })

  it.each([
    'export const key = Symbol.iterator',
    "export const key = Symbol['asyncDispose']",
    'export const { toStringTag } = Symbol',
    'target.__defineGetter__("key", () => 1)',
  ])('rejects unsupported properties: %s', async (code) => {
    const [result] = await eslint.lintText(code, { filePath: 'example.uc.ts' })

    expect(result?.messages).toMatchObject([{ ruleId: 'no-restricted-properties', severity: 2 }])
  })

  it.each([
    ['export const value = undefined', 'undefined'],
    ['export function read() { return arguments[0] }', 'arguments'],
    ['export const read = () => arguments[0]', 'arguments'],
    ['export type Value = typeof undefined', 'undefined'],
    ['export type Value = arguments', 'arguments'],
  ])('rejects implicit %s references', async (code, name) => {
    const [result] = await eslint.lintText(code, { filePath: 'example.uc.ts' })

    expect(result?.messages).toContainEqual(
      expect.objectContaining({
        ruleId: 'ucode-ts/no-implicit-undefined-arguments',
        message: expect.stringContaining(name),
      }),
    )
  })

  it('rejects var declarations', async () => {
    const [result] = await eslint.lintText('var value = 1', { filePath: 'example.uc.ts' })

    expect(result?.messages).toContainEqual(expect.objectContaining({ ruleId: 'no-var', severity: 2 }))
  })

  it('allows explicitly declared names and type-only undefined', async () => {
    const [result] = await eslint.lintText(
      `
        const undefined = null
        export const value = undefined
        export function read(arguments: string[]) { return arguments[0] }
        export type Maybe = undefined | null
        export type ExplicitUndefined = typeof undefined
      `,
      { filePath: 'example.uc.ts' },
    )

    expect(result?.messages).toEqual([])
  })

  it('allows type-only typeof, ordinary methods, and a project-provided Symbol()', async () => {
    const [result] = await eslint.lintText(
      `
        declare const type: (input: unknown) => string
        export type Type = typeof type
        export declare class NativeObject {}
        export const key = Symbol('project key')
        export const value = {
          get() { return key },
          set(value: unknown) { return type(value) },
          iterator: key,
        }
      `,
      { filePath: 'example.uc.ts' },
    )

    expect(result?.messages).toEqual([])
  })

  it('does not apply runtime compatibility restrictions to declaration files', async () => {
    const [result] = await eslint.lintText('export class Example { get value(): number }', {
      filePath: 'example.d.ts',
    })

    expect(result?.messages).toEqual([])
  })

  it('allows the ucode module import form and self as a receiver alias', async () => {
    const [result] = await eslint.lintText(
      `
        import fs = require('fs')
        export const reader = {
          fs,
          list() {
            const self = this
            return self.fs.lsdir('.')
          },
        }
      `,
      { filePath: 'example.uc.ts' },
    )

    expect(result?.messages).toEqual([])
  })

  it('can scope compatibility rules to ucode sources in a mixed project', async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: defineConfig(base, { files: ['src/**/*.ts'], extends: [compatibility] }),
    })
    const code = 'export const kind = (value: unknown) => typeof value'

    const [tooling] = await eslint.lintText(code, { filePath: 'tools/example.ts' })
    const [source] = await eslint.lintText(code, { filePath: 'src/example.ts' })

    expect(tooling?.messages).toEqual([])
    expect(source?.messages).toMatchObject([{ ruleId: 'no-restricted-syntax', severity: 2 }])
  })
})
