import { defineConfigNodePkg } from '@aak-core/rolldown'
import { internal } from 'rolldown-external-internal'

export default defineConfigNodePkg({
  output: {
    minify: true,
  },
  // dts: true,
  external: internal('[:auto:]'),
})
