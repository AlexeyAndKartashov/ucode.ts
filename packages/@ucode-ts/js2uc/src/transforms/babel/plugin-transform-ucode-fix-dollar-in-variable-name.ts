import { declare } from "@babel/helper-plugin-utils"

export const pluginTransformUcodeFixDollarInVariableName: ReturnType<typeof declare> = declare<{}>((api) => {
  api.assertVersion(7)

  return {
    name: 'transform-ucode-fix-dollar-in-variable-name',
    visitor: {
      Program(path) {
        const allBindings = path.scope.getAllBindings()

        for (const oldName in allBindings) {
          if (oldName.includes('$')) {
            let newName = oldName.replaceAll('$', '_')

            if (path.scope.hasBinding(newName) || path.scope.hasGlobal(newName)) {
              newName = path.scope.generateUid(newName)
            }

            path.scope.rename(oldName, newName)
          }
        }
      },
    },
  }
})
