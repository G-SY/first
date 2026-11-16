import { describe, expect, it } from 'vitest';
import {
  garmentBlueprint,
  renderBlueprint,
  sleeveBlueprint,
} from '../src/core/blueprint';
import { NA_YI_JIAN_CARDIGAN } from '../src/core/garment';
import { planRows } from '../src/core/rows';

const pattern = NA_YI_JIAN_CARDIGAN;
const size = pattern.sizes[0]!;
const plan = planRows(pattern, size);
const density = pattern.density;

describe('整件结构图', () => {
  const bp = garmentBlueprint(size, plan, density);

  it('五段加起来就是整件总行数（含后领短行和底边罗纹）', () => {
    const total = bp.steps.reduce((s, x) => s + x.rows, 0);
    // 注意不能用 plan.totalRows：它是从「育克第 1 行」起算的，不含后领短行
    expect(total).toBe(
      plan.shortRowRows +
        plan.yokeRows +
        plan.slantRows +
        plan.bodyRows +
        plan.bottomRibRows,
    );
    expect(bp.subtitle).toContain(`${total} 行`);
  });

  it('从领口起针开始，到下摆针数结束', () => {
    expect(bp.steps[0]!.topSts).toBe(size.castOn);
    expect(bp.steps[bp.steps.length - 1]!.bottomSts).toBe(size.bodySts);
  });

  it('分离之前针数首尾相接，不能有断口', () => {
    for (let i = 1; i < bp.steps.length; i++) {
      if (bp.steps[i]!.disconnect) continue;
      expect(bp.steps[i]!.topSts).toBe(bp.steps[i - 1]!.bottomSts);
    }
  });

  it('分离处是从两袖+身体骤降到只有身体，必须标 disconnect', () => {
    const i = bp.steps.findIndex((s) => s.disconnect);
    expect(i).toBeGreaterThan(0);
    expect(bp.steps[i - 1]!.bottomSts).toBe(size.afterSlant);
    expect(bp.steps[i]!.topSts).toBe(size.bodySts);
    expect(bp.steps[i]!.topSts).toBeLessThan(bp.steps[i - 1]!.bottomSts);
  });

  it('分离处挂两块袖子，针数取 sleeveOnHold', () => {
    expect(bp.sleeve?.sts).toBe(size.sleeveOnHold);
    expect(bp.sleeve?.rows).toBeGreaterThan(0);
  });

  it('底边罗纹要标出来，否则读者不知道哪一段换针', () => {
    expect(bp.steps[bp.steps.length - 1]!.rib).toBe(true);
  });

  it('顶部写领口厘米，底部写下摆厘米', () => {
    expect(bp.topLabel).toMatch(/^领口 .+（\d+针）$/);
    expect(bp.bottomLabel).toMatch(/^下摆 .+（\d+针）$/);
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
  const bp = garmentBlueprint(size, plan, density);
  const r = renderBlueprint(bp, { width: 310, height: 420 });

  it('画布尺寸就是传进去的尺寸', () => {
    expect(r.width).toBe(310);
    expect(r.height).toBe(420);
  });

  it('有闭合轮廓、有段名、有上下尺寸线', () => {
    const outline = r.ops.filter((o) => o.t === 'poly' && o.closed);
    expect(outline).toHaveLength(1);

    const texts = r.ops.filter((o) => o.t === 'text').map((o) => (o as { text: string }).text);
    for (const name of ['后领短行', '育克', '斜肩', '身体', '底边罗纹']) {
      expect(texts).toContain(name);
    }
    expect(texts).toContain(bp.topLabel);
    expect(texts).toContain(bp.bottomLabel);
  });

  it('分离处画出两块袖子', () => {
    const texts = r.ops.filter((o) => o.t === 'text').map((o) => (o as { text: string }).text);
    expect(texts.filter((t) => t === bp.sleeve!.label)).toHaveLength(2);
  });

  it('所有坐标都落在画布内，不能有画到屏幕外的元素', () => {
    for (const op of r.ops) {
      if (op.t !== 'line') continue;
      for (const v of [op.x1, op.x2]) {
        expect(v).toBeGreaterThanOrEqual(-1);
        expect(v).toBeLessThanOrEqual(r.width + 1);
      }
      for (const v of [op.y1, op.y2]) {
        expect(v).toBeGreaterThanOrEqual(-1);
        expect(v).toBeLessThanOrEqual(r.height + 1);
      }
    }
  });

  it('字号不小于 11px —— 手机屏上再小就看不清了', () => {
    const sizes = r.ops.filter((o) => o.t === 'text').map((o) => (o as { size: number }).size);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(11);
  });

  it('居中的文字不能超出画布左右边界', () => {
    for (const op of r.ops) {
      if (op.t !== 'text') continue;
      if (op.align !== 'center') continue;
      const half = op.text.length * op.size * 0.5;
      expect(op.x - half).toBeGreaterThanOrEqual(-2);
      expect(op.x + half).toBeLessThanOrEqual(r.width + 2);
    }
  });
});
