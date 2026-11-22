/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { trimEnd } from 'es-toolkit'
import { ucodePlugin } from './utils/ucodePlugin.ts'

const bigIntSuffixRe = /n$/i

export const pluginTransformUcodeFixNumbers = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'transform-ucode-fix-numbers',
    visitor: {
      NumericLiteral(path) {
        if (typeof path.node.extra?.['raw'] !== 'string') return

        let raw = path.node.extra['raw']

        if (raw.includes('_')) {
          raw = raw.replaceAll('_', '')
        }

        // dot-leading numbers: `.5`, `-.2`, `.0`, etc
        // prettier-ignore
        raw = raw.startsWith('-.') ? `-0${raw.slice(1)}`
          : raw.startsWith('.') ? `0${raw}`
          : raw

        if (raw.includes('.')) {
          raw = trimEnd(raw, '0')
          raw = raw.endsWith('.') ? `${raw}0` : raw
        }

        if (raw.includes('_')) {
          raw = raw.replaceAll('_', '')
        }

        path.node.extra = {
          ...path.node.extra,
          raw,
          rawValue: path.node.value,
        }

        // path.node.extra['raw'] = raw
      },

      BigIntLiteral(path) {
        if (typeof path.node.extra?.['raw'] !== 'string') return

        const bigIntValue = BigInt(path.node.value)
        const approximateNumber = Number(bigIntValue)
        const newNode = t.numericLiteral(approximateNumber)

        const cleanRaw = (path.node.extra!['raw'] as string).replace(bigIntSuffixRe, '')
        newNode.extra = {
          rawValue: approximateNumber,
          raw: cleanRaw,
        }
        path.replaceWith(newNode)
      },
    },
  })
})
