import { types }  from '@babel/core'
import { declare } from "@babel/helper-plugin-utils"

export const pluginTransformUcodeFixModuleExportsToReturn = declare((api) => {
  api.assertVersion(7)

  return {
    name: 'plugin-transform-ucode-fix-module-exports-to-return',
    visitor: {
      Program: {
        exit(path) {
          const body = path.get('body');
          const exportsMap = new Map<string, types.Expression>();
          const toRemove: babel.NodePath[] = [];

          body.forEach((stmt) => {
            if (stmt.isExpressionStatement() && types.isAssignmentExpression(stmt.node.expression)) {
              const { left, right } = stmt.node.expression;

              // `module.exports = { ... }`
              if (
                types.isMemberExpression(left) &&
                types.isIdentifier(left.object, { name: 'module' }) &&
                types.isIdentifier(left.property, { name: 'exports' }) &&
                !stmt.scope.hasBinding('module')
              ) {
                if (types.isObjectExpression(right)) {
                  right.properties.forEach(prop => {
                    if (types.isObjectProperty(prop) && types.isIdentifier(prop.key)) {
                      exportsMap.set(prop.key.name, prop.value as types.Expression);
                    }
                  });
                } else {
                  // `module.exports = ...` => `export default ...`
                  exportsMap.set('default', right);
                }
                toRemove.push(stmt);
              }

              // `exports.asd = 123`
              else if (
                types.isMemberExpression(left) &&
                types.isIdentifier(left.object, { name: 'exports' }) &&
                types.isIdentifier(left.property) &&
                !stmt.scope.hasBinding('exports')
              ) {
                exportsMap.set(left.property.name, right);
                toRemove.push(stmt);
              }

              // `exports = { ... }`
              else if (
                types.isIdentifier(left, { name: 'exports' }) &&
                !stmt.scope.hasBinding('exports')
              ) {
                if (types.isObjectExpression(right)) {
                  right.properties.forEach(prop => {
                    if (types.isObjectProperty(prop) && types.isIdentifier(prop.key)) {
                      exportsMap.set(prop.key.name, prop.value as types.Expression);
                    }
                  });
                }
                toRemove.push(stmt);
              }
            }

            // if (stmt.isExportNamedDeclaration()) {
            //   stmt.node.specifiers.forEach(spec => {
            //     if (types.isExportSpecifier(spec) && types.isIdentifier(spec.exported)) {
            //       exportsMap.set(spec.exported.name, types.identifier(spec.local.name));
            //     }
            //   });
            //   if (!stmt.node.declaration) toRemove.push(stmt);
            // }

            // if (stmt.isExportDefaultDeclaration()) {
            //   exportsMap.set('default', stmt.node.declaration as types.Expression);
            //   toRemove.push(stmt);
            // }
          });

          toRemove.forEach(p => p.remove());

          if (exportsMap.size > 0) {
            const properties = Array.from(exportsMap.entries()).map(([key, value]) => {
              return types.objectProperty(types.identifier(key), value)
            })

            path.pushContainer('body', types.returnStatement(types.objectExpression(properties)));
          }
        }
      }
    },
  }
})
