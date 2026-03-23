import { defineConfigUcodeLibRequirable } from '@ucode-ts/rolldown'

export default defineConfigUcodeLibRequirable({
  input: './src/procd.uc.ts',
  external: ['ubus', 'uci'],
})
