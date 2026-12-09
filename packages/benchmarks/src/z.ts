import { z } from 'zod'

const args = process.argv.slice(2)
const argsLen = args.length

let runs: number = 1
let only: null | 'parse' | 'validate' = null
let type: null | 'strip' | 'loose' | 'strict' = null
let compile = false

if (argsLen) {
  const printHelp = (isError?: boolean) => {
    console.warn(
      // prettier-ignore
      `${isError ? `Invalid arguments, supported:\n` : ''}
  --runs      <number>
              default: 1
  --only      parse|validate
  --method    all|strip|loose|strict
              default: all
  --compile   0|1
              default: 0
`,
    )
    process.exit(1)
  }

  for (let idx = 0; idx < argsLen; idx++) {
    const k = args[idx]
    const v = args[++idx]

    switch (k) {
      case '--runs':
        runs = v ? parseInt(v) : NaN
        if (isNaN(runs) || runs < 1) printHelp(true)
        break

      case '--only':
        switch (v) {
          case 'parse':
          case 'validate':
            only = v
            break
          default:
            printHelp(true)
        }
        break

      case '--type':
        switch (v) {
          case 'strip':
          case 'loose':
          case 'strict':
            type = v
            break
          default:
            printHelp(true)
        }
        break

      case '--compile':
        switch (v) {
          case '0':
          case 'false':
            compile = false
            break

          case '1':
          case 'true':
            compile = true
            break
          default:
            printHelp(true)
        }
        break

      case '-h':
      case '--help':
        printHelp()
        break

      default:
        printHelp(true)
    }
  }
}

let dataType = z.object({
  number: z.number(),
  negNumber: z.number(),
  maxNumber: z.number(),
  string: z.string(),
  longString: z.string(),
  boolean: z.boolean(),
  deeplyNested: z.object({
    foo: z.string(),
    num: z.number(),
    bool: z.boolean(),
  }),
})

if (compile) {
  dataType = z.compile(dataType)
}

let dataTypeStrict = z
  .object({
    number: z.number(),
    negNumber: z.number(),
    maxNumber: z.number(),
    string: z.string(),
    longString: z.string(),
    boolean: z.boolean(),
    deeplyNested: z
      .object({
        foo: z.string(),
        num: z.number(),
        bool: z.boolean(),
      })
      .strict(),
  })
  .strict()

if (compile) {
  dataTypeStrict = z.compile(dataTypeStrict)
}

let dataTypeLoose = z
  .object({
    number: z.number(),
    negNumber: z.number(),
    maxNumber: z.number(),
    string: z.string(),
    longString: z.string(),
    boolean: z.boolean(),
    deeplyNested: z
      .object({
        foo: z.string(),
        num: z.number(),
        bool: z.boolean(),
      })
      .loose(),
  })
  .loose()

if (compile) {
  dataTypeLoose = z.compile(dataTypeLoose)
}

const data = {
  number: 1,
  negNumber: -1,
  maxNumber: Number.MAX_VALUE,
  string: 'string',
  longString:
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Vivendum intellegat et qui, ei denique consequuntur vix. Semper aeterno percipit ut his, sea ex utinam referrentur repudiandae. No epicuri hendrerit consetetur sit, sit dicta adipiscing ex, in facete detracto deterruisset duo. Quot populo ad qui. Sit fugit nostrum et. Ad per diam dicant interesset, lorem iusto sensibus ut sed. No dicam aperiam vis. Pri posse graeco definitiones cu, id eam populo quaestio adipiscing, usu quod malorum te. Ex nam agam veri, dicunt efficiantur ad qui, ad legere adversarium sit. Commune platonem mel id, brute adipiscing duo an. Vivendum intellegat et qui, ei denique consequuntur vix. Offendit eleifend moderatius ex vix, quem odio mazim et qui, purto expetendis cotidieque quo cu, veri persius vituperata ei nec. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
  boolean: true,
  deeplyNested: {
    foo: 'bar',
    num: 1,
    bool: false,
  },
} as const

const dataWithExtraKeys = {
  ...data,
  extraAttribute: 'foo',
}

const dataWithExtraNestedKeys = {
  ...data,
  deeplyNested: {
    ...data.deeplyNested,
    extraNestedAttribute: 'bar',
  },
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const dataWithMissingKey: any = { ...data }
delete dataWithMissingKey.string

while (runs--) {
  const items = [data, dataWithExtraKeys, dataWithExtraNestedKeys, dataWithMissingKey]

  for (const data of items) {
    data.number = runs

    if (!type || type === 'strip') {
      if (!only || only === 'parse') dataType.safeParse(data)
      if (!only || only === 'validate') dataType.validate(data)
    }
    if (!type || type === 'loose') {
      if (!only || only === 'parse') dataTypeLoose.safeParse(data)
      if (!only || only === 'validate') dataTypeLoose.validate(data)
    }
    if (!type || type === 'strict') {
      if (!only || only === 'parse') dataTypeStrict.safeParse(data)
      if (!only || only === 'validate') dataTypeStrict.validate(data)
    }
  }
}
