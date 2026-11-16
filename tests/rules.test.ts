import { describe, it, expect } from 'vitest';
import {
  easeRange,
  easeMidpoint,
  neckCastOnFactor,
  backNeckWidth,
  slantShoulderHeight,
  armholeStraight,
  armholeDepth,
  sleeveCapHeight,
  sleeveWidth,
  raglanSplit,
  buttonBandStitches,
  buttonholeRows,
} from '../src/core/rules';

describe('rules —— 松量', () => {
  it('三档松量区间', () => {
    expect(easeRange('tight')).toEqual([1, 2]);
    expect(easeRange('fitted')).toEqual([6, 8]);
    expect(easeRange('loose')).toEqual([15, 20]);
  });
  it('中值', () => {
    expect(easeMidpoint('tight')).toBe(1.5);
    expect(easeMidpoint('loose')).toBe(17.5);
  });
});

describe('rules —— 领口起针系数', () => {
  it('半高领 0.8 / 小圆领 0.9 / 低圆领 1.0', () => {
    expect(neckCastOnFactor('halfTurtle')).toBe(0.8);
    expect(neckCastOnFactor('smallRound')).toBe(0.9);
    expect(neckCastOnFactor('lowRound')).toBe(1.0);
  });

  it('复现原文算例：头围 60cm、单股 4 针/cm、半高领 → 192 针', () => {
    const head = 60;
    const stsPerCm = 4;
    const sts = head * neckCastOnFactor('halfTurtle') * stsPerCm;
    expect(sts).toBe(192);
  });
});

describe('rules —— 尺寸经验公式', () => {
  it('后领宽 = 肩宽÷3+4，斜肩高 = 肩宽÷10', () => {
    // 「那一件开衫」成衣身宽 53cm，肩宽取 40cm 量级做验证
    expect(backNeckWidth(39)).toBeCloseTo(17);
    expect(slantShoulderHeight(40)).toBeCloseTo(4);
  });

  it('挂肩：女 +10，男 +11，平肩 +13', () => {
    expect(armholeStraight(90, 'women')).toBe(19);
    expect(armholeStraight(90, 'men')).toBe(20);
    expect(armholeStraight(90, 'women', 'flat')).toBe(22);
  });

  it('袖窿深 = 挂肩 + 斜肩高', () => {
    // 胸围 90、肩宽 40、女、普通肩 → 19 + 4 = 23
    expect(armholeDepth(90, 40)).toBeCloseTo(23);
  });

  it('袖山高 = 胸围÷10+4', () => {
    expect(sleeveCapHeight(90)).toBe(13);
    expect(sleeveCapHeight(100)).toBe(14);
  });

  it('袖壮：女 +3.5，男 +4.5，平肩 +7.5', () => {
    expect(sleeveWidth(90, 'women')).toBeCloseTo(17);
    expect(sleeveWidth(90, 'men')).toBeCloseTo(18);
    expect(sleeveWidth(90, 'women', 'flat')).toBeCloseTo(21);
  });
});

describe('rules —— 插肩分针，对照微信文章的起针表', () => {
  it.each([
    [90, { front: 32, sleeve: 13 }],
    [100, { front: 35, sleeve: 15 }],
    [110, { front: 39, sleeve: 16 }],
    [120, { front: 42, sleeve: 18 }],
    [130, { front: 46, sleeve: 19 }],
  ])('起针 %i 针 → 前后片 %o', (total, expected) => {
    const r = raglanSplit(total);
    expect(r.front).toBe(expected.front);
    expect(r.sleeve).toBe(expected.sleeve);
    // 分配必须不丢针
    expect(r.front * 2 + r.sleeve * 2 + r.stem).toBe(total);
  });

  it('原文表中前后片与袖子的比例约 2.4:1', () => {
    const r = raglanSplit(120);
    expect(r.front / r.sleeve).toBeCloseTo(2.33, 1);
  });
});

describe('rules —— 门襟与纽洞', () => {
  it('9 针门襟 = 1 边针 + (1下1上)×4', () => {
    expect(buttonBandStitches(4)).toBe(9);
  });

  it('复现「那一件开衫」1 码的纽洞行号', () => {
    expect(buttonholeRows(6, 18, 12)).toEqual([12, 30, 48, 66, 84, 102]);
  });

  it('2 码从第 10 行起', () => {
    expect(buttonholeRows(6, 18, 10)).toEqual([10, 28, 46, 64, 82, 100]);
  });

  it('非法输入报错', () => {
    expect(() => buttonBandStitches(0)).toThrow();
    expect(() => buttonholeRows(0, 18, 12)).toThrow();
    expect(() => buttonholeRows(6, 0, 12)).toThrow();
  });
});
