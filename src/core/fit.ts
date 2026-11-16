/**
 * 按成衣尺寸反推整套针数
 *
 * `rescale` 解决的是「换线」——同一尺寸、换密度、重算针数。
 * 这里解决的是「换人」——同一份图解，织成任意胸围。
 *
 * 做法不是凭空建模，而是「以最接近的原尺码为基准」：
 * 保住原作者的版型比例（领口分针、袖壮与身体的比例、育克与斜肩的比例），
 * 只把随胸围线性变化的部分重算。这样出来的图解「味道」不变，只是整体放大/缩小。
 *
 * 自洽性靠两招保证：
 *   1. afterSlant 由 bodySts 反推（而不是独立估算），身体账目天然平；
 *   2. 所有取整误差都塞给 slantBack，让 afterSlantSum 精确等于 afterSlant。
 */

import { stsPerCm } from './density';
import type { SaddleCardigan, SaddleCardiganSize } from './garment';

/** 支持的成衣胸围范围（cm）。超出基本是输错了，不是真要织 */
export const BUST_RANGE = { min: 60, max: 160 } as const;

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

/** 反推某个尺码对应的成衣胸围 */
export function bustOf(pattern: SaddleCardigan, size: SaddleCardiganSize): number {
  return (size.bodySts - size.band) / stsPerCm(pattern.density);
}

/** 原图解各尺码的胸围速查：{ '1': 105.3, '2': 114.7, ... } */
export function bustTable(pattern: SaddleCardigan): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of pattern.sizes) out[s.label] = Math.round(bustOf(pattern, s));
  return out;
}

export interface BustFit {
  size: SaddleCardiganSize;
  /** 实际达成的胸围 —— 取整后与输入会差几毫米 */
  actualBustCm: number;
  /** 参照的原尺码 */
  baseLabel: string;
  /** 育克加针次数（4 处同时加，每轮共加 4 针） */
  yokeIncreases: number;
  /** 斜肩加针次数 */
  slantIncreases: number;
}

export function fitByBust(pattern: SaddleCardigan, bustCm: number): BustFit {
  const { min, max } = BUST_RANGE;
  if (!Number.isFinite(bustCm) || bustCm < min || bustCm > max) {
    throw new RangeError(`成衣胸围需在 ${min}~${max}cm 之间，收到「${bustCm}」`);
  }

  const first = pattern.sizes[0];
  if (!first) throw new RangeError('这份图解没有尺码数据，无法按胸围反推');

  const perCm = stsPerCm(pattern.density);
  const band = first.band;

  // 身体针数 = 胸围针数 + 门襟重叠针数（门襟是叠合的，不计入围度）
  const bodySts = Math.round(bustCm * perCm) + band;

  // 基准尺码：身体针数最接近的那个
  const base = pattern.sizes.reduce((best, cur) =>
    Math.abs(cur.bodySts - bodySts) < Math.abs(best.bodySts - bodySts) ? cur : best,
  );
  const k = bodySts / base.bodySts;
  const baseBust = (base.bodySts - band) / perCm;

  // 袖壮按身体同比例放大；腋下加针每 10cm 胸围微调 1 针
  const sleeveOnHold = Math.max(1, Math.round(base.sleeveOnHold * k));
  const underarmCastOn = clamp(
    Math.round(base.underarmCastOn + (bustCm - baseBust) / 10),
    2,
    8,
  );

  const afterSlant = bodySts + sleeveOnHold * 2 - underarmCastOn * 2;

  // 育克末按比例缩放。
  // 这里**不做取偶**：原图解 175/187/213 三个数本身就奇数偶数混杂，
  // 强行取偶会让基准尺码处复现不出来，反而引入误差。
  const afterYoke = Math.round((base.afterYoke * afterSlant) / base.afterSlant);

  const slantSts = base.slantSts;
  const slantFront = Math.max(1, Math.round(base.slantFront * k));
  const slantSleeve = sleeveOnHold;
  // 后背吸收全部取整误差
  const slantBack = afterSlant - (band * 2 + slantFront * 2 + slantSleeve * 2 + slantSts * 4);

  if (slantBack <= 0) {
    throw new RangeError(`胸围 ${bustCm}cm 算出来的后背针数不合理（${slantBack}），请检查密度`);
  }

  const size: SaddleCardiganSize = {
    label: `${Math.round(bustCm)}cm`,
    castOn: base.castOn,
    band,
    front: base.front,
    shoulder: base.shoulder,
    back: base.back,
    afterYoke,
    afterSlant,
    slantFront,
    slantSleeve,
    slantBack,
    slantSts,
    bodySts,
    sleeveOnHold,
    underarmCastOn,
  };

  return {
    size,
    actualBustCm: (bodySts - band) / perCm,
    baseLabel: base.label,
    yokeIncreases: Math.round((afterYoke - base.castOn) / 4),
    slantIncreases: Math.round((afterSlant - afterYoke) / 4),
  };
}
