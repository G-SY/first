/**
 * 行数节奏 —— 把「针数账本」翻译成「能照着织的行数」
 *
 * 针数对了只是第一步：真织的时候手上拿的是行号，不是总数。
 * 这一层解决三个问题：
 *   1. 每一段织几行（短行 / 育克 / 斜肩 / 身体 / 罗纹）
 *   2. 加针怎么排（每几行加一次、加几次）
 *   3. 总行数守恒（胸围变了育克变长，身体就得变短，衣长不变）
 *
 * 行数不是凭空设的：从原图解反推出一个恒等式——
 *
 *     短行行数 + 育克行数 + 斜肩行数 + 身体行数 = 107（常数，对应衣长 60cm）
 *
 * 三条尺码都精确成立（10+22+22+53 / 12+24+24+47 / 14+26+26+41）。
 * 所以任意胸围下，育克多织几行，身体就自动少几行，衣长不会漂。
 */

import type { SaddleCardigan, SaddleCardiganSize } from './garment';
import { rowsPerCm } from './density';

/** 从原图解整理出的行数基准（只存推导不出来的部分） */
export interface SaddleRowBaseline {
  /** 换细针织底边罗纹前，所在行（从育克行1 起算），原图解 97 (95, 93) */
  bodyEndRow: number;
  /** 底边罗纹行数，原图解 9 */
  bottomRibRows: number;
  /** 育克段结束时所在行（从育克行1 起算），原图解 22 (24, 26) */
  yokeEndRow: number;
  /** 第一个纽洞所在行（从育克行1 起算），原图解 12 (10, 8) */
  firstButtonholeRow: number;
  /** 纽洞间隔行数，原图解 18 */
  buttonholeSpacing: number;
  /** 育克段之后还要开几个纽洞，原图解 6（加上领边那 1 个共 7 个） */
  buttonholeCount: number;
  /** 换细针织袖口罗纹前的袖子针数，原图解 44 (49, 54) */
  cuffSts: number;
}

export interface RowPlan {
  /** 短行行数，每行加 4 针 */
  shortRowRows: number;
  /** 育克行数，每 2 行加 4 针 */
  yokeRows: number;
  yokeRounds: number;
  /** 斜肩段行数，每 2 行加 8 针 */
  slantRows: number;
  slantRounds: number;
  /** 斜肩段结束时所在行（从育克行1 起算） */
  slantEndRow: number;
  /** 身体平针行数（斜肩末 → 换细针） */
  bodyRows: number;
  /** 换细针所在行（从育克行1 起算） */
  bodyEndRow: number;
  /** 底边罗纹行数 */
  bottomRibRows: number;
  /**
   * 从「育克第 1 行」起算的总行数（含底边罗纹），**不含后领短行**。
   * 纽洞行号用的就是这个基准，所以它不能随便改。
   * 要标「整件共 N 行」请用 garmentRows。
   */
  totalRows: number;
  /** 整件总行数 = 后领短行 + totalRows。标在图上、写给用户的都是这个数 */
  garmentRows: number;
  /** 纽洞：行号列表（从育克行1 起算） */
  buttonholeRows: number[];
  /** 袖子：腋下挑针后总针数 */
  sleevePickUp: number;
  /** 袖子：减针前平织圈数 */
  sleevePlainBefore: number;
  /** 袖子：每隔几圈减一次 */
  sleeveDecreaseEvery: number;
  /** 袖子：减针次数（每次减 2 针） */
  sleeveDecreaseTimes: number;
  /** 袖子：减到多少针后换细针 */
  sleeveCuffSts: number;
  /** 袖子：减针结束后平织圈数 */
  sleevePlainAfter: number;
  /** 袖口罗纹圈数 */
  cuffRibRows: number;
}

/** 袖子的固定节奏（来自原图解，各尺码相同） */
const SLEEVE_PLAIN_BEFORE = 9;
const SLEEVE_DECREASE_EVERY = 10;
const SLEEVE_PLAIN_AFTER = 9;
const CUFF_RIB_ROWS = 8;

function pickBaseline(
  pattern: SaddleCardigan,
  size: SaddleCardiganSize,
): { base: SaddleCardiganSize; rows: SaddleRowBaseline } {
  const table = pattern.rows;
  if (!table) {
    throw new Error('这份图解没有行数基准数据，无法推算行数节奏');
  }
  const candidates = pattern.sizes.filter((s) => table[s.label]);
  if (candidates.length === 0) {
    throw new Error('行数基准表里没有任何可用尺码');
  }
  const base = candidates.reduce((best, cur) =>
    Math.abs(cur.bodySts - size.bodySts) < Math.abs(best.bodySts - size.bodySts) ? cur : best,
  );
  return { base, rows: table[base.label]! };
}

/**
 * 推算出整套行数节奏。
 * 传入的 size 可以是 pattern 自带的尺码，也可以是 fitByBust 生成的自定义尺码。
 */
export function planRows(pattern: SaddleCardigan, size: SaddleCardiganSize): RowPlan {
  const { base, rows } = pickBaseline(pattern, size);

  const shortRowRows = (size.shortRowEnd - size.castOn) / 4;
  const yokeRows = ((size.afterYoke - size.shortRowEnd) / 4) * 2;
  const yokeRounds = yokeRows / 2;
  const slantRows = ((size.afterSlant - size.afterYoke) / 8) * 2;
  const slantRounds = slantRows / 2;

  // 衣长守恒：短行 + 育克 + 斜肩 + 身体 = 常数
  const baseShortRows = (base.shortRowEnd - base.castOn) / 4;
  const totalToHem = baseShortRows + rows.bodyEndRow;
  const bodyRows = Math.max(2, totalToHem - shortRowRows - yokeRows - slantRows);

  const slantEndRow = yokeRows + slantRows;
  const bodyEndRow = slantEndRow + bodyRows;
  const totalRows = bodyEndRow + rows.bottomRibRows;

  // 纽洞：第一个纽洞固定落在「育克行 N」处，之后每 18 行一个
  const buttonholeRows: number[] = [];
  const firstHandle = Math.max(2, rows.firstButtonholeRow + (yokeRows - rows.yokeEndRow));
  for (let i = 0; i < rows.buttonholeCount; i++) {
    const row = firstHandle + i * rows.buttonholeSpacing;
    if (row >= totalRows) break;
    buttonholeRows.push(row);
  }

  // 袖子：挑针后总针数 → 按比例收到袖口
  const sleevePickUp = size.slantSleeve + (size.underarmPickUp ?? size.underarmCastOn);
  const k = sleevePickUp / (base.slantSleeve + (base.underarmPickUp ?? base.underarmCastOn));
  let cuffSts = Math.max(2, Math.round(rows.cuffSts * k));
  // 每次减 2 针，所以差值必须是偶数
  if ((sleevePickUp - cuffSts) % 2 !== 0) cuffSts -= 1;
  const sleeveDecreaseTimes = (sleevePickUp - cuffSts) / 2;

  return {
    shortRowRows,
    yokeRows,
    yokeRounds,
    slantRows,
    slantRounds,
    slantEndRow,
    bodyRows,
    bodyEndRow,
    bottomRibRows: rows.bottomRibRows,
    totalRows,
    garmentRows: shortRowRows + totalRows,
    buttonholeRows,
    sleevePickUp,
    sleevePlainBefore: SLEEVE_PLAIN_BEFORE,
    sleeveDecreaseEvery: SLEEVE_DECREASE_EVERY,
    sleeveDecreaseTimes: Math.max(0, sleeveDecreaseTimes),
    sleeveCuffSts: cuffSts,
    sleevePlainAfter: SLEEVE_PLAIN_AFTER,
    cuffRibRows: CUFF_RIB_ROWS,
  };
}

/** 行数换算成厘米，便于在教程里标注长度 */
export function planCm(pattern: SaddleCardigan, rows: number): number {
  return rows / rowsPerCm(pattern.density);
}
