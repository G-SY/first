import { describe, it, expect } from 'vitest';
import { NA_YI_JIAN_CARDIGAN } from '../src/core/garment';
import { planRows } from '../src/core/rows';
import { yokeSchematic, sleeveSchematic, renderSchematic, schematicToSvg } from '../src/core/schematic';

const P = NA_YI_JIAN_CARDIGAN;
const size1 = P.sizes[0]!;
const plan1 = planRows(P, size1);

describe('schematic —— 加减针图解', () => {
  it('育克图解分三段，针数与原文一致', () => {
    const sch = yokeSchematic(size1, plan1, '15 针 × 20 行');
    expect(sch.segments).toHaveLength(3);

    const [short, yoke, slant] = sch.segments;
    expect(short!.fromSts).toBe(91);
    expect(short!.toSts).toBe(131);
    expect(yoke!.fromSts).toBe(131);
    expect(yoke!.toSts).toBe(175);
    expect(slant!.fromSts).toBe(175);
    expect(slant!.toSts).toBe(263);
  });

  it('★ 三段加针节奏各不相同，不能被平均成一条斜线', () => {
    const [short, yoke, slant] = yokeSchematic(size1, plan1, '').segments;
    // 短行：每行 +4
    expect(short!.stepSts).toBe(4);
    expect(short!.everyRows).toBe(1);
    // 育克：每 2 行 +4
    expect(yoke!.stepSts).toBe(4);
    expect(yoke!.everyRows).toBe(2);
    // 斜肩：每 2 行 +8
    expect(slant!.stepSts).toBe(8);
    expect(slant!.everyRows).toBe(2);
  });

  it('每段的「次数 × 步长」精确等于针数增量', () => {
    for (const s of yokeSchematic(size1, plan1, '').segments) {
      expect(s.changes * s.stepSts).toBe(s.toSts - s.fromSts);
      // 加针占用的行数不能超过本段行数
      expect(s.changes * s.everyRows).toBeLessThanOrEqual(s.rows);
    }
  });

  it('三个尺码的育克图解都自洽', () => {
    for (const s of P.sizes) {
      const plan = planRows(P, s);
      const sch = yokeSchematic(s, plan, '');
      for (const seg of sch.segments) {
        expect(seg.changes * seg.stepSts, `${s.label}码 ${seg.label}`).toBe(seg.toSts - seg.fromSts);
      }
      expect(sch.maxSts).toBe(s.afterSlant);
      expect(sch.minSts).toBe(s.castOn);
    }
  });

  it('袖子图解：挑 54 针、减 5 次到 44 针', () => {
    const sch = sleeveSchematic(size1, plan1, '');
    const dec = sch.segments.find((s) => s.label === '袖下减针')!;
    expect(dec.fromSts).toBe(54);
    expect(dec.toSts).toBe(44);
    expect(dec.changes).toBe(5);
    expect(dec.stepSts).toBe(-2);
    expect(dec.everyRows).toBe(10);
    expect(dec.changes * -dec.stepSts).toBe(dec.fromSts - dec.toSts);
  });

  it('渲染出的线段全部落在画布内', () => {
    const sch = yokeSchematic(size1, plan1, '');
    const r = renderSchematic(sch, { width: 320, height: 260, padding: 42 });
    for (const op of r.ops) {
      if (op.t !== 'line') continue;
      for (const [x, y] of [
        [op.x1, op.y1],
        [op.x2, op.y2],
      ]) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(r.width);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(r.height);
      }
    }
  });

  it('★ 行号从下往上：起始位置 y 最大，结束位置 y 最小', () => {
    const sch = yokeSchematic(size1, plan1, '');
    const r = renderSchematic(sch, { width: 320, height: 260, padding: 42 });
    const texts = r.ops.filter((o) => o.t === 'text') as Extract<(typeof r.ops)[number], { t: 'text' }>[];
    const bottom = texts.find((t) => t.text === '1')!;
    const top = texts.find((t) => t.text === String(sch.totalRows))!;
    expect(bottom.y).toBeGreaterThan(top.y);
  });

  it('导出 SVG 结构合法', () => {
    const svg = schematicToSvg(yokeSchematic(size1, plan1, ''));
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg.endsWith('</svg>')).toBe(true);
    expect(svg).toContain('<circle');
  });
});
