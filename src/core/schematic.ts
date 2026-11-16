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
 * 画成斜线会让人以为每行都在渐变。
 */
export function renderSchematic(sch: Schematic, opts: SchematicOptions = {}): RenderedChart {
  const width = opts.width ?? 320;
  const height = opts.height ?? 260;
  const pad = opts.padding ?? 42;
  const colors = { ...PALETTE, ...(opts.colors ?? {}) };

  const plotW = width - pad * 2;
  const plotH = height - pad * 2;

  const rows = Math.max(1, sch.totalRows);
  const stsSpan = Math.max(1, sch.maxSts - sch.minSts);

  // 行号 1 在最下面，和织的方向一致
  const x = (sts: number) => pad + ((sts - sch.minSts) / stsSpan) * plotW;
  const y = (row: number) => pad + plotH - (row / rows) * plotH;

  const ops: RenderOp[] = [];

  // 坐标轴
  ops.push({ t: 'line', x1: pad, y1: pad + plotH, x2: pad + plotW, y2: pad + plotH, width: 1, color: colors.axis });
  ops.push({ t: 'line', x1: pad, y1: pad, x2: pad, y2: pad + plotH, width: 1, color: colors.axis });

  let row = 0;
  let sts = sch.segments[0]?.fromSts ?? 0;

  for (const seg of sch.segments) {
    const segEndRow = row + seg.rows;
    if (seg.changes <= 0) {
      // 平织：一条水平线
      ops.push({ t: 'line', x1: x(sts), y1: y(row), x2: x(sts), y2: y(segEndRow), width: 2, color: colors.line });
    } else {
      // 阶梯：每次变化前先水平走到那一行，再垂直跳到新针数
      let curRow = row;
      let curSts = sts;
      for (let i = 0; i < seg.changes; i++) {
        const atRow = curRow + seg.everyRows;
        ops.push({ t: 'line', x1: x(curSts), y1: y(curRow), x2: x(curSts), y2: y(atRow), width: 2, color: colors.line });
        const nextSts = curSts + seg.stepSts;
        ops.push({ t: 'line', x1: x(curSts), y1: y(atRow), x2: x(nextSts), y2: y(atRow), width: 1.4, color: colors.line });
        ops.push({ t: 'circle', cx: x(nextSts), cy: y(atRow), r: 2.4, fill: true, color: colors.dot });
        curSts = nextSts;
        curRow = atRow;
      }
      // 补齐到段末
      if (curRow < segEndRow) {
        ops.push({ t: 'line', x1: x(curSts), y1: y(curRow), x2: x(curSts), y2: y(segEndRow), width: 2, color: colors.line });
      }
      sts = curSts;
    }
    row = segEndRow;

    // 段标签
    const midRow = (row + segEndRow - seg.rows / 2);
    ops.push({
      t: 'text',
      x: x(sts) + 8,
      y: y(midRow),
      text: seg.label,
      size: 10,
      color: colors.label,
      align: 'left',
    });
  }

  // 纵轴刻度：起止行号
  ops.push({ t: 'text', x: pad - 6, y: y(1), text: '1', size: 9, color: colors.label, align: 'right' });
  ops.push({ t: 'text', x: pad - 6, y: y(rows), text: String(rows), size: 9, color: colors.label, align: 'right' });
  // 横轴刻度：最小/最大针数
  ops.push({ t: 'text', x: pad, y: pad + plotH + 14, text: String(sch.minSts), size: 9, color: colors.label, align: 'center' });
  ops.push({ t: 'text', x: pad + plotW, y: pad + plotH + 14, text: String(sch.maxSts), size: 9, color: colors.label, align: 'center' });

  return { width, height, ops };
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
