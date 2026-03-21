import { cpus } from "node:os";
import type { KebabCasedProperties } from "type-fest";
import type { Argv } from "yargs";

export interface UseYargsWithConcurrencyOpts {
  concurrency?: number
}

export function useYargsConcurrency<T>(yargs: Argv<T>): Argv<T & Required<KebabCasedProperties<UseYargsWithConcurrencyOpts>>> {
  return yargs
    .option('concurrency', {
      type: 'number',
      description: 'Number of concurrent operations',
      default: cpus().length
    })
    .check(argv => {
      if (!Number.isInteger(argv.concurrency) || argv.concurrency < 1) {
        throw new Error('Argument `--concurrency` must be a positive integer (>= 1)');
      }

      return true
    })
}
