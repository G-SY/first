import { describe, it, expect } from 'vitest';
import {
  NA_YI_JIAN_CARDIGAN,
  validateSaddleCardigan,
  afterSlantSum,
  bodyFromSlant,
} from '../src/core/garment';
import { fitByBust, bustOf, bustTable, BUST_RANGE } from '../src/core/fit';
import { densityFromGauge } from '../src/core/density';
import { rescaleSaddleCardigan } from '../src/core/rescale';

const P = NA_YI_JIAN_CARDIGAN;

/** 把生成的单个尺码塞回 pattern，交给自洽校验 */
function check(pattern: typeof P, size: typeof P.sizes[number]) {
  return validateSaddleCardigan({ ...pattern, sizes: [size] });
}

describe('fit —— 按成衣胸围反推针数', () => {
  it('反推原图解三码的胸围：105 / 115 / 124cm', () => {
    const table = bustTable(P);
    expect(table['1']).toBe(105);
    expect(table['2']).toBe(115);
    expect(table['3']).toBe(124);
  });

  it('拿原尺码自己的胸围回推，能复现原来的数字', () => {
    // 1 码：身体 167 针（含门襟 9 针），折 105.3cm
    const r1 = fitByBust(P, bustOf(P, P.sizes[0]!));
    expect(r1.baseLabel).toBe('1');
    expect(r1.size.bodySts).toBe(167);
    expect(r1.size.sleeveOnHold).toBe(51);
    expect(r1.size.afterSlant).toBe(263);
    expect(r1.size.afterYoke).toBe(175);

    // 3 码：身体 195 针，折 124cm
    const r3 = fitByBust(P, bustOf(P, P.sizes[2]!));
    expect(r3.baseLabel).toBe('3');
    expect(r3.size.bodySts).toBe(195);
    expect(r3.size.sleeveOnHold).toBe(59);
    expect(r3.size.afterSlant).toBe(303);
  });

  it('生成的尺码全部通过自洽校验（起针、斜肩、身体三本账）', () => {
    for (const bust of [70, 85, 92, 98, 105, 115, 124, 140, 155]) {
      const { size } = fitByBust(P, bust);
      expect(check(P, size), `胸围 ${bust}cm 的尺码不自洽`).toEqual([]);
      expect(afterSlantSum(size)).toBe(size.afterSlant);
      expect(bodyFromSlant(size)).toBe(size.bodySts);
    }
  });

  it('原图解已有的尺码必须被精确复现，而不是"差不多"', () => {
    // 这是整个 fit 模块的回归底线：用户填 115cm 时，
    // 出来的数字应该和作者写的 2 码一模一样
    for (const s of P.sizes) {
      const { size } = fitByBust(P, bustOf(P, s));
      expect(size.bodySts, `${s.label} 码身体针数`).toBe(s.bodySts);
      expect(size.sleeveOnHold, `${s.label} 码袖壮`).toBe(s.sleeveOnHold);
      expect(size.afterSlant, `${s.label} 码斜肩末`).toBe(s.afterSlant);
      expect(size.afterYoke, `${s.label} 码育克末`).toBe(s.afterYoke);
    }
  });

  it('胸围越大，身体和袖子单调递增', () => {
    const budgets = [80, 90, 100, 110, 120, 130, 140];
    const bodies = budgets.map((b) => fitByBust(P, b).size.bodySts);
    const sleeves = budgets.map((b) => fitByBust(P, b).size.sleeveOnHold);
    for (let i = 1; i < budgets.length; i++) {
      expect(bodies[i]!).toBeGreaterThan(bodies[i - 1]!);
      expect(sleeves[i]!).toBeGreaterThanOrEqual(sleeves[i - 1]!);
    }
  });

  it('领口起针不随胸围变 —— 领口由头围决定，不由胸围兜底', () => {
    const castOns = [70, 95, 120, 150].map((b) => fitByBust(P, b).size.castOn);
    expect(new Set(castOns).size).toBe(1);
    expect(castOns[0]).toBe(91);
  });

  it('98cm 这种原图解没有的尺寸也能给出合理结果', () => {
    const { size, actualBustCm, baseLabel } = fitByBust(P, 98);
    // 起针 91 是奇数，短行每次 +4 不改奇偶，所以身体针数只能落在特定 mod 4 余数上，
    // 实际胸围与目标最多差 2 针（≈1.3cm）——这是原理性上限，不是精度不足。
    expect(Math.abs(actualBustCm - 98)).toBeLessThanOrEqual(1.4);
    expect(['1', '2']).toContain(baseLabel);
    // 身体针数 = round(98 × 1.5) + 9 = 156，再对齐到 mod 4 → 155
    expect(size.bodySts).toBe(155);
    expect(afterSlantSum(size)).toBe(size.afterSlant);
  });

  it('超出 60~160cm 直接报错，不猜', () => {
    expect(() => fitByBust(P, BUST_RANGE.min - 1)).toThrow(RangeError);
    expect(() => fitByBust(P, BUST_RANGE.max + 1)).toThrow(RangeError);
    expect(() => fitByBust(P, NaN)).toThrow(RangeError);
  });

  it('换密度后按胸围生成，依然自洽且胸围不漂', () => {
    // 换成 18 针 × 24 行的线
    const { pattern: rescaled } = rescaleSaddleCardigan(P, densityFromGauge(18, 24));
    for (const bust of [92, 100, 110]) {
      const { size, actualBustCm } = fitByBust(rescaled, bust);
      expect(check(rescaled, size)).toEqual([]);
      // 密度变了，但同样的胸围必须还是同样的成品尺寸（mod 4 对齐带来 ≤2 针误差）
      expect(Math.abs(actualBustCm - bust)).toBeLessThanOrEqual(1.4);
      // 18 针/cm 更密，同一胸围需要更多针
      expect(size.bodySts).toBeGreaterThan(fitByBust(P, bust).size.bodySts);
    }
  });
});
