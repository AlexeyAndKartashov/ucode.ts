import type { GithubEnv } from './env.ts'

declare global {
  namespace NodeJS {
    interface ProcessEnv extends GithubEnv {}
  }
}
