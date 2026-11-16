/**
 * 加减针图解 —— 把「每 2 行在 4 处各加 1 针」画成能看懂的阶梯图
 *
 * 花样图解解决的是「这一针织什么」（chart.ts），
 * 这里解决的是另一件事：「什么时候加针、加到多少」。
 *
 * 从上往下的整件衣服，织的人最容易卡在加针节奏上：
 * 文字写「每 2 行加 4 针共 11 次」能读懂，但一放下针就想不起来织到第几次了。
 * 阶梯图把行号和针数的对应关系直接摊开，眼睛一瞥就知道现在该加还是该平织。
 *
 * 输出沿用 chart.ts 的 RenderOp，所以 Canvas 和 SVG 两条渲染路径都能直接用。
 */

import type { RenderOp, RenderedChart } from './chart';
import type { SaddleCardiganSize } from './garment';
import type { RowPlan } from './rows';

/** 一段加针/减针过程 */
export interface SchematicSegment {
  label: string;
  /** 本段行数 */
  rows: number;
  /** 起始针数 */
  fromSts: number;
  /** 结束针数 */
  toSts: number;
  /** 变化次数 */
  changes: number;
  /** 每次变几针（正数加针，负数减针） */
  stepSts: number;
  /** 每几行变一次 */
  everyRows: number;
}

export interface SchematicMarker {
  /** 图内行号（从 1 开始） */
  row: number;
  text: string;
}

export interface Schematic {
  title: string;
  subtitle: string;
  segments: SchematicSegment[];
  markers: SchematicMarker[];
  /** 纵轴总行数 */
  totalRows: number;
  /** 横轴最大针数 */
  maxSts: number;
  /** 纵轴最小针数（减针图用） */
  minSts: number;
}

export interface SchematicOptions {
  width?: number;
  height?: number;
  padding?: number;
  colors?: {
    line?: string;
    axis?: string;
    label?: string;
    marker?: string;
    dot?: string;
  };
}

const PALETTE = {
  line: '#8B6F47',
  axis: '#D9D0C4',
  label: '#3D352C',
  marker: '#C4756B',
  dot: '#C4756B',
};

/**
 * 育克段阶梯图：起针 → 短行 → 育克 → 斜肩
 *
 * 三段加针节奏完全不同（短行每行 +4、育克每 2 行 +4、斜肩每 2 行 +8），
 * 图上用不同段显示，而不是一条平均斜率——平均线会骗人。
 */
export function yokeSchematic(
  size: SaddleCardiganSize,
  plan: RowPlan,
  densityLabel: string,
): Schematic {
  const segments: SchematicSegment[] = [
    {
      label: '后领短行',
      rows: plan.shortRowRows,
      fromSts: size.castOn,
      toSts: size.shortRowEnd,
      changes: plan.shortRowRows,
      stepSts: 4,
      everyRows: 1,
    },
    {
      label: '育克加针',
      rows: plan.yokeRows,
      fromSts: size.shortRowEnd,
      toSts: size.afterYoke,
      changes: plan.yokeRounds,
      stepSts: 4,
      everyRows: 2,
    },
    {
      label: '斜肩加针',
      rows: plan.slantRows,
      fromSts: size.afterYoke,
      toSts: size.afterSlant,
      changes: plan.slantRounds,
      stepSts: 8,
      everyRows: 2,
    },
  ];

  return {
    title: '育克加减针图解',
    subtitle: `${densityLabel} · 起针 ${size.castOn} → 分离前 ${size.afterSlant} 针 · 共 ${plan.shortRowRows + plan.yokeRows + plan.slantRows} 行`,
    segments,
    markers: [
      { row: 1, text: '起针' },
      { row: plan.shortRowRows + 1, text: '短行结束' },
      { row: plan.shortRowRows + plan.yokeRows + 1, text: '育克结束 · 放斜肩记号圈' },
      { row: plan.shortRowRows + plan.yokeRows + plan.slantRows, text: '斜肩结束 · 分离' },
    ],
    totalRows: plan.shortRowRows + plan.yokeRows + plan.slantRows,
    maxSts: size.afterSlant,
    minSts: size.castOn,
  };
}

/** 袖子减针阶梯图 */
export function sleeveSchematic(
  size: SaddleCardiganSize,
  plan: RowPlan,
  densityLabel: string,
): Schematic {
  const plainBefore = plan.sleevePlainBefore;
  const plainAfter = plan.sleevePlainAfter;
  const decRows = plan.sleeveDecreaseTimes * plan.sleeveDecreaseEvery;
  const totalRows = plainBefore + decRows + plainAfter + plan.cuffRibRows;

  const segments: SchematicSegment[] = [
    {
      label: '平织',
      rows: plainBefore,
      fromSts: plan.sleevePickUp,
      toSts: plan.sleevePickUp,
      changes: 0,
      stepSts: 0,
      everyRows: 0,
    },
    {
      label: '袖下减针',
      rows: decRows,
      fromSts: plan.sleevePickUp,
      toSts: plan.sleeveCuffSts,
      changes: plan.sleeveDecreaseTimes,
      stepSts: -2,
      everyRows: plan.sleeveDecreaseEvery,
    },
    {
      label: '平织',
      rows: plainAfter,
      fromSts: plan.sleeveCuffSts,
      toSts: plan.sleeveCuffSts,
      changes: 0,
      stepSts: 0,
      everyRows: 0,
    },
    {
      label: '袖口罗纹',
      rows: plan.cuffRibRows,
      fromSts: plan.sleeveCuffSts,
      toSts: plan.sleeveCuffSts,
      changes: 0,
      stepSts: 0,
      everyRows: 0,
    },
  ];

  return {
    title: '袖子减针图解',
    subtitle: `${densityLabel} · 挑 ${plan.sleevePickUp} 针 → ${plan.sleeveCuffSts} 针 · 共 ${totalRows} 圈`,
    segments,
    markers: [
      { row: 1, text: '腋下挑针' },
      {
        row: plainBefore + decRows,
        text: `减针结束（剩 ${plan.sleeveCuffSts} 针）`,
      },
      { row: totalRows, text: '换细针织袖口' },
    ],
    totalRows,
    maxSts: plan.sleevePickUp,
    minSts: plan.sleeveCuffSts,
  };
}

/**
 * 把图解画成阶梯线。
 *
 * 阶梯而不是斜线：加针是「织 N 行、某一行加一次」的离散动作，
 * 画成斜线会让人以为每行都在渐变，织的时候必漏加。
 *
 * 布局分三栏：左边行号刻度、中间绘图区、右边段标签。
 * 标签单独占一栏是必须的 —— 放在图里会压在阶梯线上，织的人看不清。
 */
export function renderSchematic(sch: Schematic, opts: SchematicOptions = {}): RenderedChart {
  const width = opts.width ?? 360;
  const height = opts.height ?? 330;
  const colors = { ...PALETTE, ...(opts.colors ?? {}) };

  // 三栏：行号 | 绘图区 | 段标签
  const padLeft = 34;
  const padRight = 104;
  const padTop = 18;
  const padBottom = 34;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const rows = Math.max(1, sch.totalRows);
  const stsSpan = Math.max(1, sch.maxSts - sch.minSts);

  // 行号 1 在最下面，和织的方向一致
  const px = (sts: number) => padLeft + ((sts - sch.minSts) / stsSpan) * plotW;
  const py = (row: number) => padTop + plotH - (row / rows) * plotH;

  const ops: RenderOp[] = [];

  // —— 行号刻度：每 10 行一条虚线，太密反而看不清 ——
  const rowStep = rows > 80 ? 20 : 10;
  const rowTicks: number[] = [];
  for (let r = 0; r <= rows; r += rowStep) rowTicks.push(r);
  // 最后一行必须标出来，否则「织到哪算结束」没有参照
  if (rowTicks[rowTicks.length - 1] !== rows) rowTicks.push(rows);

  for (const r of rowTicks) {
    const yy = py(r);
    ops.push({ t: 'line', x1: padLeft, y1: yy, x2: padLeft + plotW, y2: yy, width: 0.6, color: colors.axis });
    // 底部标 1 而不是 0：行号从 1 开始，位置在底部边缘
    ops.push({
      t: 'text',
      x: padLeft - 5,
      y: yy,
      text: r === 0 ? '1' : String(r),
      size: 8.5,
      color: colors.label,
      align: 'right',
    });
  }

  // —— 针数刻度：每档若干针一条竖虚线 ——
  const stsStep = niceStep(stsSpan);
  for (let v = Math.ceil(sch.minSts / stsStep) * stsStep; v <= sch.maxSts; v += stsStep) {
    const xx = px(v);
    ops.push({ t: 'line', x1: xx, y1: padTop, x2: xx, y2: padTop + plotH, width: 0.6, color: colors.axis });
    ops.push({ t: 'text', x: xx, y: padTop + plotH + 13, text: String(v), size: 8.5, color: colors.label, align: 'center' });
  }

  // —— 坐标轴 ——
  ops.push({ t: 'line', x1: padLeft, y1: padTop + plotH, x2: padLeft + plotW, y2: padTop + plotH, width: 1.1, color: colors.label });
  ops.push({ t: 'line', x1: padLeft, y1: padTop, x2: padLeft, y2: padTop + plotH, width: 1.1, color: colors.label });

  let row = 0;
  let sts = sch.segments[0]?.fromSts ?? 0;
  const labels: { y: number; text: string }[] = [];

  for (const seg of sch.segments) {
    const segStartRow = row;
    const segEndRow = row + seg.rows;

    if (seg.changes <= 0) {
      // 平织：一条竖直线
      ops.push({ t: 'line', x1: px(sts), y1: py(segStartRow), x2: px(sts), y2: py(segEndRow), width: 2.6, color: colors.line });
    } else {
      let curRow = segStartRow;
      let curSts = sts;
      for (let i = 0; i < seg.changes; i++) {
        const atRow = curRow + seg.everyRows;
        // 竖着织到加针那一行
        ops.push({ t: 'line', x1: px(curSts), y1: py(curRow), x2: px(curSts), y2: py(atRow), width: 2.6, color: colors.line });
        const nextSts = curSts + seg.stepSts;
        // 在那一行横着跳到新针数
        ops.push({ t: 'line', x1: px(curSts), y1: py(atRow), x2: px(nextSts), y2: py(atRow), width: 1.6, color: colors.line });
        ops.push({ t: 'circle', cx: px(nextSts), cy: py(atRow), r: 2.2, fill: true, color: colors.dot });
        curSts = nextSts;
        curRow = atRow;
      }
      if (curRow < segEndRow) {
        ops.push({ t: 'line', x1: px(curSts), y1: py(curRow), x2: px(curSts), y2: py(segEndRow), width: 2.6, color: colors.line });
      }
      sts = curSts;
    }

    // 段标签：单独一栏，用一条短横线牵到段中点
    const midRow = segEndRow - seg.rows / 2;
    const labelX = padLeft + plotW + 14;
    ops.push({ t: 'line', x1: padLeft + plotW, y1: py(midRow), x2: labelX - 4, y2: py(midRow), width: 0.8, color: colors.axis });
    labels.push({ y: py(midRow), text: `${seg.label} ${seg.rows}行` });

    row = segEndRow;
  }

  // 标签防重叠：按 y 从下往上排，靠太近就往上顶
  labels.sort((a, b) => b.y - a.y);
  let lastY = Infinity;
  for (const lab of labels) {
    let ly = lab.y;
    if (lastY - ly < 13) ly = lastY - 13;
    ly = Math.max(padTop + 6, ly);
    lastY = ly;
    ops.push({ t: 'text', x: padLeft + plotW + 14, y: ly, text: lab.text, size: 9.5, color: colors.label, align: 'left' });
  }

  // —— 横轴说明 ——
  ops.push({ t: 'text', x: padLeft, y: height - 5, text: '针数 →', size: 8.5, color: colors.label, align: 'left' });
  ops.push({ t: 'text', x: 4, y: padTop - 8, text: '行数 ↑', size: 8.5, color: colors.label, align: 'left' });

  return { width, height, ops };
}

/** 让刻度落在 5/10/20/50 这类整数上 */
function niceStep(span: number): number {
  if (span <= 30) return 5;
  if (span <= 80) return 10;
  if (span <= 200) return 20;
  return 50;
}

/** 导出 SVG，便于保存或贴到文档 */
export function schematicToSvg(sch: Schematic, opts: SchematicOptions = {}): string {
  const r = renderSchematic(sch, opts);
  const body = r.ops
    .map((op) => {
      switch (op.t) {
        case 'line':
          return `<line x1="${n(op.x1)}" y1="${n(op.y1)}" x2="${n(op.x2)}" y2="${n(op.y2)}" stroke="${op.color}" stroke-width="${op.width}"/>`;
        case 'poly':
          return `<polyline points="${op.pts.map(([a, b]) => `${n(a)},${n(b)}`).join(' ')}" fill="none" stroke="${op.color}" stroke-width="1.4"/>`;
        case 'circle':
          return `<circle cx="${n(op.cx)}" cy="${n(op.cy)}" r="${n(op.r)}" fill="${op.fill ? op.color : 'none'}" stroke="${op.color}" stroke-width="1"/>`;
        case 'rect':
          return `<rect x="${n(op.x)}" y="${n(op.y)}" width="${n(op.w)}" height="${n(op.h)}" fill="none" stroke="${op.color}" stroke-width="${op.width}"/>`;
        case 'text': {
          const anchor = op.align === 'center' ? 'middle' : op.align === 'right' ? 'end' : 'start';
          return `<text x="${n(op.x)}" y="${n(op.y)}" font-size="${op.size}" fill="${op.color}" text-anchor="${anchor}" dominant-baseline="middle" font-family="sans-serif">${op.text}</text>`;
        }
      }
    })
    .join('\n  ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${r.width}" height="${r.height}" viewBox="0 0 ${r.width} ${r.height}">\n  ${body}\n</svg>`;
}

const n = (v: number) => Math.round(v * 100) / 100;
