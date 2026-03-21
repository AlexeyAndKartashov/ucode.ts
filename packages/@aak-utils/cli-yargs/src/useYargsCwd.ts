import type { KebabCasedProperties } from "type-fest";
import type { Argv } from "yargs";

export interface UseYargsCwdOpts {
  cwd?: string
}

export function useYargsCwd<T>(yargs: Argv<T>): Argv<T & Required<KebabCasedProperties<UseYargsCwdOpts>>> {
  return yargs
    .option('cwd', {
      type: 'string',
      describe: 'Root directory for paths',
      default: process.cwd()
    })
}
