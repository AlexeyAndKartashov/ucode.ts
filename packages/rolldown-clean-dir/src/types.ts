export interface RolldownCleanDirCleanOpts {
  concurrency?: number
}

export interface RolldownCleanDirError extends Error {
  entry: string
}

export interface RolldownCleanDirEntryResult {
  entry: string
  error: RolldownCleanDirError | null
}
