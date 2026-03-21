import type { Plugin } from 'rolldown'

export function pathsPlugin(replacements: Record<string, string>): Plugin {
  return {
    name: 'paths-internal',

    resolveId(id) {
      // prettier-ignore
      return id in replacements
        ? { id: `\0${id}`, external: true }
        : null
    },

    outputOptions: (opts) => ({
      ...opts,

      paths(id) {
        if (id.startsWith('\0')) {
          const replacement = replacements[id.slice(1)]
          if (replacement) return replacement
        }

        // prettier-ignore
        return typeof opts.paths === 'function'
          ? opts.paths(id)
          : opts.paths?.[id] ?? id
      },
    }),
  }
}
