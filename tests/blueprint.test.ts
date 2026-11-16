import { describe, expect, it } from 'vitest';
import {
  bodyBlueprint,
  renderBlueprint,
  sleeveBlueprint,
  yokeBlueprint,
} from '../src/core/blueprint';
import { NA_YI_JIAN_CARDIGAN } from '../src/core/garment';
import { planRows } from '../src/core/rows';

const pattern = NA_YI_JIAN_CARDIGAN;
const size = pattern.sizes[0]!;
const plan = planRows(pattern, size);
const density = pattern.density;

describe('育克结构图', () => {
  const bp = yokeBlueprint(size, plan, density);

  it('三段行数加起来就是育克总行数', () => {
    const total = bp.steps.reduce((s, x) => s + x.rows, 0);
    expect(total).toBe(plan.shortRowRows + plan.yokeRows + plan.slantRows);
  });

  it('针数首尾相接，中间不能断', () => {
    expect(bp.steps[0]!.topSts).toBe(size.castOn);
    for (let i = 1; i < bp.steps.length; i++) {
      expect(bp.steps[i]!.topSts).toBe(bp.steps[i - 1]!.bottomSts);
    }
    expect(bp.steps[bp.steps.length - 1]!.bottomSts).toBe(size.afterSlant);
  });

  it('尺寸文字带厘米和针数，格式跟编织书一致', () => {
    expect(bp.topLabel).toMatch(/（\d+针）$/);
    expect(bp.heightLabel[0]).toMatch(/行$/);
  });

  it('分离处只写针数，不写厘米', () => {
    // afterSlant 是身体+两袖摊在同一根针上的针数，换算成厘米会变成
    // 「202cm」，让人以为衣服有两米宽。这一条防止以后有人"顺手"补上厘米。
    expect(bp.bottomLabel).toBe(`分离 ${size.afterSlant} 针（含两袖各 ${size.sleeveOnHold} 针）`);
    expect(bp.bottomLabel).not.toContain('cm');
  });

  it('说明里写清楚分离时两袖各留多少针', () => {
    expect(bp.notes.join(' ')).toContain(`${size.sleeveOnHold} 针`);
    expect(bp.notes.join(' ')).toContain(`${size.bodySts} 针`);
  });
});

describe('身体结构图', () => {
  const bp = bodyBlueprint(size, plan, density);

  it('宽度全程不变（身体是直的）', () => {
    for (const s of bp.steps) {
      expect(s.topSts).toBe(size.bodySts);
      expect(s.bottomSts).toBe(size.bodySts);
    }
  });

  it('最后一段是罗纹，要标出来', () => {
    expect(bp.steps[bp.steps.length - 1]!.rib).toBe(true);
  });
});

describe('袖子结构图', () => {
  const bp = sleeveBlueprint(size, plan, density);

  it('从挑针数收到袖口针数', () => {
    expect(bp.steps[0]!.topSts).toBe(plan.sleevePickUp);
    expect(bp.steps[bp.steps.length - 1]!.bottomSts).toBe(plan.sleeveCuffSts);
  });

  it('每段的针数首尾相接', () => {
    for (let i = 1; i < bp.steps.length; i++) {
      expect(bp.steps[i]!.topSts).toBe(bp.steps[i - 1]!.bottomSts);
    }
  });
});

describe('结构图渲染', () => {
  const bp = yokeBlueprint(size, plan, density);
  const r = renderBlueprint(bp, { width: 310, height: 220 });

  it('画布尺寸就是传进去的尺寸', () => {
    expect(r.width).toBe(310);
    expect(r.height).toBe(220);
  });

  it('有闭合轮廓、有段名、有上下尺寸线', () => {
    const outline = r.ops.filter((o) => o.t === 'poly' && o.closed);
    expect(outline).toHaveLength(1);

    const texts = r.ops.filter((o) => o.t === 'text').map((o) => (o as { text: string }).text);
    expect(texts).toContain('后领短行');
    expect(texts).toContain('育克');
    expect(texts).toContain('斜肩');
    expect(texts).toContain(bp.topLabel);
    expect(texts).toContain(bp.bottomLabel);
  });

  it('所有坐标都落在画布内，不能有画到屏幕外的元素', () => {
    for (const op of r.ops) {
      if (op.t === 'line') {
        for (const v of [op.x1, op.x2]) expect(v).toBeGreaterThanOrEqual(-1);
        for (const v of [op.x1, op.x2]) expect(v).toBeLessThanOrEqual(r.width + 1);
        for (const v of [op.y1, op.y2]) expect(v).toBeGreaterThanOrEqual(-1);
        for (const v of [op.y1, op.y2]) expect(v).toBeLessThanOrEqual(r.height + 1);
      }
    }
  });

  it('字号不小于 11px —— 手机屏上再小就看不清了', () => {
    const sizes = r.ops.filter((o) => o.t === 'text').map((o) => (o as { size: number }).size);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(11);
  });

  it('文字不能超出画布左右边界', () => {
    for (const op of r.ops) {
      if (op.t !== 'text') continue;
      const half = op.text.length * op.size * 0.5;
      if (op.align === 'center') {
        expect(op.x - half).toBeGreaterThanOrEqual(-2);
        expect(op.x + half).toBeLessThanOrEqual(r.width + 2);
      }
    }
  });
});
