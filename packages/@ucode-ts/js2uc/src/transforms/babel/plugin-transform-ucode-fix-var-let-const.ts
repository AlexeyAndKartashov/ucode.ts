import { declare } from '@babel/helper-plugin-utils'

export const pluginTransformUcodeFixVarLetConst: ReturnType<typeof declare> = declare((api) => {
  api.assertVersion(7)

  return {
    name: 'transform-ucode-fix-var-let-const',
    visitor: {
      Program: {
        exit(programPath) {
          programPath.scope.crawl()

          programPath.traverse({
            VariableDeclaration(path) {
              if (path.node.kind === 'var') {
                path.node.kind = 'let'
              }

              const parent = path.parent
              const parentType = parent.type

              const isLoopHeader =
                (parentType === 'ForStatement' && path.key === 'init') ||
                (parentType === 'ForInStatement' && path.key === 'left') ||
                (parentType === 'ForOfStatement' && path.key === 'left')

              if (path.node.kind === 'const') {
                if (isLoopHeader) {
                  path.node.kind = 'let'
                }
              } else if (path.node.kind === 'let') {
                if (isLoopHeader) return

                const declarations = path.get('declarations')
                const canBeConst = declarations.every((decl) => {
                  const id = decl.get('id')
                  if (id.isIdentifier()) {
                    const binding = path.scope.getBinding(id.node.name)
                    return !!binding?.constant
                  }

                  return false
                })

                if (canBeConst) {
                  path.node.kind = 'const'
                }
              }
            },
          })
        },
      },
    },
  }
})
