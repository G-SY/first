import { describe, it, expect } from 'vitest';
import { toSts, toRows, alignDown, alignUp, alignNearest, alignParity } from '../src/core/convert';
import { densityFromGauge, stsPerCm, rowsPerCm } from '../src/core/density';

const D = densityFromGauge(21, 31); // 21 针 x 31 行 = 10cm x 10cm

describe('density —— 密度', () => {
  it('换算成每厘米', () => {
    expect(stsPerCm(D)).toBeCloseTo(2.1);
    expect(rowsPerCm(D)).toBeCloseTo(3.1);
  });

  it('缺少行密度时，凡是需要行数的计算都直接报错，不瞎猜默认值', () => {
    const noRows = densityFromGauge(12); // 妮娜开衫那种「8mm 针织平针定型后，12针 = 10cm」
    expect(() => rowsPerCm(noRows)).toThrow(/行密度/);
  });
});

describe('convert —— 尺寸与针数行数', () => {
  it('复现《编织尺寸调整》p55 的针数计算', () => {
    const d = densityFromGauge(18); // 1.8 针/cm
    // 下摆 46cm x 1.8 = 82.8 → 83 针
    expect(toSts(46, d)).toBe(83);
    // 领窝宽 16cm x 1.8 = 28.8 → 29 针
    expect(toSts(16, d)).toBe(29);
    // 肩宽 9.5cm x 1.8 = 17.1 → 17 针
    expect(toSts(9.5, d)).toBe(17);
  });

  it('复现书中行数计算里的偶数修正', () => {
    const d = densityFromGauge(18, 24); // 2.4 行/cm
    // 肋边长 25.5cm x 2.4 = 61.2 → 61，书中修正为 62（必须偶数行）
    expect(toRows(25.5, d)).toBe(61);
    expect(alignParity(toRows(25.5, d), 'even')).toBe(62);
    // 袖窿深 18cm x 2.4 = 43.2 → 43 → 44
    expect(alignParity(toRows(18, d), 'even')).toBe(44);
  });

  it('模数对齐：2x2 罗纹要 4 的倍数', () => {
    expect(alignDown(112, 4)).toBe(112);
    expect(alignDown(111, 4)).toBe(108);
    expect(alignUp(111, 4)).toBe(112);
    expect(alignNearest(109, 4)).toBe(108);
    expect(alignNearest(111, 4)).toBe(112);
    // 平局时取下界：宁可少一针，也不超出目标尺寸
    expect(alignNearest(110, 4)).toBe(108);
  });

  it('模数对齐：10 针花样的 10+1 倍数', () => {
    // 41 针要排 4 组 10 针花样 + 1 边缘针
    expect(alignDown(41, 10) + 1).toBe(41);
    expect(alignDown(45, 10) + 1).toBe(41);
  });
});
