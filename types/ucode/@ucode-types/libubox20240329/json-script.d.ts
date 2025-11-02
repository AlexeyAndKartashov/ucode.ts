/**
 * Json script
 *
 * https://git.openwrt.org/?p=project/libubox.git;a=blob;f=json_script.c;h=7177e9cb12e605bd716fad9147c34cc817422b6a;hb=HEAD
 *
 * https://git.openwrt.org/?p=project/libubox.git;a=blob;f=examples/json_script-example.json;h=5328e599a5919e01c171e1125ab94e2e7782509d;hb=HEAD
 *
 * https://git.openwrt.org/?p=project/libubox.git;a=blob;f=examples/json_script-tests.sh;h=5328e599a5919e01c171e1125ab94e2e7782509d;hb=HEAD
 *
 * https://git.openwrt.org/?p=project/libubox.git;a=blob;f=examples/json_script-example.c;h=5328e599a5919e01c171e1125ab94e2e7782509d;hb=HEAD
 */

declare module 'libubox/json-script' {
  import { Expects, IsExtends, MaybeArray } from 'ucode-tsutils'

  export type TJsonScript<TCommand extends TJsonScriptCommand = TJsonScriptCommand, VarNames extends string = string> =
    | TCommand
    | TJsonScriptIf<TCommand, VarNames>
    | TJsonScriptCase<VarNames>
    | TJsonScriptReturn
    | TJsonScriptInclude
    | TJsonScript<TCommand, VarNames>[]

  export type TJsonScriptCommand = string[]

  export type TJsonScriptCase<VarNames extends string = string> = [
    'case',
    caseVarName: VarNames,
    {
      [caseVarValue: string]: TJsonScript
    },
  ]

  export type TJsonScriptReturn = ['return', retVal?: string]

  export type TJsonScriptInclude = ['include', file: string]

  export type TJsonScriptIf<TCommand extends TJsonScriptCommand = TJsonScriptCommand, VarName extends string = string> = [
    'if',
    conditionStmt: TJsonScriptIfExpr<VarName>,
    thenStmt: TCommand,
    elseStmt?: TCommand,
  ]

  export type TJsonScriptIfExpr<VarNames extends string> =
    | TJsonScriptIfExprAnd<VarNames>
    | TJsonScriptIfExprOr<VarNames>
    | TJsonScriptIfExprNot<VarNames>
    | TJsonScriptIfCondExprEq<VarNames>
    | TJsonScriptIfCondExprRegex<VarNames>
    | TJsonScriptIfCondExprHas<VarNames>
    | TJsonScriptIfCondExprIsDir

  export type TJsonScriptIfExprAnd<VarNames extends string> = ['and', ...expr: TJsonScriptIfExpr<VarNames>[]]
  export type TJsonScriptIfExprOr<VarNames extends string> = ['or', ...expr: TJsonScriptIfExpr<VarNames>[]]
  export type TJsonScriptIfExprNot<VarNames extends string> = ['not', expr: TJsonScriptIfExpr<VarNames>]

  /** if `varValue` is array then comparision will be by logical `or` */
  export type TJsonScriptIfCondExprEq<VarNames extends string> = ['eq', varName: VarNames, value: MaybeArray<string>] // strcmp(str, value)

  /** if `pattern` is array then comparision will be by logical `or` */
  export type TJsonScriptIfCondExprRegex<VarNames extends string> = ['regex', varName: VarNames, pattern: MaybeArray<string>] // regcomp(&reg, pattern, REG_EXTENDED | REG_NOSUB)

  /** if `varName` is array then comparision will be by logical `or` */
  export type TJsonScriptIfCondExprHas<VarNames extends string> = ['has', varName: MaybeArray<VarNames>]

  export type TJsonScriptIfCondExprIsDir = ['isdir', path: string] // stat(path, &s); S_ISDIR(s.st_mode);

  /**
   * `%EXECVAR%` - string wrapped in `%%` is a preprocessed varname (with their values) which passed to c-methods `json_script_run` and `json_script_run_file` directly.
   *
   * If varname is not passed, then all chars beetween `%...%` will be erased from json-script.
   *
   * @see `main`-method in [`json_script-example.c`](https://git.openwrt.org/?p=project/libubox.git;a=blob;f=examples/json_script-example.c;h=5328e599a5919e01c171e1125ab94e2e7782509d;hb=HEAD)
   */
  type TJsonScriptTest = Expects<
    IsExtends<
      [
        ['exec', '%EXECVAR%', '/%%/'],
        ['if', ['eq', 'EQVAR', 'eqval'], ['exec_if', '%VAR%', '%%', 'jk']],
        [
          'case',
          'CASEVAR',
          {
            caseval0: ['cmd_case_0', 'cmd_case_arg0', 'case_cmd_arg1']
            caseval1: ['cmd_case_1', 'cmd_case_arg0', 'case_cmd_arg1']
          },
        ],
        [
          'if',
          [
            'and',
            ['eq', 'EQVAR', 'eqval'],
            ['has', 'HASVAR'],
            ['regex', 'REGEXVAR0', 'regexval'],
            ['regex', 'REGEXVAR1', ['regexval10', 'regexval11']],
            ['not', ['eq', 'NOTEQVAR', 'noteqval']],
          ],
          ['exec_if_and', '%ANDVAR%'],
        ],
        [
          'if',
          [
            'or',
            ['eq', 'EQVAR', ['eqval', 'eqval2']],
            ['has', 'HASVAR'],
            ['has', ['HASVAR1', 'HASVAR2']],
            ['regex', 'REGEXVAR0', 'regexval'],
            ['regex', 'REGEXVAR1', ['regexval10', 'regexval11']],
            ['not', ['eq', 'NOTEQVAR', 'noteqval']],
          ],
          ['exec_if_or', '%ORVAR%'],
        ],
        ['if', ['isdir', '%ISDIRVAR%'], ['exec_isdir', '%ISDIRVAR%']],
        ['return', 'foobar'],
        ['exec_non_reachable', 'Arghhh'],
      ],
      TJsonScript
    >,
    IsExtends<[['if', ['eq', 'varName', 'eqval'], ['exec_if', '%VAR%', '%%', 'jk']]], TJsonScript<TJsonScriptCommand, 'varName'>>,
    IsExtends<['if', ['eq', 'varName', 'eqval'], ['exec_if', '%VAR%', '%%', 'jk']], TJsonScriptIf<TJsonScriptCommand, 'varName'>>
  >
}
