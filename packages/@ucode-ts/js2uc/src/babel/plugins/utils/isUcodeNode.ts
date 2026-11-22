/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import type { Expect, IsEqual } from '@aak-core/types'
import { NodePath, types as t } from '@babel/core'

export type TUcodeNode = // t.Node
  // | t.AnyTypeAnnotation
  // | t.ArgumentPlaceholder
  | t.ArrayExpression
  | t.ArrayPattern
  // | t.ArrayTypeAnnotation
  | t.ArrowFunctionExpression
  | t.AssignmentExpression
  // | t.AssignmentPattern
  // | t.AwaitExpression
  // | t.BigIntLiteral
  | t.BinaryExpression
  // | t.BindExpression
  | t.BlockStatement
  | t.BooleanLiteral
  // | t.BooleanLiteralTypeAnnotation
  // | t.BooleanTypeAnnotation
  | t.BreakStatement
  | t.CallExpression
  | t.CatchClause
  // | t.ClassAccessorProperty
  // | t.ClassBody
  // | t.ClassDeclaration
  // | t.ClassExpression
  // | t.ClassImplements
  // | t.ClassMethod
  // | t.ClassPrivateMethod
  // | t.ClassPrivateProperty
  // | t.ClassProperty
  | t.ConditionalExpression
  | t.ContinueStatement
  // | t.DebuggerStatement
  // | t.DecimalLiteral
  // | t.DeclareClass
  // | t.DeclareExportAllDeclaration
  // | t.DeclareExportDeclaration
  // | t.DeclareFunction
  // | t.DeclareInterface
  // | t.DeclareModule
  // | t.DeclareModuleExports
  // | t.DeclareOpaqueType
  // | t.DeclareTypeAlias
  // | t.DeclareVariable
  // | t.DeclaredPredicate
  // | t.Decorator
  | t.Directive
  | t.DirectiveLiteral
  // | t.DoExpression
  | t.DoWhileStatement
  | t.EmptyStatement
  // | t.EmptyTypeAnnotation
  // | t.EnumBooleanBody
  // | t.EnumBooleanMember
  // | t.EnumDeclaration
  // | t.EnumDefaultedMember
  // | t.EnumNumberBody
  // | t.EnumNumberMember
  // | t.EnumStringBody
  // | t.EnumStringMember
  // | t.EnumSymbolBody
  // | t.ExistsTypeAnnotation
  // | t.ExportAllDeclaration
  | t.ExportDefaultDeclaration
  | t.ExportDefaultSpecifier
  | t.ExportNamedDeclaration
  // | t.ExportNamespaceSpecifier
  | t.ExportSpecifier
  | t.ExpressionStatement
  // | t.File
  | t.ForInStatement
  // | t.ForOfStatement
  | t.ForStatement
  | t.FunctionDeclaration
  | t.FunctionExpression
  // | t.FunctionTypeAnnotation
  // | t.FunctionTypeParam
  // | t.GenericTypeAnnotation
  | t.Identifier
  | t.IfStatement
  | t.Import
  // | t.ImportAttribute
  | t.ImportDeclaration
  | t.ImportDefaultSpecifier
  | t.ImportExpression
  | t.ImportNamespaceSpecifier
  | t.ImportSpecifier
  // | t.IndexedAccessType
  // | t.InferredPredicate
  // | t.InterfaceDeclaration
  // | t.InterfaceExtends
  // | t.InterfaceTypeAnnotation
  | t.InterpreterDirective
  // | t.IntersectionTypeAnnotation
  // | t.JSXAttribute
  // | t.JSXClosingElement
  // | t.JSXClosingFragment
  // | t.JSXElement
  // | t.JSXEmptyExpression
  // | t.JSXExpressionContainer
  // | t.JSXFragment
  // | t.JSXIdentifier
  // | t.JSXMemberExpression
  // | t.JSXNamespacedName
  // | t.JSXOpeningElement
  // | t.JSXOpeningFragment
  // | t.JSXSpreadAttribute
  // | t.JSXSpreadChild
  // | t.JSXText
  // | t.LabeledStatement
  | t.LogicalExpression
  | t.MemberExpression
  // | t.MetaProperty
  // | t.MixedTypeAnnotation
  // | t.ModuleExpression
  // | t.NewExpression
  // | t.Noop
  | t.NullLiteral
  // | t.NullLiteralTypeAnnotation
  // | t.NullableTypeAnnotation
  // | t.NumberLiteralTypeAnnotation
  // | t.NumberTypeAnnotation
  | t.NumericLiteral
  | t.ObjectExpression
  | t.ObjectMethod
  | t.ObjectPattern
  | t.ObjectProperty
  // | t.ObjectTypeAnnotation
  // | t.ObjectTypeCallProperty
  // | t.ObjectTypeIndexer
  // | t.ObjectTypeInternalSlot
  // | t.ObjectTypeProperty
  // | t.ObjectTypeSpreadProperty
  // | t.OpaqueType
  | t.OptionalCallExpression
  // | t.OptionalIndexedAccessType
  | t.OptionalMemberExpression
  | t.ParenthesizedExpression
  // | t.PipelineBareFunction
  // | t.PipelinePrimaryTopicReference
  // | t.PipelineTopicExpression
  // | t.Placeholder
  // | t.PrivateName
  // | t.Program
  // | t.QualifiedTypeIdentifier
  // | t.RecordExpression
  | t.RegExpLiteral
  | t.RestElement
  | t.ReturnStatement
  | t.SequenceExpression
  | t.SpreadElement
  // | t.StaticBlock
  | t.StringLiteral
  // | t.StringLiteralTypeAnnotation
  // | t.StringTypeAnnotation
  // | t.Super
  | t.SwitchCase
  | t.SwitchStatement
  // | t.SymbolTypeAnnotation
  // | t.TSAnyKeyword
  // | t.TSArrayType
  // | t.TSAsExpression
  // | t.TSBigIntKeyword
  // | t.TSBooleanKeyword
  // | t.TSCallSignatureDeclaration
  // | t.TSConditionalType
  // | t.TSConstructSignatureDeclaration
  // | t.TSConstructorType
  // | t.TSDeclareFunction
  // | t.TSDeclareMethod
  // | t.TSEnumBody
  // | t.TSEnumDeclaration
  // | t.TSEnumMember
  // | t.TSExportAssignment
  // | t.TSExpressionWithTypeArguments
  // | t.TSExternalModuleReference
  // | t.TSFunctionType
  // | t.TSImportEqualsDeclaration
  // | t.TSImportType
  // | t.TSIndexSignature
  // | t.TSIndexedAccessType
  // | t.TSInferType
  // | t.TSInstantiationExpression
  // | t.TSInterfaceBody
  // | t.TSInterfaceDeclaration
  // | t.TSIntersectionType
  // | t.TSIntrinsicKeyword
  // | t.TSLiteralType
  // | t.TSMappedType
  // | t.TSMethodSignature
  // | t.TSModuleBlock
  // | t.TSModuleDeclaration
  // | t.TSNamedTupleMember
  // | t.TSNamespaceExportDeclaration
  // | t.TSNeverKeyword
  // | t.TSNonNullExpression
  // | t.TSNullKeyword
  // | t.TSNumberKeyword
  // | t.TSObjectKeyword
  // | t.TSOptionalType
  // | t.TSParameterProperty
  // | t.TSParenthesizedType
  // | t.TSPropertySignature
  // | t.TSQualifiedName
  // | t.TSRestType
  // | t.TSSatisfiesExpression
  // | t.TSStringKeyword
  // | t.TSSymbolKeyword
  // | t.TSTemplateLiteralType
  // | t.TSThisType
  // | t.TSTupleType
  // | t.TSTypeAliasDeclaration
  // | t.TSTypeAnnotation
  // | t.TSTypeAssertion
  // | t.TSTypeLiteral
  // | t.TSTypeOperator
  // | t.TSTypeParameter
  // | t.TSTypeParameterDeclaration
  // | t.TSTypeParameterInstantiation
  // | t.TSTypePredicate
  // | t.TSTypeQuery
  // | t.TSTypeReference
  // | t.TSUndefinedKeyword
  // | t.TSUnionType
  // | t.TSUnknownKeyword
  // | t.TSVoidKeyword
  // | t.TaggedTemplateExpression
  | t.TemplateElement
  | t.TemplateLiteral
  | t.ThisExpression
  // | t.ThisTypeAnnotation
  // | t.ThrowStatement
  // | t.TopicReference
  | t.TryStatement
  // | t.TupleExpression
  // | t.TupleTypeAnnotation
  // | t.TypeAlias
  // | t.TypeAnnotation
  // | t.TypeCastExpression
  // | t.TypeParameter
  // | t.TypeParameterDeclaration
  // | t.TypeParameterInstantiation
  // | t.TypeofTypeAnnotation
  | t.UnaryExpression
  // | t.UnionTypeAnnotation
  | t.UpdateExpression
  // | t.V8IntrinsicIdentifier
  | t.VariableDeclaration
  | t.VariableDeclarator
  // | t.Variance
  // | t.VoidPattern
  // | t.VoidTypeAnnotation
  | t.WhileStatement
// | t.WithStatement
// | t.YieldExpression

// type TUcodeStatement = t.Statement

// type test = t.Statement extends t.Node ? true : false

type ToNodePath<T> = T extends unknown ? NodePath<T> : never

export function isUcodeNode(node: t.Node | t.TSTypeElement | null | undefined): node is TUcodeNode
// export function isUcodeNode(path: NodePath<t.Node | null | undefined> | null | undefined): path is ToNodePath<TUcodeNode>
export function isUcodeNode<T extends t.Node | t.TSTypeElement | null | undefined>(
  path: NodePath<T> | null | undefined,
): path is ToNodePath<T & TUcodeNode>
export function isUcodeNode(
  pathOrNode: t.Node | t.TSTypeElement | NodePath<t.Node | t.TSTypeElement | null | undefined> | null | undefined,
): boolean {
  if (!pathOrNode) return false

  const node = 'node' in pathOrNode && 'parentPath' in pathOrNode ? pathOrNode.node : pathOrNode
  if (!node) return false

  switch (node.type) {
    case 'ArrayExpression':
    case 'ArrayPattern':
    case 'ArrowFunctionExpression':
    case 'AssignmentExpression':
    case 'BinaryExpression':
    case 'BlockStatement':
    case 'BooleanLiteral':
    case 'BreakStatement':
    case 'CallExpression':
    case 'CatchClause':
    case 'ConditionalExpression':
    case 'ContinueStatement':
    case 'Directive':
    case 'DirectiveLiteral':
    case 'DoWhileStatement':
    case 'EmptyStatement':
    case 'ExportDefaultDeclaration':
    case 'ExportDefaultSpecifier':
    case 'ExportNamedDeclaration':
    case 'ExportSpecifier':
    case 'ExpressionStatement':
    // case 'File':
    // eslint-disable-next-line no-fallthrough
    case 'ForInStatement':
    case 'ForStatement':
    case 'FunctionDeclaration':
    case 'FunctionExpression':
    case 'Identifier':
    case 'IfStatement':
    case 'Import':
    case 'ImportDeclaration':
    case 'ImportDefaultSpecifier':
    case 'ImportExpression':
    case 'ImportNamespaceSpecifier':
    case 'ImportSpecifier':
    case 'InterpreterDirective':
    case 'LogicalExpression':
    case 'MemberExpression':
    case 'NullLiteral':
    case 'NumericLiteral':
    case 'ObjectExpression':
    case 'ObjectMethod':
    case 'ObjectPattern':
    case 'ObjectProperty':
    case 'OptionalCallExpression':
    case 'OptionalMemberExpression':
    case 'ParenthesizedExpression':
    // case 'Program':
    // eslint-disable-next-line no-fallthrough
    case 'RegExpLiteral':
    case 'RestElement':
    case 'ReturnStatement':
    case 'SequenceExpression':
    case 'SpreadElement':
    case 'StringLiteral':
    case 'SwitchCase':
    case 'SwitchStatement':
    case 'TemplateElement':
    case 'TemplateLiteral':
    case 'ThisExpression':
    case 'TryStatement':
    case 'UnaryExpression':
    case 'UpdateExpression':
    case 'VariableDeclaration':
    case 'VariableDeclarator':
    case 'WhileStatement':
      return true

    default:
      // @ts-expect-error tests unused
      type _NodeTest =
        // prettier-ignore
        Expect<IsEqual<typeof node, Exclude<t.Node, TUcodeNode>>>
      return false
  }
}
