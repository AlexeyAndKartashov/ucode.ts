type TsConfigPath = string
type ArtifactPath = string

export type TsConfigArtifacts = Record<TsConfigPath, ArtifactPath[]>

export interface TscCleanError extends Error {
  entry: string
}

export interface TscCleanEntryResult {
  entry: string
  error: TscCleanError | null
}

export interface TscCleanOpts {
  concurrency?: number
}
