/**
 * 换密度重算 —— 对应《编织尺寸调整 制图与推算教程》PART 3
 * 那节「将编织书上的图解改成自己的尺寸」。
 *
 * 核心思路：针数本身没有意义，「针数 ÷ 密度 = 厘米」才有意义。
 * 所以一切换算是：
 *
 *     旧针数 --÷ 旧密度--> 厘米 --× 新密度--> 新针数 --对齐模数--> 最终针数
 *
 * 模数对齐不能省：2x2 罗纹要 4 的倍数，门襟要 1+2n 针，
 * 直接按比例算出来的数往往排不满花样，会差一到两针。
 */

import type { Density } from './density';
import { stsPerCm, rowsPerCm } from './density';
import { alignNearest, alignParity, alignDown, alignUp } from './convert';
import type { Rounding } from './convert';
import type { SaddleCardigan, SaddleCardiganSize } from './garment';
import { castOnSum, afterSlantSum, bodyFromSlant } from './garment';

function roundBy(v: number, mode: Rounding): number {
  if (mode === 'floor') return Math.floor(v);
  if (mode === 'ceil') return Math.ceil(v);
  return Math.round(v);
}

/** 一次换算的完整过程，便于在 UI 上向用户展示「为什么是这个数」 */
export interface Rescaled {
  /** 原始数值（针或行） */
  fromValue: number;
  /** 换算出的物理长度 cm */
  physicalCm: number;
  /** 按新密度算出的原始数值（未对齐） */
  raw: number;
  /** 对齐模数后的最终数值 */
  result: number;
  /** 对齐带来的偏移量，正数表示多给了 */
  delta: number;
}

/**
 * 针数换算。
 *
 * @param multiple 模数约束。1 = 不约束；4 = 2x2 罗纹；10 = 10 针花样
 */
export function rescaleStitches(
  sts: number,
  from: Density,
  to: Density,
  multiple = 1,
  mode: Rounding = 'round',
): Rescaled {
  if (sts < 0) throw new RangeError(`针数不能为负，收到 ${sts}`);
  if (multiple <= 0) throw new RangeError(`模数必须为正整数，收到 ${multiple}`);

  const cm = sts / stsPerCm(from);
  const raw = cm * stsPerCm(to);
  const rounded = roundBy(raw, mode);
  const result = multiple > 1 ? alignNearest(rounded, multiple) : rounded;

  return { fromValue: sts, physicalCm: cm, raw, result, delta: result - rounded };
}

/**
 * 行数换算。棒针以正反 2 行为一个操作单位，默认对齐偶数，
 * 否则最后一次加减针会落空（《编织尺寸调整》p55）。
 */
export function rescaleRows(
  rows: number,
  from: Density,
  to: Density,
  evenOnly = true,
  mode: Rounding = 'round',
): Rescaled {
  if (rows < 0) throw new RangeError(`行数不能为负，收到 ${rows}`);
  const cm = rows / rowsPerCm(from);
  const raw = cm * rowsPerCm(to);
  const rounded = roundBy(raw, mode);
  const result = evenOnly ? alignParity(rounded, 'even') : rounded;

  return { fromValue: rows, physicalCm: cm, raw, result, delta: result - rounded };
}

/** 门襟：保持物理宽度不变，重算 1+2n 里的 n */
export function rescaleBandRepeats(
  repeats: number,
  from: Density,
  to: Density,
): { from: number; to: number; physicalCm: number } {
  if (repeats <= 0) throw new RangeError(`门襟重复次数必须为正整数，收到 ${repeats}`);
  const bandSts = 1 + repeats * 2;
  const cm = bandSts / stsPerCm(from);
  const rawSts = cm * stsPerCm(to);

  // 9 针 = 1 + 2×4。反解 n 时，边针那 1 针不参与缩放，
  // 否则边针会随密度一起变宽，门襟边缘会歪。
  const bodySts = rawSts - 1;
  const newRepeats = Math.max(1, Math.round(bodySts / 2));

  return { from: repeats, to: newRepeats, physicalCm: cm };
}

/**
 * 把整份马鞍肩开衫图解换算到新密度。
 *
 * 各部位独立换算后，总数一律**重新推导**而不是沿用旧值，
 * 保证结果一定自洽（起针分解、斜肩总数、身体针数三者天然对齐）。
 */
export function rescaleSaddleCardigan(
  pattern: SaddleCardigan,
  to: Density,
): { pattern: SaddleCardigan; details: Record<string, Rescaled> } {
  const from = pattern.density;
  const details: Record<string, Rescaled> = {};

  const bandInfo = rescaleBandRepeats(pattern.bandRepeats, from, to);
  const newBand = 1 + bandInfo.to * 2;

  const sizes: SaddleCardiganSize[] = pattern.sizes.map((s) => {
    const conv = (key: string, value: number) => {
      const r = rescaleStitches(value, from, to);
      details[`${s.label}.${key}`] = r;
      return r.result;
    };

    const front = conv('front', s.front);
    const shoulder = conv('shoulder', s.shoulder);
    const back = conv('back', s.back);
    const slantFront = conv('slantFront', s.slantFront);
    const slantSleeve = conv('slantSleeve', s.slantSleeve);
    const slantBack = conv('slantBack', s.slantBack);
    const sleeveOnHold = conv('sleeveOnHold', s.sleeveOnHold);
    const underarm = conv('underarmCastOn', s.underarmCastOn);

    const next: SaddleCardiganSize = {
      label: s.label,
      band: newBand,
      front,
      shoulder,
      back,
      slantFront,
      slantSleeve,
      slantBack,
      sleeveOnHold,
      underarmCastOn: underarm,
      underarmPickUp: s.underarmPickUp,
      slantSts: s.slantSts, // 斜肩针是结构针，不随密度缩放
      castOn: 0,
      afterYoke: 0,
      afterSlant: 0,
      bodySts: 0,
    };

    // 三个总数全部重新推导，保证内部自洽
    next.castOn = castOnSum(next);
    next.afterSlant = afterSlantSum(next);
    next.bodySts = bodyFromSlant(next);

    // 育克末总数只知道结果、没有部位明细，按密度比例整体缩放
    const yokeRatio = stsPerCm(to) / stsPerCm(from);
    next.afterYoke = Math.round(s.afterYoke * yokeRatio);

    return next;
  });

  return {
    pattern: {
      ...pattern,
      density: to,
      bandRepeats: bandInfo.to,
      sizes,
    },
    details,
  };
}

/** 把一款图解换算到多个尺码各自对应的密度（同款不同线） */
export function rescaleToMany(
  pattern: SaddleCardigan,
  targets: Density[],
): SaddleCardigan[] {
  return targets.map((d) => rescaleSaddleCardigan(pattern, d).pattern);
}

export { alignDown, alignUp };
