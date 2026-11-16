import type { Density } from './density';
import { stsPerCm, rowsPerCm } from './density';

export type Rounding = 'round' | 'floor' | 'ceil';

function applyRounding(v: number, mode: Rounding): number {
  if (mode === 'floor') return Math.floor(v);
  if (mode === 'ceil') return Math.ceil(v);
  return Math.round(v);
}

/** 尺寸(cm) → 针数 */
export function toSts(cm: number, density: Density, mode: Rounding = 'round'): number {
  return applyRounding(cm * stsPerCm(density), mode);
}

/** 尺寸(cm) → 行数 */
export function toRows(cm: number, density: Density, mode: Rounding = 'round'): number {
  return applyRounding(cm * rowsPerCm(density), mode);
}

/**
 * 向下对齐到 multiple 的倍数。
 * 用途：2x2 罗纹要 4 的倍数、10 针花样要 10+1 的倍数、
 * 以及《编织尺寸调整》p74 里「34.5 针调整为 34 针（2 的倍数）」那种修正。
 */
export function alignDown(n: number, multiple: number): number {
  if (multiple <= 0) throw new RangeError(`multiple 必须为正数，收到 ${multiple}`);
  return n - (n % multiple);
}

/** 向上对齐到 multiple 的倍数 */
export function alignUp(n: number, multiple: number): number {
  const down = alignDown(n, multiple);
  return down === n ? n : down + multiple;
}

/** 就近对齐到 multiple 的倍数 */
export function alignNearest(n: number, multiple: number): number {
  const down = alignDown(n, multiple);
  return n - down <= multiple / 2 ? down : down + multiple;
}

/**
 * 对齐奇偶。
 * 书中特别强调：棒针以正反 2 行为一个操作单位，所以「最后的行数要调整为偶数行」，
 * 否则最后一次加减针会落空。
 */
export function alignParity(n: number, parity: 'even' | 'odd'): number {
  const wantOdd = parity === 'odd';
  const isOdd = Math.abs(n % 2) === 1;
  return wantOdd === isOdd ? n : n + 1;
}
