import { describe, it, expect } from 'vitest';
import {
  NA_YI_JIAN_CARDIGAN,
  validateSaddleCardigan,
  castOnSum,
  afterSlantSum,
  bodyFromSlant,
} from '../src/core/garment';

describe('garment —— 从上往下马鞍肩开衫', () => {
  it('「那一件开衫」三个尺码的数据全部自洽', () => {
    const issues = validateSaddleCardigan(NA_YI_JIAN_CARDIGAN);
    expect(issues).toEqual([]);
  });

  it('复现起针分解：9 + 14 + 7 + 31 + 7 + 14 + 9 = 91', () => {
    const s = NA_YI_JIAN_CARDIGAN.sizes[0]!;
    expect(castOnSum(s)).toBe(91);
    expect(s.castOn).toBe(91);
  });

  it('复现斜肩末总数：门襟×2 + 前片×2 + 袖×2 + 后背 + 斜肩针×4', () => {
    const s1 = NA_YI_JIAN_CARDIGAN.sizes[0]!;
    // 18 + 68 + 102 + 71 + 4 = 263
    expect(afterSlantSum(s1)).toBe(263);
    expect(NA_YI_JIAN_CARDIGAN.sizes[2]!.afterSlant).toBe(303);
  });

  it('复现分离后的身体针数：263 − 51×2 + 3×2 = 167', () => {
    for (const s of NA_YI_JIAN_CARDIGAN.sizes) {
      expect(bodyFromSlant(s)).toBe(s.bodySts);
    }
  });

  it('能把「起针分解对不上」这种错误抓出来', () => {
    const broken = structuredClone(NA_YI_JIAN_CARDIGAN);
    broken.sizes[0]!.back = 30; // 少一针
    const issues = validateSaddleCardigan(broken);
    expect(issues.map((i) => i.code)).toContain('CAST_ON_MISMATCH');
  });

  it('能把「分离后身体针数算错」抓出来', () => {
    const broken = structuredClone(NA_YI_JIAN_CARDIGAN);
    broken.sizes[1]!.bodySts = 180;
    const issues = validateSaddleCardigan(broken);
    const hit = issues.find((i) => i.code === 'BODY_MISMATCH');
    expect(hit).toBeDefined();
    expect(hit!.size).toBe('2');
  });

  it('门襟针数与 1+2n 不符时报错', () => {
    const broken = structuredClone(NA_YI_JIAN_CARDIGAN);
    broken.sizes[0]!.band = 8;
    const issues = validateSaddleCardigan(broken);
    expect(issues.some((i) => i.code === 'BAND_MISMATCH')).toBe(true);
  });
});
