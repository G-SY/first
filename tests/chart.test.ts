import { describe, it, expect } from 'vitest';
import {
  createChart,
  setCell,
  setCells,
  getCell,
  fillRow,
  chartFromRows,
  describeRow,
  renderChart,
  chartToSvg,
  type Chart,
} from '../src/core/chart';
import { KNIT_SYMBOLS, symbolGroups, getSymbol, type KnitSymbolId } from '../src/core/symbols';

describe('chart —— 图解网格', () => {
  it('新建的网格尺寸正确，默认全下针', () => {
    const c = createChart(10, 8);
    expect(c.width).toBe(10);
    expect(c.height).toBe(8);
    expect(c.cells).toHaveLength(8);
    expect(c.cells[0]).toHaveLength(10);
    expect(getCell(c, 0, 0)).toBe('knit');
  });

  it('setCell 不改原对象（便于撤销）', () => {
    const a = createChart(3, 3);
    const b = setCell(a, 1, 1, 'purl');
    expect(getCell(b, 1, 1)).toBe('purl');
    expect(getCell(a, 1, 1)).toBe('knit');
    expect(a).not.toBe(b);
  });

  it('越界访问明确报错，不静默返回 undefined', () => {
    const c = createChart(3, 3);
    expect(() => getCell(c, 3, 0)).toThrow(RangeError);
    expect(() => getCell(c, 0, -1)).toThrow(RangeError);
    expect(() => setCell(c, 0, 3, 'purl')).toThrow(RangeError);
    expect(() => createChart(0, 5)).toThrow(RangeError);
  });

  it('fillRow 按花样循环铺满整行', () => {
    const c = fillRow(createChart(7, 2), 0, ['knit', 'purl']);
    expect(c.cells[0]).toEqual(['knit', 'purl', 'knit', 'purl', 'knit', 'purl', 'knit']);
  });

  it('2x2 罗纹 12 针 4 行能正确建模', () => {
    const c = fillRow(createChart(12, 4), 0, ['knit', 'knit', 'purl', 'purl']);
    expect(describeRow(c, 0)).toBe('2下针, 2上针, 2下针, 2上针, 2下针, 2上针');
  });

  it('describeRow 把连续同符号压缩成「N符号」', () => {
    const c = chartFromRows([['knit', 'knit', 'k2tog', 'yo', 'purl']]);
    expect(describeRow(c, 0)).toBe('2下针, 左上二并一, 空加针, 上针');
  });

  it('chartFromRows 自动用 noStitch 补齐不同长度的行', () => {
    const c = chartFromRows([['knit', 'purl', 'knit'], ['knit']]);
    expect(c.width).toBe(3);
    expect(c.height).toBe(2);
    expect(c.cells[1]).toEqual(['knit', 'noStitch', 'noStitch']);
  });
});

describe('chart —— 渲染指令', () => {
  const c = setCells(createChart(4, 3), [
    [0, 0, 'yo'],
    [2, 3, 'k2tog'],
  ]);

  it('画布尺寸含行号栏与列号栏', () => {
    const r = renderChart(c, { cellSize: 20, gutter: 30 });
    expect(r.width).toBe(30 + 4 * 20 + 4);
    expect(r.height).toBe(30 + 3 * 20 + 4);
  });

  it('★ 第 1 行画在最下面（棒针从下往上织）', () => {
    const r = renderChart(c, { cellSize: 20, gutter: 30, showGrid: false });
    // 第 1 行的行号应比第 3 行的行号 y 更大（更靠下）
    const labels = r.ops.filter((o) => o.t === 'text' && /^[123]$/.test(o.t === 'text' ? o.text : '')) as Extract<
      (typeof r.ops)[number],
      { t: 'text' }
    >[];
    const y1 = labels.find((l) => l.text === '1')!.y;
    const y3 = labels.find((l) => l.text === '3')!.y;
    expect(y1).toBeGreaterThan(y3);
  });

  it('★ 第 1 行的符号也画在最下面', () => {
    const r = renderChart(c, { cellSize: 20, gutter: 30, showGrid: false, showRowNumbers: false, showColNumbers: false });
    // (0,0) 是 yo，在第 1 行第 1 列 → 圆心应落在最下面那一格
    const circles = r.ops.filter((o) => o.t === 'circle') as Extract<(typeof r.ops)[number], { t: 'circle' }>[];
    expect(circles).toHaveLength(1);
    const cy = circles[0]!.cy;
    // 3 行，格高 20：第 1 行中心 y ≈ 2.5*20 = 50，第 3 行 ≈ 0.5*20 = 10
    expect(cy).toBeGreaterThan(40);
  });

  it('符号坐标落在格子内', () => {
    const r = renderChart(c, { cellSize: 20, gutter: 30 });
    const lines = r.ops.filter((o) => o.t === 'line') as Extract<(typeof r.ops)[number], { t: 'line' }>[];
    // 排除网格线，只看符号线（宽度 1.6）
    const symbolLines = lines.filter((l) => l.width === 1.6);
    expect(symbolLines.length).toBeGreaterThan(0);
    for (const l of symbolLines) {
      expect(l.x1).toBeGreaterThanOrEqual(30);
      expect(l.x1).toBeLessThanOrEqual(30 + 4 * 20);
    }
  });

  it('行号列号数量对得上', () => {
    const r = renderChart(c, { cellSize: 20 });
    const texts = r.ops.filter((o) => o.t === 'text');
    // 3 行行号 + 4 列列号 = 7 个文字标签
    expect(texts).toHaveLength(7);
  });

  it('花型重复框落在指定列区间', () => {
    const withRepeat: Chart = { ...c, repeat: { startCol: 1, cols: 2 } };
    const r = renderChart(withRepeat, { cellSize: 20, gutter: 30 });
    const rects = r.ops.filter((o) => o.t === 'rect') as Extract<(typeof r.ops)[number], { t: 'rect' }>[];
    expect(rects).toHaveLength(1);
    expect(rects[0]!.x).toBe(30 + 1 * 20);
    expect(rects[0]!.w).toBe(2 * 20);
  });

  it('导出 SVG 是合法结构，含全部图形', () => {
    const svg = chartToSvg(c, { cellSize: 20 });
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg.endsWith('</svg>')).toBe(true);
    expect(svg).toContain('<circle');
    expect(svg).toContain('<line');
    expect(svg).toContain('<text');
  });
});

describe('symbols —— 棒针符号库', () => {
  it('每个符号都有中文名、缩写和说明', () => {
    for (const s of Object.values(KNIT_SYMBOLS)) {
      expect(s.name.length, `${s.id} 缺中文名`).toBeGreaterThan(0);
      expect(s.abbr.length, `${s.id} 缺缩写`).toBeGreaterThan(0);
      expect(s.desc.length, `${s.id} 缺说明`).toBeGreaterThan(0);
    }
  });

  it('除无针外，每个符号都有绘制指令', () => {
    for (const s of Object.values(KNIT_SYMBOLS)) {
      if (s.id === 'noStitch') continue;
      expect(s.ops.length, `${s.id} 没有绘制指令`).toBeGreaterThan(0);
    }
  });

  it('绘制坐标都在 0..1 归一化范围内', () => {
    for (const s of Object.values(KNIT_SYMBOLS)) {
      for (const op of s.ops) {
        const pts = coordsOf(op);
        for (const [x, y] of pts) {
          expect(x, `${s.id} 的 x 越界`).toBeGreaterThanOrEqual(0);
          expect(x, `${s.id} 的 x 越界`).toBeLessThanOrEqual(1);
          expect(y, `${s.id} 的 y 越界`).toBeGreaterThanOrEqual(0);
          expect(y, `${s.id} 的 y 越界`).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('分组覆盖全部符号，不重不漏', () => {
    const groups = symbolGroups();
    const flat = groups.flatMap((g) => g.items.map((i) => i.id));
    expect(flat.sort()).toEqual(Object.keys(KNIT_SYMBOLS).sort());
  });

  it('未知符号报错', () => {
    expect(() => getSymbol('nope' as KnitSymbolId)).toThrow();
  });
});

function coordsOf(op: import('../src/core/symbols').DrawOp): [number, number][] {
  switch (op.t) {
    case 'line':
      return [
        [op.x1, op.y1],
        [op.x2, op.y2],
      ];
    case 'poly':
      return op.pts;
    case 'circle':
      return [
        [op.cx - op.r, op.cy - op.r],
        [op.cx + op.r, op.cy + op.r],
      ];
    case 'text':
      return [[op.x, op.y]];
  }
}
