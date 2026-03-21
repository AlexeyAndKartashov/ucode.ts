import { transformAsync, type TransformOptions } from "@babel/core";
import { getBabelOptions } from "../../babel.ts";

export async function babelTransform(source: string, babelOpts?: Pick<TransformOptions, 'plugins'>) {
  const { plugins: _, ...opts } = getBabelOptions({}, babelOpts)
  Object.assign(opts, babelOpts)
  return (await transformAsync(source, opts))?.code ?? null
}
