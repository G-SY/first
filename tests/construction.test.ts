import { describe, it, expect } from 'vitest';
import {
  SADDLE_CARDIGAN,
  RAGLAN_CARDIGAN,
  SET_IN_FIVE_PIECE_CARDIGAN,
  checkSupport,
  isSupported,
  phasesFor,
  phaseTitles,
} from '../src/core/construction';

describe('construction —— 支持范围', () => {
  it('从上往下的两款开衫都在支持范围内', () => {
    expect(checkSupport(SADDLE_CARDIGAN)).toEqual([]);
    expect(checkSupport(RAGLAN_CARDIGAN)).toEqual([]);
    expect(isSupported(SADDLE_CARDIGAN)).toBe(true);
  });

  it('从下往上五片缝合不在第一版范围内，且说明原因', () => {
    const issues = checkSupport(SET_IN_FIVE_PIECE_CARDIGAN);
    expect(issues.length).toBeGreaterThan(0);
    expect(issues.map((i) => i.code)).toContain('DIRECTION_UNSUPPORTED');
    expect(issues.map((i) => i.code)).toContain('PIECES_UNSUPPORTED');
    expect(issues.map((i) => i.code)).toContain('COLLAR_UNSUPPORTED');
    expect(isSupported(SET_IN_FIVE_PIECE_CARDIGAN)).toBe(false);
  });
});

describe('construction —— 教程阶段推导', () => {
  it('马鞍肩开衫：起针 → 短行 → 育克 → 斜肩 → 分离 → 身体 → 底边 → 袖子 → 收尾', () => {
    expect(phaseTitles(SADDLE_CARDIGAN)).toEqual([
      '起针',
      '后领短行',
      '育克加针',
      '斜肩加针',
      '分离身体与袖子',
      '身体',
      '底边罗纹',
      '袖子',
      '收尾',
    ]);
  });

  it('门襟连织时没有「挑门襟」阶段', () => {
    const phases = phasesFor(SADDLE_CARDIGAN).map((p) => p.phase);
    expect(phases).not.toContain('band');
  });

  it('插肩开衫：没有独立斜肩阶段，但门襟和领子都要挑', () => {
    const phases = phasesFor(RAGLAN_CARDIGAN).map((p) => p.phase);
    expect(phases).not.toContain('slantIncreases');
    expect(phases).toContain('band');
    expect(phases).toContain('collar');
  });

  it('阶段顺序符合实际编织流程：分离一定在身体之前，身体在底边之前', () => {
    const phases = phasesFor(RAGLAN_CARDIGAN).map((p) => p.phase);
    expect(phases.indexOf('castOn')).toBeLessThan(phases.indexOf('yokeIncreases'));
    expect(phases.indexOf('yokeIncreases')).toBeLessThan(phases.indexOf('separate'));
    expect(phases.indexOf('separate')).toBeLessThan(phases.indexOf('body'));
    expect(phases.indexOf('body')).toBeLessThan(phases.indexOf('bodyRibbing'));
  });

  it('每个阶段都声明了所需输入，方便 UI 提示补参数', () => {
    for (const p of phasesFor(SADDLE_CARDIGAN)) {
      expect(p.title.length).toBeGreaterThan(0);
      expect(p.requires.length).toBeGreaterThan(0);
    }
  });

  it('圆领套衫（无门襟）不会出现挑门襟阶段', () => {
    const pullover = { ...RAGLAN_CARDIGAN, band: undefined } as typeof RAGLAN_CARDIGAN;
    const phases = phasesFor(pullover).map((p) => p.phase);
    expect(phases).not.toContain('band');
    expect(phases).toContain('collar');
  });
});
