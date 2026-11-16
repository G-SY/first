/**
 * 编织经验规则库
 *
 * 来源标注：
 * - [WX]   微信文章《套头衫肩部针数引返表 / 开衫分针及引返针数表》
 * - [BOOK] 《编织尺寸调整 制图与推算教程》
 *
 * 这些都是行业口口相传的经验系数，教材里查不到，但正是「原型法给默认值」的依据。
 * 所有函数只负责「cm ↔ cm」的换算，不涉及针数；针数换算统一走 convert.ts。
 */

export type Gender = 'women' | 'men';

/** 肩型。平肩的人挂肩更深、袖壮更宽 */
export type ShoulderType = 'normal' | 'flat';

/** 松量档位 [WX] */
export type EaseLevel = 'tight' | 'fitted' | 'loose';

/** 领型 [WX] */
export type NeckStyle = 'halfTurtle' | 'smallRound' | 'lowRound';

/**
 * 胸围松量范围（cm）[WX]
 *   紧身 净胸围 +1~2
 *   合身 净胸围 +6~8
 *   宽松 净胸围 +15~20
 */
export function easeRange(level: EaseLevel): readonly [number, number] {
  switch (level) {
    case 'tight':
      return [1, 2] as const;
    case 'fitted':
      return [6, 8] as const;
    case 'loose':
      return [15, 20] as const;
  }
}

/** 取松量区间中值，供「给个默认值」使用 */
export function easeMidpoint(level: EaseLevel): number {
  const [lo, hi] = easeRange(level);
  return (lo + hi) / 2;
}

/**
 * 领口起针系数 [WX]
 *   领口针数 = 头围 × 系数 × 密度
 *   半高领 0.8，小圆领 0.9，低圆领 1.0
 */
export function neckCastOnFactor(style: NeckStyle): number {
  switch (style) {
    case 'halfTurtle':
      return 0.8;
    case 'smallRound':
      return 0.9;
    case 'lowRound':
      return 1.0;
  }
}

/** 后领宽 = 肩宽 ÷ 3 + 4  [WX] */
export function backNeckWidth(shoulderWidth: number): number {
  return shoulderWidth / 3 + 4;
}

/** 斜肩高 = 肩宽 ÷ 10  [WX] */
export function slantShoulderHeight(shoulderWidth: number): number {
  return shoulderWidth / 10;
}

/**
 * 挂肩（袖窿直边高）= 胸围 ÷ 10 + 偏置  [WX]
 *   女 +10，男 +11，平肩 +13
 */
export function armholeStraight(
  bust: number,
  gender: Gender = 'women',
  shoulder: ShoulderType = 'normal',
): number {
  const base = bust / 10;
  if (shoulder === 'flat') return base + 13;
  return base + (gender === 'men' ? 11 : 10);
}

/**
 * 袖窿深 = 挂肩 + 斜肩高  [WX]
 * 注意：这里的「挂肩」是不含斜肩的那段直边。
 */
export function armholeDepth(
  bust: number,
  shoulderWidth: number,
  gender: Gender = 'women',
  shoulder: ShoulderType = 'normal',
): number {
  return armholeStraight(bust, gender, shoulder) + slantShoulderHeight(shoulderWidth);
}

/** 袖山高 = 胸围 ÷ 10 + 4  [WX] */
export function sleeveCapHeight(bust: number): number {
  return bust / 10 + 4;
}

/**
 * 袖壮（袖肥处宽度）= 胸围 × 1.5 ÷ 10 + 偏置  [WX]
 *   女 +3.5，男 +4.5，平肩 +7.5
 */
export function sleeveWidth(
  bust: number,
  gender: Gender = 'women',
  shoulder: ShoulderType = 'normal',
): number {
  const base = (bust * 1.5) / 10;
  if (shoulder === 'flat') return base + 7.5;
  return base + (gender === 'men' ? 4.5 : 3.5);
}

/**
 * 插肩分针 [WX]
 * 查表规律：起针数 = 前后片单片 × 2 + 袖子单片 × 2，
 * 前后片各约占 35%，袖子各约占 15%。
 *
 * 校验：90 → 32/13，100 → 35/15，120 → 42/18，与原表一致。
 */
export function raglanSplit(
  totalSts: number,
  frontPercent = 35,
): { front: number; back: number; sleeve: number; stem: number } {
  if (!Number.isInteger(totalSts) || totalSts <= 0) {
    throw new RangeError(`起针数必须是正整数，收到 ${totalSts}`);
  }
  // 用整数百分比而不是 0.35，避免 90×0.35 = 31.4999… 这类浮点误差
  const front = Math.round((totalSts * frontPercent) / 100);
  const sleeve = Math.round((totalSts - front * 2) / 2);
  const stem = totalSts - front * 2 - sleeve * 2;
  return { front, back: front, sleeve, stem };
}

/**
 * 1x1 罗纹门襟针数：1 针边针 + 2n 针（1下1上重复 n 次）
 * 「那一件开衫」的 9 针门襟 = 1 + 2×4
 */
export function buttonBandStitches(repeats: number): number {
  if (!Number.isInteger(repeats) || repeats <= 0) {
    throw new RangeError(`门襟重复次数必须是正整数，收到 ${repeats}`);
  }
  return 1 + repeats * 2;
}

/**
 * 纽洞行号 [参考「那一件开衫」]
 * 每 spacing 行开一个，共 count 个，第一个在 firstRow。
 * 例：1 码 → 12, 30, 48, 66, 84, 102（第一个 12，间隔 18，共 6 个）
 */
export function buttonholeRows(count: number, spacing: number, firstRow: number): number[] {
  if (!Number.isInteger(count) || count <= 0) {
    throw new RangeError(`纽洞数量必须是正整数，收到 ${count}`);
  }
  if (!Number.isInteger(spacing) || spacing <= 0) {
    throw new RangeError(`纽洞间隔必须是正整数，收到 ${spacing}`);
  }
  return Array.from({ length: count }, (_, i) => firstRow + i * spacing);
}
