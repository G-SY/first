import { describe, it, expect } from 'vitest';
import {
  rescaleStitches,
  rescaleRows,
  rescaleBandRepeats,
  rescaleSaddleCardigan,
} from '../src/core/rescale';
import { NA_YI_JIAN_CARDIGAN, validateSaddleCardigan } from '../src/core/garment';
import { densityFromGauge } from '../src/core/density';

const D15 = densityFromGauge(15, 20); // 那一件开衫原密度
const D18 = densityFromGauge(18, 24);
const D12 = densityFromGauge(12, 16);

describe('rescale —— 针数换算', () => {
  it('换成相同密度时数值不变', () => {
    const r = rescaleStitches(91, D15, D15);
    expect(r.result).toBe(91);
    expect(r.delta).toBe(0);
  });

  it('密度变高则针数变多，且能还原物理宽度', () => {
    // 91 针 @ 1.5 针/cm = 60.67cm；换成 1.8 针/cm → 109.2 针
    const r = rescaleStitches(91, D15, D18);
    expect(r.physicalCm).toBeCloseTo(60.667, 2);
    expect(r.result).toBe(109);
  });

  it('密度变低则针数变少', () => {
    const r = rescaleStitches(91, D15, D12);
    expect(r.result).toBe(73); // 60.667 × 1.2 = 72.8
  });

  it('模数对齐：2x2 罗纹强制取 4 的倍数', () => {
    const raw = rescaleStitches(91, D15, D18);
    const aligned = rescaleStitches(91, D15, D18, 4);
    expect(aligned.result % 4).toBe(0);
    expect(Math.abs(aligned.result - raw.result)).toBeLessThanOrEqual(2);
  });

  it('对齐偏移量会如实报出来，不静默改动', () => {
    const r = rescaleStitches(91, D15, D18, 4);
    expect(r.delta).toBe(r.result - Math.round(r.raw));
  });

  it('非法输入报错', () => {
    expect(() => rescaleStitches(-1, D15, D18)).toThrow();
    expect(() => rescaleStitches(10, D15, D18, 0)).toThrow();
  });
});

describe('rescale —— 行数换算', () => {
  it('行数默认对齐偶数，避免最后一次加减针落空', () => {
    const r = rescaleRows(44, D15, D18);
    expect(r.result % 2).toBe(0);
  });

  it('可以关闭偶数约束', () => {
    const r = rescaleRows(44, D15, D18, false);
    expect(r.result).toBe(Math.round((44 / 2.0) * 2.4));
  });
});

describe('rescale —— 门襟', () => {
  it('门襟保持物理宽度，重算 1+2n 的 n', () => {
    // 9 针 @ 1.5 针/cm = 6cm；换 1.8 针/cm → 约 10.8 针 → n=5 → 11 针
    const r = rescaleBandRepeats(4, D15, D18);
    expect(r.physicalCm).toBeCloseTo(6, 1);
    expect(r.to).toBe(5);
  });

  it('无论怎么换，门襟针数始终是奇数（1+2n）', () => {
    for (const d of [D12, D15, D18]) {
      const r = rescaleBandRepeats(4, D15, d);
      expect(1 + r.to * 2).toBeGreaterThan(0);
      expect((1 + r.to * 2) % 2).toBe(1);
    }
  });
});

describe('rescale —— 整份开衫图解', () => {
  it('换算到原密度时，所有部位保持不变', () => {
    const { pattern } = rescaleSaddleCardigan(NA_YI_JIAN_CARDIGAN, D15);
    for (const s of pattern.sizes) {
      const orig = NA_YI_JIAN_CARDIGAN.sizes.find((o) => o.label === s.label)!;
      expect(s.castOn).toBe(orig.castOn);
      expect(s.bodySts).toBe(orig.bodySts);
      expect(s.afterSlant).toBe(orig.afterSlant);
    }
  });

  it('换算到新密度后，结果依然完全自洽', () => {
    for (const d of [D12, D18]) {
      const { pattern } = rescaleSaddleCardigan(NA_YI_JIAN_CARDIGAN, d);
      expect(validateSaddleCardigan(pattern)).toEqual([]);
    }
  });

  it('密度变高时，起针与身体针数同步变大', () => {
    const { pattern } = rescaleSaddleCardigan(NA_YI_JIAN_CARDIGAN, D18);
    const orig = NA_YI_JIAN_CARDIGAN.sizes[0]!;
    const next = pattern.sizes[0]!;
    expect(next.castOn).toBeGreaterThan(orig.castOn);
    expect(next.bodySts).toBeGreaterThan(orig.bodySts);
  });

  it('换算明细可以逐部位追溯，方便向用户解释', () => {
    const { details } = rescaleSaddleCardigan(NA_YI_JIAN_CARDIGAN, D18);
    const back = details['1.back']!;
    expect(back.fromValue).toBe(31);
    expect(back.physicalCm).toBeCloseTo(20.667, 2);
    expect(back.result).toBe(37);
  });

  it('三个尺码之间保持大小顺序，不会因为四舍五入颠倒', () => {
    const { pattern } = rescaleSaddleCardigan(NA_YI_JIAN_CARDIGAN, D18);
    const bodies = pattern.sizes.map((s) => s.bodySts);
    for (let i = 1; i < bodies.length; i++) {
      expect(bodies[i]!).toBeGreaterThan(bodies[i - 1]!);
    }
  });
});
