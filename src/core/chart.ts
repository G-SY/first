/**
 * 图解网格模型
 *
 * 两个必须做对的约定：
 *
 * 1. **第 1 行在最下面**。棒针从下往上织，图解的行号也必须从下往上，
 *    否则照着织的人会把减针织到领口去。
 *
 * 2. **格子存的是符号 id，不是图形**。图形由 symbols.ts 提供，
 *    core 层只产出「绘制指令」，不碰任何 Canvas / SVG API。
 *    这样同一张图解可以在小程序里画、在网页里画、导出成图片，
 *    而且整个渲染过程可以纯逻辑测试（见 tests/chart.test.ts）。
 */

import type { KnitSymbolId } from './symbols';
import { getSymbol, KNIT_SYMBOLS } from './symbols';

export interface Chart {
  name: string;
  /** 列数（横向针数） */
  width: number;
  /** 行数（纵向行数） */
  height: number;
  /** cells[row][col]；row 0 是最下面一行，即第 1 行 */
  cells: KnitSymbolId[][];
  /** 花型重复区间：从第 startCol 列起、共 cols 列，供织大件时循环 */
  repeat?: { startCol: number; cols: number };
}

/** 一个绘制指令，坐标为最终像素 */
export type RenderOp =
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number; width: number; color: string }
  | { t: 'poly'; pts: [number, number][]; closed: boolean; fill: boolean; color: string }
  | { t: 'circle'; cx: number; cy: number; r: number; fill: boolean; color: string }
  | { t: 'text'; x: number; y: number; text: string; size: number; color: string; align: 'center' | 'left' | 'right' }
  | { t: 'rect'; x: number; y: number; w: number; h: number; fill: boolean; color: string; width: number };

export interface RenderedChart {
  /** 画布总宽（含行号栏） */
  width: number;
  /** 画布总高（含列号栏） */
  height: number;
  ops: RenderOp[];
}

export interface ChartRenderOptions {
  /** 每格边长，px */
  cellSize?: number;
  /** 行号/列号区域宽度，px */
  gutter?: number;
  showGrid?: boolean;
  showRowNumbers?: boolean;
  showColNumbers?: boolean;
  showRepeat?: boolean;
  colors?: {
    grid?: string;
    boldGrid?: string;
    symbol?: string;
    label?: string;
    repeat?: string;
    paper?: string;
  };
}

const DEFAULTS = {
  cellSize: 28,
  gutter: 26,
  showGrid: true,
  showRowNumbers: true,
  showColNumbers: true,
  showRepeat: true,
};

const PALETTE = {
  grid: '#D9D0C4',
  boldGrid: '#A8998A',
  symbol: '#3D352C',
  label: '#8C8378',
  repeat: '#C4756B',
  paper: '#FFFFFF',
};

/** 新建一张全下针的网格 */
export function createChart(
  width: number,
  height: number,
  fill: KnitSymbolId = 'knit',
  name = '未命名花样',
): Chart {
  if (width < 1 || height < 1) throw new RangeError('图解至少要有 1 列 1 行');
  return {
    name,
    width,
    height,
    cells: Array.from({ length: height }, () => Array.from({ length: width }, () => fill)),
  };
}

export function inBounds(chart: Chart, row: number, col: number): boolean {
  return row >= 0 && row < chart.height && col >= 0 && col < chart.width;
}

export function getCell(chart: Chart, row: number, col: number): KnitSymbolId {
  if (!inBounds(chart, row, col)) throw new RangeError(`格子 (${row}, ${col}) 超出图解范围`);
  return chart.cells[row]![col]!;
}

/** 设一个格子；返回新的 Chart（不可变，便于撤销栈） */
export function setCell(chart: Chart, row: number, col: number, symbol: KnitSymbolId): Chart {
  if (!inBounds(chart, row, col)) throw new RangeError(`格子 (${row}, ${col}) 超出图解范围`);
  if (!KNIT_SYMBOLS[symbol]) throw new Error(`未知符号：${symbol}`);
  const cells = chart.cells.map((r) => r.slice());
  cells[row]![col] = symbol;
  return { ...chart, cells };
}

/** 批量设置，cells 是 [row, col, symbol] 三元组 */
export function setCells(
  chart: Chart,
  edits: [number, number, KnitSymbolId][],
): Chart {
  const cells = chart.cells.map((r) => r.slice());
  for (const [row, col, symbol] of edits) {
    if (!inBounds(chart, row, col)) throw new RangeError(`格子 (${row}, ${col}) 超出图解范围`);
    cells[row]![col] = symbol;
  }
  return { ...chart, cells };
}

/** 用一段符号序列铺满某一行（从 col 0 开始，不够的循环补齐） */
export function fillRow(
  chart: Chart,
  row: number,
  pattern: KnitSymbolId[],
): Chart {
  if (pattern.length === 0) throw new Error('花样序列不能为空');
  const cells = chart.cells.map((r) => r.slice());
  for (let c = 0; c < chart.width; c++) {
    cells[row]![c] = pattern[c % pattern.length]!;
  }
  return { ...chart, cells };
}

/**
 * 从「按行描述的符号序列」构建图解。
 * 注意：传入的第 1 个数组是**第 1 行**，也就是最下面那一行。
 */
export function chartFromRows(rows: KnitSymbolId[][], name = '未命名花样'): Chart {
  const height = rows.length;
  const width = Math.max(...rows.map((r) => r.length));
  if (height === 0 || width === 0) throw new Error('至少需要 1 行 1 列');
  const cells = rows.map((r) => {
    const line = r.slice();
    while (line.length < width) line.push('noStitch');
    return line;
  });
  return { name, width, height, cells };
}

/** 把一行压缩成文字，例如 [k,k,p,p] → 「2下针, 2上针」 */
export function describeRow(chart: Chart, row: number): string {
  const cells = chart.cells[row];
  if (!cells) throw new RangeError(`第 ${row + 1} 行不存在`);
  const parts: string[] = [];
  const push = (count: number, id: KnitSymbolId) => {
    // 单针不写「1」，写「1下针」读起来很啰嗦
    parts.push(count === 1 ? shortName(id) : `${count}${shortName(id)}`);
  };
  let current = cells[0]!;
  let count = 0;
  for (const c of cells) {
    if (c === current) {
      count += 1;
    } else {
      push(count, current);
      current = c;
      count = 1;
    }
  }
  push(count, current);
  return parts.join(', ');
}

function shortName(id: KnitSymbolId): string {
  const s = KNIT_SYMBOLS[id];
  return s ? s.name.replace(/（.*?）/g, '') : id;
}

/**
 * 产出绘制指令。
 *
 * 坐标换算：行号翻转让 row 0 落在最下面 —— 这是整张图唯一容易搞反的地方，
 * 单独提出来放在这里，别在渲染层再算一次。
 */
export function renderChart(chart: Chart, opts: ChartRenderOptions = {}): RenderedChart {
  const cell = opts.cellSize ?? DEFAULTS.cellSize;
  const gutter = opts.gutter ?? DEFAULTS.gutter;
  const showGrid = opts.showGrid ?? DEFAULTS.showGrid;
  const showRowNumbers = opts.showRowNumbers ?? DEFAULTS.showRowNumbers;
  const showColNumbers = opts.showColNumbers ?? DEFAULTS.showColNumbers;
  const showRepeat = opts.showRepeat ?? DEFAULTS.showRepeat;
  const colors = { ...PALETTE, ...(opts.colors ?? {}) };

  const gridW = chart.width * cell;
  const gridH = chart.height * cell;
  const leftPad = showRowNumbers ? gutter : 0;
  const topPad = showColNumbers ? gutter : 0;
  const width = leftPad + gridW + 4;
  const height = topPad + gridH + 4;

  const ops: RenderOp[] = [];

  // 格子左上角的像素坐标（row 0 在最下面）
  const cellX = (col: number) => leftPad + col * cell;
  const cellY = (row: number) => topPad + (chart.height - 1 - row) * cell;

  // —— 网格线 ——
  if (showGrid) {
    for (let r = 0; r <= chart.height; r++) {
      const y = topPad + r * cell;
      // 每 5 行加粗，方便数行
      const bold = (chart.height - r) % 5 === 0;
      ops.push({
        t: 'line',
        x1: leftPad,
        y1: y,
        x2: leftPad + gridW,
        y2: y,
        width: bold ? 1.4 : 0.7,
        color: bold ? colors.boldGrid : colors.grid,
      });
    }
    for (let c = 0; c <= chart.width; c++) {
      const x = leftPad + c * cell;
      const bold = c % 5 === 0;
      ops.push({
        t: 'line',
        x1: x,
        y1: topPad,
        x2: x,
        y2: topPad + gridH,
        width: bold ? 1.4 : 0.7,
        color: bold ? colors.boldGrid : colors.grid,
      });
    }
  }

  // —— 符号 ——
  for (let row = 0; row < chart.height; row++) {
    for (let col = 0; col < chart.width; col++) {
      const id = chart.cells[row]![col]!;
      const symbol = getSymbol(id);
      if (symbol.empty) continue;
      const gx = cellX(col);
      const gy = cellY(row);
      for (const op of symbol.ops) {
        ops.push(scaleOp(op, gx, gy, cell, colors.symbol));
      }
    }
  }

  // —— 行号：从下往上，第 1 行在最下面 ——
  if (showRowNumbers) {
    for (let row = 0; row < chart.height; row++) {
      const y = cellY(row) + cell / 2;
      ops.push({
        t: 'text',
        x: leftPad - 6,
        y,
        text: String(row + 1),
        size: Math.min(11, cell * 0.42),
        color: colors.label,
        align: 'right',
      });
    }
  }

  // —— 列号：从左往右，从 1 开始 ——
  if (showColNumbers) {
    for (let col = 0; col < chart.width; col++) {
      ops.push({
        t: 'text',
        x: cellX(col) + cell / 2,
        y: topPad - cell * 0.28,
        text: String(col + 1),
        size: Math.min(11, cell * 0.42),
        color: colors.label,
        align: 'center',
      });
    }
  }

  // —— 花型重复框 ——
  if (showRepeat && chart.repeat) {
    const { startCol, cols } = chart.repeat;
    ops.push({
      t: 'rect',
      x: cellX(startCol),
      y: topPad,
      w: cols * cell,
      h: gridH,
      fill: false,
      color: colors.repeat,
      width: 1.6,
    });
  }

  return { width, height, ops };
}

/** 把归一化绘制指令换算成格子内的像素坐标 */
function scaleOp(op: Parameters<typeof scaleOpInner>[0], gx: number, gy: number, cell: number, color: string): RenderOp {
  return scaleOpInner(op, gx, gy, cell, color);
}

function scaleOpInner(
  op: import('./symbols').DrawOp,
  gx: number,
  gy: number,
  cell: number,
  color: string,
): RenderOp {
  switch (op.t) {
    case 'line':
      return {
        t: 'line',
        x1: gx + op.x1 * cell,
        y1: gy + op.y1 * cell,
        x2: gx + op.x2 * cell,
        y2: gy + op.y2 * cell,
        width: 1.6,
        color,
      };
    case 'poly':
      return {
        t: 'poly',
        pts: op.pts.map(([x, y]) => [gx + x * cell, gy + y * cell] as [number, number]),
        closed: op.closed ?? false,
        fill: op.fill ?? false,
        color,
      };
    case 'circle':
      return {
        t: 'circle',
        cx: gx + op.cx * cell,
        cy: gy + op.cy * cell,
        r: op.r * cell,
        fill: op.fill ?? false,
        color,
      };
    case 'text':
      return {
        t: 'text',
        x: gx + op.x * cell,
        y: gy + op.y * cell,
        text: op.text,
        size: op.size * cell,
        color,
        align: 'center',
      };
  }
}

/** 导出成 SVG 字符串，便于保存分享或贴到文档里 */
export function chartToSvg(chart: Chart, opts: ChartRenderOptions = {}): string {
  const r = renderChart(chart, opts);
  const body = r.ops
    .map((op) => {
      switch (op.t) {
        case 'line':
          return `<line x1="${f(op.x1)}" y1="${f(op.y1)}" x2="${f(op.x2)}" y2="${f(op.y2)}" stroke="${op.color}" stroke-width="${op.width}"/>`;
        case 'poly': {
          const pts = op.pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
          return op.closed
            ? `<polygon points="${pts}" fill="${op.fill ? op.color : 'none'}" stroke="${op.color}" stroke-width="1.6"/>`
            : `<polyline points="${pts}" fill="none" stroke="${op.color}" stroke-width="1.6"/>`;
        }
        case 'circle':
          return `<circle cx="${f(op.cx)}" cy="${f(op.cy)}" r="${f(op.r)}" fill="${op.fill ? op.color : 'none'}" stroke="${op.color}" stroke-width="1.6"/>`;
        case 'text': {
          const anchor = op.align === 'center' ? 'middle' : op.align === 'right' ? 'end' : 'start';
          return `<text x="${f(op.x)}" y="${f(op.y)}" font-size="${f(op.size)}" fill="${op.color}" text-anchor="${anchor}" dominant-baseline="middle" font-family="sans-serif">${escapeXml(op.text)}</text>`;
        }
        case 'rect':
          return `<rect x="${f(op.x)}" y="${f(op.y)}" width="${f(op.w)}" height="${f(op.h)}" fill="${op.fill ? op.color : 'none'}" stroke="${op.color}" stroke-width="${op.width}"/>`;
      }
    })
    .join('\n  ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${r.width}" height="${r.height}" viewBox="0 0 ${r.width} ${r.height}">\n  ${body}\n</svg>`;
}

const f = (n: number) => Math.round(n * 100) / 100;
const escapeXml = (s: string) =>
  s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);
