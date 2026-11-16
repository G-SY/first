/**
 * 编织密度
 *
 * 行业习惯用「10cm 内的针数和行数」表示密度，例如 `21针 x 31行 = 10cm x 10cm`。
 * 个别图解只给针数不给行数（如「8mm 针织平针定型后，12针 = 10cm」），
 * 此时行密度为 undefined，凡需要行数的推算都必须显式拒绝，而不是猜一个默认值。
 */
export interface Density {
  /** 横向密度：10cm 内的针数 */
  stsPer10cm: number;
  /** 纵向密度：10cm 内的行数；未知时省略 */
  rowsPer10cm?: number;
}

/** 1cm 对应多少针 */
export function stsPerCm(density: Density): number {
  return density.stsPer10cm / 10;
}

/** 1cm 对应多少行；缺失时抛错 */
export function rowsPerCm(density: Density): number {
  if (density.rowsPer10cm === undefined) {
    throw new Error('该图解只给出了针密度，缺少行密度，无法推算行数');
  }
  return density.rowsPer10cm / 10;
}

/** 从试片实测数据构造密度 */
export function densityFromGauge(sts: number, rows?: number): Density {
  const d: Density = { stsPer10cm: sts };
  if (rows !== undefined) d.rowsPer10cm = rows;
  return d;
}
