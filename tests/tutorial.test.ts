import { describe, it, expect } from 'vitest';
import { buildSaddleTutorial, renderTutorial, describeDensity } from '../src/core/tutorial';
import { NA_YI_JIAN_CARDIGAN } from '../src/core/garment';

describe('tutorial —— 从结构数据生成教程', () => {
  it('1 码能生成完整阶段骨架', () => {
    const t = buildSaddleTutorial(NA_YI_JIAN_CARDIGAN, '1');
    const titles = t.sections.map((s) => s.title);
    expect(titles).toEqual([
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

  it('起针阶段给出分解，且合计等于起针数', () => {
    const t = buildSaddleTutorial(NA_YI_JIAN_CARDIGAN, '1');
    const castOn = t.sections.find((s) => s.phase === 'castOn')!;
    expect(castOn.lines[0]!.text).toContain('起 91 针');
    expect(castOn.lines[0]!.stitchCount).toBe(91);
    expect(castOn.lines[1]!.text).toContain('= 91');
  });

  it('斜肩阶段给出分针校验式，且总数与图解一致', () => {
    const t = buildSaddleTutorial(NA_YI_JIAN_CARDIGAN, '1');
    const slant = t.sections.find((s) => s.phase === 'slantIncreases')!;
    expect(slant.lines[0]!.stitchCount).toBe(263);
    expect(slant.lines[1]!.text).toContain('= 263');
  });

  it('分离阶段同时校验身体针数与单袖针数', () => {
    const t = buildSaddleTutorial(NA_YI_JIAN_CARDIGAN, '1');
    const sep = t.sections.find((s) => s.phase === 'separate')!;
    const counts = sep.lines.filter((l) => l.stitchCount !== undefined).map((l) => l.stitchCount);
    expect(counts).toContain(167); // 身体
    expect(counts).toContain(54); // 袖子 51 + 3×2
  });

  it('2 码的数字跟着变，不是照抄 1 码', () => {
    const t = buildSaddleTutorial(NA_YI_JIAN_CARDIGAN, '2');
    const sep = t.sections.find((s) => s.phase === 'separate')!;
    expect(sep.lines[0]!.stitchCount).toBe(181);
  });

  it('缺失参数会被明确列出来，而不是悄悄省略', () => {
    const t = buildSaddleTutorial(NA_YI_JIAN_CARDIGAN, '1');
    const neck = t.sections.find((s) => s.phase === 'neckShortRows')!;
    expect(neck.missing.length).toBeGreaterThan(0);
    expect(neck.missing.join()).toContain('后领落差');
  });

  it('找不到尺码时报错并列出可用尺码', () => {
    expect(() => buildSaddleTutorial(NA_YI_JIAN_CARDIGAN, '99')).toThrow(/可用尺码/);
  });

  it('渲染成可读文本，含校验标记', () => {
    const text = renderTutorial(buildSaddleTutorial(NA_YI_JIAN_CARDIGAN, '1'));
    expect(text).toContain('那一件开衫 · 1 码');
    expect(text).toContain('密度：15 针 × 20 行 = 10cm');
    expect(text).toContain('✓');
    expect(text).toContain('【5. 分离身体与袖子】');
  });

  it('密度描述能处理只有针数没有行数的情况', () => {
    expect(describeDensity({ stsPer10cm: 12 })).toBe('12 针 = 10cm');
    expect(describeDensity({ stsPer10cm: 15, rowsPer10cm: 20 })).toBe('15 针 × 20 行 = 10cm');
  });
});
