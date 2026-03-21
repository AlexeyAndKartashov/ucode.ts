import { vi } from "vitest";

export function cwdMock(cwd: string) {
  return vi.spyOn(process, 'cwd').mockReturnValue(cwd)
}
