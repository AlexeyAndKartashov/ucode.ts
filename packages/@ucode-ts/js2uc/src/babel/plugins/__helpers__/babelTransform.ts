import { type BabelUcOptions, babelUc } from '../../babel.ts'

export async function ucTransform(source: string, opts?: BabelUcOptions) {
  return (await babelUc(source, opts))?.code ?? null
}
