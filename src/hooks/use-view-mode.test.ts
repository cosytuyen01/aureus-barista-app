import { beforeEach, describe, expect, it, vi } from "vitest"

// Exercise persistence without a DOM renderer; snapshots read the client store.
vi.mock("react", () => ({
  useCallback: (fn: unknown) => fn,
  useMemo: (fn: () => unknown) => fn(),
  useSyncExternalStore: (_subscribe: unknown, snapshot: () => unknown) =>
    snapshot(),
}))
import { useViewMode } from "./use-view-mode"
import { useTablePrefs } from "./table/use-table-prefs"

const data = new Map<string, string>()
const storage = {
  getItem: vi.fn((key: string) => data.get(key) ?? null),
  setItem: vi.fn((key: string, value: string) => {
    data.set(key, value)
  }),
  removeItem: vi.fn((key: string) => {
    data.delete(key)
  }),
}
const options = [{ value: "grid" }, { value: "table" }] as const
const useTestView = (userId = "user", preferenceKey = "farms") =>
  useViewMode({ userId, preferenceKey, options, defaultValue: "grid" })
beforeEach(() => {
  data.clear()
  vi.clearAllMocks()
  vi.stubGlobal("window", { localStorage: storage, dispatchEvent: vi.fn() })
})

describe("view mode preferences", () => {
  it("defaults to grid and restores a user's selection across routes", () => {
    expect(useTestView().value).toBe("grid")
    useTestView().setValue("table")
    expect(useTestView().value).toBe("table")
    expect(useTestView("another-user").value).toBe("grid")
    expect(useTestView("user", "field-logs").value).toBe("grid")
  })
  it.each([
    '{"version":1,"data":"map"}',
    "broken",
    '{"version":2,"data":"table"}',
  ])("falls back for invalid or outdated storage: %s", (stored) => {
    data.set("view-mode:user:farms", stored)
    expect(useTestView().value).toBe("grid")
  })
  it("keeps a session preference when browser storage fails", () => {
    storage.setItem.mockImplementationOnce(() => {
      throw new Error("quota")
    })
    useTestView("private").setValue("table")
    expect(useTestView("private").value).toBe("table")
    useTestView("private").setValue("grid")
    expect(useTestView("private").value).toBe("grid")
  })
  it("supports an additional mode without changing the shared hook", () => {
    const props = {
      userId: "map-user",
      preferenceKey: "farms",
      options: [...options, { value: "map" }] as const,
      defaultValue: "grid" as const,
    }
    useViewMode(props).setValue("map")
    expect(useViewMode(props).value).toBe("map")
  })
  it("preserves existing table preference keys and reset behaviour", () => {
    const props = {
      tableId: "farms",
      version: 2,
      defaultValue: () => ({ density: "comfortable" }),
    }
    data.set(
      "table-prefs:farms",
      JSON.stringify({ version: 2, data: { density: "compact" } })
    )
    expect(useTablePrefs(props).prefs.density).toBe("compact")
    useTablePrefs(props).clearPrefs()
    expect(useTablePrefs(props).prefs.density).toBe("comfortable")
    expect(data.has("table-prefs:farms")).toBe(false)
  })
})
