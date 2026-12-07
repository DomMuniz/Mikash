import { describe, expect, it } from "vitest";
import { addMonths, monthRange, toYearMonth } from "@/lib/months";

describe("months", () => {
  it("toYearMonth usa a data em UTC", () => {
    expect(toYearMonth(new Date("2026-11-30T00:00:00Z"))).toBe("2026-11");
    expect(toYearMonth(new Date("2026-12-01T00:00:00Z"))).toBe("2026-12");
  });

  it("addMonths atravessa a virada de ano nos dois sentidos", () => {
    expect(addMonths("2026-11", 3)).toBe("2027-02");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
    expect(addMonths("2026-06", 0)).toBe("2026-06");
  });

  it("monthRange devolve os meses em ordem cronológica", () => {
    expect(monthRange("2026-11", 6)).toEqual([
      "2026-06",
      "2026-07",
      "2026-08",
      "2026-09",
      "2026-10",
      "2026-11",
    ]);
    expect(monthRange("2026-02", 4)).toEqual([
      "2025-11",
      "2025-12",
      "2026-01",
      "2026-02",
    ]);
  });
});