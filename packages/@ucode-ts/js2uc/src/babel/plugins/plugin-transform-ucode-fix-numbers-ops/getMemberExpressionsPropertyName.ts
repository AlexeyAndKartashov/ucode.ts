/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import { types as t } from '@babel/core'

export function getMemberExpressionsPropertyName(expr: t.MemberExpression | t.OptionalMemberExpression): string | null {
  const { property } = expr

  switch (property.type) {
    case 'Identifier':
      return expr.computed ? null : property.name
    case 'StringLiteral':
      return property.value
    default:
      return null
  }
}
