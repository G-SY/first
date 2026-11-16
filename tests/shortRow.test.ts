import { describe, it, expect } from 'vitest';
import { splitShortRow, suggestMaxStep, formatShortRow } from '../src/core/shortRow';

describe('shortRow —— 引返针数分解', () => {
  it('复现微信文章的前领引返案例：17 针', () => {
    // 原文：17 针 → 3,2,1 / 3,2,1 / 2,1 / 1 / 1，共 10 次 = 20 行
    const plan = splitShortRow(17);
    expect(plan.steps).toEqual([3, 2, 1, 3, 2, 1, 2, 1, 1, 1]);
    expect(plan.turns).toBe(10);
    expect(plan.rows).toBe(20);
    expect(plan.totalSts).toBe(17);
  });

  it('最大步长按总针数分档', () => {
    expect(suggestMaxStep(12)).toBe(3);
    expect(suggestMaxStep(19)).toBe(3);
    expect(suggestMaxStep(20)).toBe(4);
    expect(suggestMaxStep(29)).toBe(4);
    expect(suggestMaxStep(30)).toBe(5);
    expect(suggestMaxStep(45)).toBe(5);
  });

  it('任意总针数都能恰好分解完，不丢针', () => {
    for (let n = 1; n <= 60; n++) {
      const plan = splitShortRow(n);
      expect(plan.totalSts).toBe(n);
      expect(plan.steps.every((s) => s > 0)).toBe(true);
      // 步长不超过该档位的上限
      expect(Math.max(...plan.steps)).toBeLessThanOrEqual(suggestMaxStep(n));
    }
  });

  it('步长整体呈递减趋势，领口才会是圆弧', () => {
    const plan = splitShortRow(17);
    const head = plan.steps.slice(0, 3);
    const tail = plan.steps.slice(-3);
    expect(Math.min(...head)).toBeGreaterThanOrEqual(Math.max(...tail));
  });

  it('可以手动指定最大步长覆盖经验值', () => {
    const plan = splitShortRow(10, 2);
    expect(Math.max(...plan.steps)).toBeLessThanOrEqual(2);
    expect(plan.totalSts).toBe(10);
  });

  it('非法输入直接报错', () => {
    expect(() => splitShortRow(0)).toThrow();
    expect(() => splitShortRow(-3)).toThrow();
    expect(() => splitShortRow(1.5)).toThrow();
  });

  it('中文描述', () => {
    expect(formatShortRow(splitShortRow(17))).toContain('共 10 次，20 行');
  });
});
