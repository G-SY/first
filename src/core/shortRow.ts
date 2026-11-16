/**
 * 引返（short row / 往返针）针数分解
 *
 * 依据：微信文章《套头衫肩部针数引返表 / 开衫分针及引返针数表》
 *
 * 前领引返的分段规律（单侧总针数 → 最大步长）：
 *   ≤ 19 针   → 3,2,1
 *   20 ~ 29   → 4,3,2,1
 *   ≥ 30 针   → 5,4,3,2,1
 *
 * 分解方式：按「最大步长 → 1」循环递减，针数用完为止。
 * 例：17 针（最大步长 3）→ 3,2,1,3,2,1,2,1,1,1，共 10 次 = 20 行。
 * 这是经验手法，不同作者会有差异，因此结果允许上层手动覆盖。
 */

export interface ShortRowPlan {
  /** 每一次引返的针数，按引返发生的先后顺序 */
  steps: number[];
  /** 引返次数 */
  turns: number;
  /** 总行数（每次引返来回 = 2 行） */
  rows: number;
  /** 合计针数，应等于输入 */
  totalSts: number;
}

/** 按单侧总针数给出经验最大步长 */
export function suggestMaxStep(total: number): number {
  if (total <= 0) throw new RangeError(`总针数必须为正整数，收到 ${total}`);
  if (total < 20) return 3;
  if (total < 30) return 4;
  return 5;
}

/**
 * 把单侧引返总针数分解成递减的若干步。
 *
 * @param total   单侧引返总针数
 * @param maxStep 最大步长；省略时按 suggestMaxStep 的经验值
 */
export function splitShortRow(total: number, maxStep?: number): ShortRowPlan {
  if (!Number.isInteger(total) || total <= 0) {
    throw new RangeError(`单侧引返针数必须是正整数，收到 ${total}`);
  }
  const stepMax = maxStep ?? suggestMaxStep(total);
  if (!Number.isInteger(stepMax) || stepMax <= 0) {
    throw new RangeError(`最大步长必须是正整数，收到 ${stepMax}`);
  }

  const steps: number[] = [];
  let remaining = total;
  let current = Math.min(stepMax, total);

  while (remaining > 0) {
    const take = Math.min(current, remaining);
    steps.push(take);
    remaining -= take;
    current -= 1;

    if (current < 1) {
      // 一轮递减结束。重新回到最大步长，但如果剩余不多，
      // 就从更小的步长起步，让领口弧线保持平缓。
      current = Math.min(stepMax, Math.max(1, Math.floor(remaining / 2)));
    }
  }

  return {
    steps,
    turns: steps.length,
    rows: steps.length * 2,
    totalSts: steps.reduce((a, b) => a + b, 0),
  };
}

/** 生成中文描述，例如「3,2,1,3,2,1,2,1,1,1（共 10 次，20 行）」 */
export function formatShortRow(plan: ShortRowPlan): string {
  return `${plan.steps.join(',')}（共 ${plan.turns} 次，${plan.rows} 行）`;
}
