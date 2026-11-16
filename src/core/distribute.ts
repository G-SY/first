/**
 * 加减针均匀分配
 *
 * 算法来源：《编织尺寸调整 制图与推算教程》p56「袖下的计算」
 *
 * 典型场景：一段 82 行的袖下，需要两侧各加 12 针，且只在正面行操作
 * （棒针隔行操作，interval = 2）。手工算法如下：
 *
 *   ① 82 行 ÷ 2 = 41 个操作单位
 *   ② 加 12 针 → 间隔数 = 12 + 1 = 13
 *   ③ 41 ÷ 13 = 3 余 2
 *   ④ 商 3 加 1 得 4，用 13 减余数 2 得 11
 *   ⑤ 结果：4 行单位的 2 次，3 行单位的 11 次
 *   ⑥ 乘回 2：每 8 行加 1 针 2 次，每 6 行加 1 针 11 次
 *   ⑦ 最后一个间隔是平织，所以实际加针 12 次
 *
 * 第 ⑦ 条是最容易算错的地方：13 个间隔只对应 12 次加减针。
 */

/** 一段等间隔的加减针节奏 */
export interface DistStep {
  /** 每隔多少行操作一次 */
  everyRows: number;
  /** 这个节奏重复几次 */
  times: number;
}

export interface DistributionResult {
  /** 从密到疏的节奏列表（首段间隔最短或最长取决于 remainderFirst） */
  steps: DistStep[];
  /** 间隔总数 = 加减针次数 + 1 */
  segments: number;
  /** 实际发生的加减针次数（= segments - 1） */
  changes: number;
  /** 被节奏覆盖的行数（= 操作单位数 × interval） */
  coveredRows: number;
  /** 末段平织行数（这段只织不加不减） */
  tailPlainRows: number;
  /** 因行数不是 interval 整数倍而多出的行 */
  remainderRows: number;
  /** 覆盖行数 + 余数行 是否等于输入总行数，且次数吻合 */
  valid: boolean;
}

function assertPositiveInt(n: number, name: string): void {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError(`${name} 必须是正整数，收到 ${n}`);
  }
}

function assertNonNegativeInt(n: number, name: string): void {
  if (!Number.isInteger(n) || n < 0) {
    throw new RangeError(`${name} 必须是非负整数，收到 ${n}`);
  }
}

/**
 * 把 `totalChanges` 次加减针均匀铺进 `totalRows` 行里。
 *
 * @param totalRows    这一段的总行数
 * @param totalChanges 这一段需要发生的加减针总次数（单侧）
 * @param interval     操作频率，2 = 隔一行操作一次（棒针正反面各一行）
 * @param remainderFirst 余数分配的方向。书中的例子是先密后疏，
 *                      但袖窿、领窝等段通常先疏后密，按需选用。
 */
export function distribute(
  totalRows: number,
  totalChanges: number,
  interval = 2,
  remainderFirst = true,
): DistributionResult {
  assertNonNegativeInt(totalRows, 'totalRows');
  assertNonNegativeInt(totalChanges, 'totalChanges');
  assertPositiveInt(interval, 'interval');

  if (totalRows === 0 || totalChanges === 0) {
    return {
      steps: [],
      segments: totalChanges > 0 ? 1 : 0,
      changes: 0,
      coveredRows: 0,
      tailPlainRows: totalRows,
      remainderRows: 0,
      valid: true,
    };
  }

  const units = Math.floor(totalRows / interval);
  const remainderRows = totalRows - units * interval;
  const segments = totalChanges + 1;

  if (units < segments) {
    throw new RangeError(
      `无法在 ${totalRows} 行（每 ${interval} 行一单位，共 ${units} 单位）内` +
        `均匀铺开 ${totalChanges} 次加减针：至少需要 ${segments * interval} 行。` +
        `请减少操作次数、增大行数，或把 interval 调小。`,
    );
  }

  const q = Math.floor(units / segments);
  const r = units % segments;

  const longSteps = segments - r; // 用 q 个单位的间隔数
  const shortSteps = r; // 用 q+1 个单位的间隔数
  const longUnit = q;
  const shortUnit = q + 1;

  // 把较长的一批放在前或后，决定是"先疏后密"还是"先密后疏"
  const steps: DistStep[] = [];
  if (remainderFirst) {
    if (shortSteps > 0) steps.push({ everyRows: shortUnit * interval, times: shortSteps });
    if (longSteps > 0) steps.push({ everyRows: longUnit * interval, times: longSteps });
  } else {
    if (longSteps > 0) steps.push({ everyRows: longUnit * interval, times: longSteps });
    if (shortSteps > 0) steps.push({ everyRows: shortUnit * interval, times: shortSteps });
  }

  const coveredRows = units * interval;
  const lastStep = steps[steps.length - 1];

  return {
    steps,
    segments,
    changes: segments - 1,
    coveredRows,
    tailPlainRows: lastStep ? lastStep.everyRows : 0,
    remainderRows,
    valid: coveredRows + remainderRows === totalRows && segments - 1 === totalChanges,
  };
}

/** 书中的简写记法：每 2 行减 5 针做 2 次 → `2-5-2` */
export function toNotation(res: DistributionResult, stsPerTime: number): string[] {
  return res.steps.map((s) => `${s.everyRows}-${stsPerTime}-${s.times}`);
}

/**
 * 生成中文描述。注意 times 之和是「间隔数」，比实际加减针次数多 1，
 * 末段是平织的，这里显式说明，避免用户照着多加减一次。
 */
export function formatDistribution(res: DistributionResult, action = '加1针'): string {
  if (res.steps.length === 0) return '本段不加不减';
  const parts = res.steps.map((s) => `每${s.everyRows}行${action}×${s.times}`);
  return `${parts.join('，')}（末段${res.tailPlainRows}行为平织，实际${action.replace('1针', '')}${res.changes}次）`;
}
