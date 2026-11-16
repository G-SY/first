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
import type { SaddleRowBaseline } from './rows';
import { castOnSum, bodyFromSlant } from './garment';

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
    const sleeveOnHold = conv('sleeveOnHold', s.sleeveOnHold);
    const underarm = conv('underarmCastOn', s.underarmCastOn);

    // 行数节奏也要跟着密度走：同一段物理高度，在新密度下对应不同的行数。
    // 短行每次加 4 针 → 行数直接就是加针次数；
    // 育克与斜肩每 2 行一轮 → 行数必须取偶，否则最后一轮加针落不满。
    const shortRowRowsOld = (s.shortRowEnd - s.castOn) / 4;
    const yokeRowsOld = ((s.afterYoke - s.shortRowEnd) / 4) * 2;
    const slantRowsOld = ((s.afterSlant - s.afterYoke) / 8) * 2;

    const shortRowRowsNew = Math.max(1, rescaleRows(shortRowRowsOld, from, to, false).result);
    const yokeRowsNew = Math.max(2, alignParity(rescaleRows(yokeRowsOld, from, to).result, 'even'));
    const slantRowsNew = Math.max(2, alignParity(rescaleRows(slantRowsOld, from, to).result, 'even'));

    const next: SaddleCardiganSize = {
      label: s.label,
      band: newBand,
      front,
      shoulder,
      back,
      shortRowEnd: 0,
      afterYoke: 0,
      afterSlant: 0,
      slantFront,
      slantSleeve,
      slantBack: 0,
      sleeveOnHold,
      underarmCastOn: underarm,
      underarmPickUp: s.underarmPickUp,
      slantSts: s.slantSts, // 斜肩针是结构针，不随密度缩放
      castOn: 0,
      bodySts: 0,
    };

    // 全部总数按「起针 → 短行 → 育克 → 斜肩」的加针节奏重新推导，
    // 保证每一段的加针次数都是整数，不会出现「最后一轮加不完」。
    next.castOn = castOnSum(next);
    next.shortRowEnd = next.castOn + 4 * shortRowRowsNew;
    next.afterYoke = next.shortRowEnd + 4 * (yokeRowsNew / 2);
    next.afterSlant = next.afterYoke + 8 * (slantRowsNew / 2);

    // 后背吸收取整误差，让斜肩末各部位合计精确等于总数
    next.slantBack =
      next.afterSlant - (next.band * 2 + slantFront * 2 + slantSleeve * 2 + next.slantSts * 4);
    next.bodySts = bodyFromSlant(next);

    return next;
  });

  // 行数基准表存的也是「原密度下的行数」——换密度后同样的物理长度对应不同行数，
  // 这张表必须一起缩放，否则衣长守恒（短行+育克+斜肩+身体）会当场破掉。
  const newRows: Record<string, SaddleRowBaseline> = {};
  for (const [label, r] of Object.entries(pattern.rows ?? {})) {
    const rows = (v: number) => Math.max(1, rescaleRows(v, from, to, false).result);
    newRows[label] = {
      bodyEndRow: rows(r.bodyEndRow),
      bottomRibRows: rows(r.bottomRibRows),
      yokeEndRow: rows(r.yokeEndRow),
      firstButtonholeRow: rows(r.firstButtonholeRow),
      buttonholeSpacing: rows(r.buttonholeSpacing),
      buttonholeCount: r.buttonholeCount,
      // 袖口剩多少针是「针数」，不是行数
      cuffSts: rescaleStitches(r.cuffSts, from, to).result,
    };
  }

  return {
    pattern: {
      ...pattern,
      density: to,
      bandRepeats: bandInfo.to,
      sizes,
      ...(pattern.rows ? { rows: newRows } : {}),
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
