import { formatDuration } from './formatDuration.ts'

export function durationStart(): () => string {
  const start = performance.now()

  return () => formatDuration(performance.now() - start)
}
