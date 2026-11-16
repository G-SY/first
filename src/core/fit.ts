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

/** 把 n 微调到 mod 4 余数为 target 的最近值（最多差 2 针） */
function alignMod4(n: number, target: number): number {
  const r = ((n % 4) + 4) % 4;
  const up = (target - r + 4) % 4; // 需要加多少
  return up <= 2 ? n + up : n - (4 - up);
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
  const castOn = first.castOn;

  // 身体针数 = 胸围针数 + 门襟重叠针数（门襟是叠合的，不计入围度）
  const bodyRaw = Math.round(bustCm * perCm) + band;

  // 基准尺码：身体针数最接近的那个
  const base = pattern.sizes.reduce((best, cur) =>
    Math.abs(cur.bodySts - bodyRaw) < Math.abs(best.bodySts - bodyRaw) ? cur : best,
  );
  const k = bodyRaw / base.bodySts;
  const baseBust = (base.bodySts - band) / perCm;

  // 袖壮按身体同比例放大；腋下加针每 10cm 胸围微调 1 针
  const sleeveOnHold = Math.max(1, Math.round(base.sleeveOnHold * k));
  const underarmCastOn = clamp(
    Math.round(base.underarmCastOn + (bustCm - baseBust) / 10),
    2,
    8,
  );

  // ★ 数论约束：起针 castOn 与短行每次 +4，决定了「斜肩末 − 起针」必须是 4 的倍数；
  //   而斜肩末 = 身体 + 2×袖壮 − 2×腋下，所以身体针数只能取特定余数（mod 4）。
  //   原图解三码恰好都满足，这里显式对齐，最多微调 ±2 针（≈1.3cm）。
  const wantMod = (((castOn - 2 * sleeveOnHold + 2 * underarmCastOn) % 4) + 4) % 4;
  const bodySts = alignMod4(bodyRaw, wantMod);

  const afterSlant = bodySts + sleeveOnHold * 2 - underarmCastOn * 2;

  // 短行只跟后领落差有关，不随胸围变
  const shortRowRows = (base.shortRowEnd - base.castOn) / 4;
  const shortRowEnd = castOn + shortRowRows * 4;

  // 育克 + 斜肩 = 总轮数；斜肩每轮加 8 针（占 2 个「4 针单位」），
  // 所以 总轮数 = 育克轮数 + 2 × 斜肩轮数，育克轮数必须与总轮数同奇偶。
  const totalRounds = (afterSlant - shortRowEnd) / 4;
  const baseTotalRounds = (base.afterSlant - base.shortRowEnd) / 4;
  const baseYokeRounds = (base.afterYoke - base.shortRowEnd) / 4;

  let yokeRounds = Math.round((baseYokeRounds * totalRounds) / baseTotalRounds);
  if ((totalRounds - yokeRounds) % 2 !== 0) {
    // 与总轮数奇偶不同，退一格更接近原版型的比例
    yokeRounds -= 1;
  }
  yokeRounds = clamp(yokeRounds, 1, totalRounds - 2);
  const slantRounds = (totalRounds - yokeRounds) / 2;

  const afterYoke = shortRowEnd + 4 * yokeRounds;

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
    castOn,
    band,
    front: base.front,
    shoulder: base.shoulder,
    back: base.back,
    shortRowEnd,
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
