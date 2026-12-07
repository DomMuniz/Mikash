/** "2026-11-30T00:00:00Z" -> "2026-11" (as datas do banco são sem hora, em UTC). */
export function toYearMonth(date: Date): string {
  return date.toISOString().slice(0, 7);
}

/** Soma (ou subtrai) meses a um "AAAA-MM": addMonths("2026-11", 3) = "2027-02". */
export function addMonths(yearMonth: string, delta: number): string {
  const [year, month] = yearMonth.split("-").map(Number);
  const index = year * 12 + (month - 1) + delta;
  const newYear = Math.floor(index / 12);
  const newMonth = (index % 12) + 1;

  return `${newYear}-${String(newMonth).padStart(2, "0")}`;
}

/** Os `count` meses terminando em `endMonth`, em ordem cronológica. */
export function monthRange(endMonth: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) =>
    addMonths(endMonth, index - (count - 1)),
  );
}