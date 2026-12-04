export interface NiceScale {
  /** Teto do eixo (múltiplo do passo). */
  max: number;
  step: number;
  /** Valores das linhas de grade, de 0 até `max`. */
  ticks: number[];
}

/** Calcula um teto arredondado e as linhas de grade para um eixo que começa em zero. */
export function niceScale(maxValue: number, tickCount = 4): NiceScale {
  const safeMax = Math.max(maxValue, 1);
  const rawStep = safeMax / tickCount;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalized = rawStep / magnitude;

  const niceNormalized =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;

  const step = niceNormalized * magnitude;
  const max = step * Math.ceil(safeMax / step);
  const ticks = Array.from(
    { length: Math.round(max / step) + 1 },
    (_, index) => index * step,
  );

  return { max, step, ticks };
}