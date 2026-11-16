/**
 * 结构图 —— 编织书那种「衣服轮廓 + 尺寸线 + 针数行数标注」
 *
 * 为什么不是折线图：
 * 折线图把「行」和「针」当成两根坐标轴，织的人得先把点翻译回动作，
 * 还得盯着刻度数格子。编织书从来不这么画。
 * 结构图直接给**形状**——越织越宽的梯形、突然收窄的分离线，
 * 数字挂在边上的尺寸线上，跟真实的图解册子读法一致。
 *
 * 版式取自用户提供的参考图（「克洛伊尔德开衫图解 4-1」）：
 *   · 宽度尺寸线画在部件上/下方，格式「60.7cm（91针）」
 *   · 高度尺寸线画在部件右侧，竖直短线收口
 *   · 段名写在轮廓里面
 * 所有字号按手机屏定，最小 11px（参考图缩到 310px 宽后就剩 8px，读不了）。
 */

import type { RenderOp, RenderedChart } from './chart';
import type { Density } from './density';
import { rowsPerCm, stsPerCm } from './density';
import type { SaddleCardiganSize } from './garment';
import type { RowPlan } from './rows';

/** 结构图上的一段，顺序是「从上往下」，和看图的顺序一致 */
export interface BpStep {
  label: string;
  rows: number;
  /** 上边缘的针数 */
  topSts: number;
  /** 下边缘的针数 */
  bottomSts: number;
  /** 罗纹 / 门襟这类要换针换花样的段，用浅底区分 */
  rib?: boolean;
  /** 计数单位：身子片织用「行」，袖子圈织用「圈」 */
  unit?: '行' | '圈';
  /** 加减针节奏，例如「每 2 行 +4 针 × 11 次」；平织段不填 */
  rule?: string;
}

export interface Blueprint {
  title: string;
  subtitle: string;
  steps: BpStep[];
  /** 顶部宽度尺寸线文字 */
  topLabel: string;
  /** 底部宽度尺寸线文字 */
  bottomLabel: string;
  /** 右侧高度尺寸线文字（两行） */
  heightLabel: string[];
  /** 图形下方的补充说明 */
  notes: string[];
}

export interface BlueprintOptions {
  width?: number;
  height?: number;
  colors?: {
    outline?: string;
    divider?: string;
    dim?: string;
    label?: string;
    rib?: string;
  };
}

const PALETTE = {
  outline: '#5A5148',
  divider: '#B9AFA2',
  dim: '#8C8378',
  label: '#3D352C',
  rib: '#F1EAE0',
};

/** 尺寸文字：和编织书一致，厘米在前、针数行数在后 */
function cm(n: number): string {
  const v = n.toFixed(1);
  return `${v.endsWith('.0') ? v.slice(0, -2) : v}cm`;
}

function stsText(sts: number, d: Density): string {
  return `${cm(sts / stsPerCm(d))}（${sts}针）`;
}

function rowsText(rows: number, d: Density): string {
  return `${cm(rows / rowsPerCm(d))}（${rows}行）`;
}

/**
 * 育克结构图：领口 → 短行 → 育克 → 斜肩 → 分离
 *
 * 这一段是整件衣服唯一「四边都在变」的地方，也是织的人最容易织错的地方，
 * 所以单独成图，把三段加针节奏和分离时每片的针数都摆在图上。
 */
export function yokeBlueprint(
  size: SaddleCardiganSize,
  plan: RowPlan,
  density: Density,
): Blueprint {
  const steps: BpStep[] = [
    {
      label: '后领短行',
      rows: plan.shortRowRows,
      topSts: size.castOn,
      bottomSts: size.shortRowEnd,
      rule: `每 1 行 +4 针 × ${plan.shortRowRows} 次`,
    },
    {
      label: '育克',
      rows: plan.yokeRows,
      topSts: size.shortRowEnd,
      bottomSts: size.afterYoke,
      rule: `每 2 行 +4 针 × ${plan.yokeRounds} 次`,
    },
    {
      label: '斜肩',
      rows: plan.slantRows,
      topSts: size.afterYoke,
      bottomSts: size.afterSlant,
      rule: `每 2 行 +8 针 × ${plan.slantRounds} 次`,
    },
  ];

  const totalRows = plan.shortRowRows + plan.yokeRows + plan.slantRows;

  return {
    title: '育克结构图',
    subtitle: `领口起针 → 斜肩末分离 · 共 ${totalRows} 行`,
    steps,
    topLabel: `领口 ${stsText(size.castOn, density)}`,
    // 这里不写厘米：afterSlant 是身体+两袖摊在同一根针上的针数，
    // 换算成 200cm 会让人以为衣服有两米宽，写针数才是有用信息
    bottomLabel: `分离 ${size.afterSlant} 针（含两袖各 ${size.sleeveOnHold} 针）`,
    heightLabel: [`${totalRows} 行`, cm(totalRows / rowsPerCm(density))],
    notes: [
      `分离时取下两袖各 ${size.sleeveOnHold} 针，腋下各绕加 ${size.underarmCastOn} 针`,
      `身体剩 ${size.bodySts} 针（含两侧门襟 ${size.band}×2 针）`,
    ],
  };
}

/** 身体结构图：分离 → 平织 → 底边罗纹 → 收针 */
export function bodyBlueprint(
  size: SaddleCardiganSize,
  plan: RowPlan,
  density: Density,
): Blueprint {
  const steps: BpStep[] = [
    {
      label: '身体平织',
      rows: plan.bodyRows,
      topSts: size.bodySts,
      bottomSts: size.bodySts,
    },
    {
      label: '底边罗纹',
      rows: plan.bottomRibRows,
      topSts: size.bodySts,
      bottomSts: size.bodySts,
      rib: true,
    },
  ];

  return {
    title: '身体结构图',
    subtitle: `分离 → 底边 · 共 ${plan.bodyRows + plan.bottomRibRows} 行`,
    steps,
    topLabel: `分离处 ${stsText(size.bodySts, density)}`,
    bottomLabel: `收针 ${stsText(size.bodySts, density)}`,
    heightLabel: [
      `${plan.bodyRows + plan.bottomRibRows} 行`,
      cm((plan.bodyRows + plan.bottomRibRows) / rowsPerCm(density)),
    ],
    notes: [
      `平织 ${plan.bodyRows} 行后换细针织底边罗纹 ${plan.bottomRibRows} 行`,
      `纽洞在第 ${plan.buttonholeRows.join('、')} 行`,
    ],
  };
}

/** 袖子结构图：腋下挑针 → 平织 → 袖下减针 → 平织 → 袖口罗纹 */
export function sleeveBlueprint(
  size: SaddleCardiganSize,
  plan: RowPlan,
  density: Density,
): Blueprint {
  const decRows = plan.sleeveDecreaseTimes * plan.sleeveDecreaseEvery;
  const totalRound =
    plan.sleevePlainBefore + decRows + plan.sleevePlainAfter + plan.cuffRibRows;

  const steps: BpStep[] = [
    {
      label: '袖山平织',
      rows: plan.sleevePlainBefore,
      topSts: plan.sleevePickUp,
      bottomSts: plan.sleevePickUp,
      unit: '圈',
    },
    {
      label: '袖下减针',
      rows: decRows,
      topSts: plan.sleevePickUp,
      bottomSts: plan.sleeveCuffSts,
      unit: '圈',
      rule: `每 ${plan.sleeveDecreaseEvery} 圈 −2 针 × ${plan.sleeveDecreaseTimes} 次`,
    },
    {
      label: '袖口平织',
      rows: plan.sleevePlainAfter,
      topSts: plan.sleeveCuffSts,
      bottomSts: plan.sleeveCuffSts,
      unit: '圈',
    },
    {
      label: '袖口罗纹',
      rows: plan.cuffRibRows,
      topSts: plan.sleeveCuffSts,
      bottomSts: plan.sleeveCuffSts,
      rib: true,
      unit: '圈',
    },
  ];

  return {
    title: '袖子结构图',
    subtitle: `腋下挑 ${plan.sleevePickUp} 针 → 袖口 ${plan.sleeveCuffSts} 针 · 共 ${totalRound} 圈`,
    steps,
    topLabel: `挑针 ${stsText(plan.sleevePickUp, density)}`,
    bottomLabel: `袖口 ${stsText(plan.sleeveCuffSts, density)}`,
    heightLabel: [`${totalRound} 圈`, cm(totalRound / rowsPerCm(density))],
    notes: [
      `先平织 ${plan.sleevePlainBefore} 圈，之后每 ${plan.sleeveDecreaseEvery} 圈减 2 针 × ${plan.sleeveDecreaseTimes} 次`,
      `再平织 ${plan.sleevePlainAfter} 圈，换细针织袖口罗纹 ${plan.cuffRibRows} 圈收针`,
      `袖身 ${plan.sleevePickUp} 针来自斜肩段的袖子 ${size.slantSleeve} 针 + 腋下挑 ${plan.sleevePickUp - size.slantSleeve} 针`,
    ],
  };
}

/**
 * 把结构图画成绘制指令。
 *
 * 坐标系统：y 轴向下增长，第 1 步画在最上面（领口），
 * 和「从上往下织」的手上顺序一致，不用在脑子里翻转。
 */
export function renderBlueprint(bp: Blueprint, opts: BlueprintOptions = {}): RenderedChart {
  const width = opts.width ?? 320;
  const height = opts.height ?? 220;
  const colors = { ...PALETTE, ...(opts.colors ?? {}) };

  // 左右留够尺寸线和文字的地方
  const padTop = 46;
  const padBottom = 40;
  const padLeft = 14;
  const padRight = 84;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const totalRows = bp.steps.reduce((sum, s) => sum + s.rows, 0);
  const maxSts = bp.steps.reduce((m, s) => Math.max(m, s.topSts, s.bottomSts), 1);

  // 短段（罗纹 9 行、平织 9 圈）按真实比例画出来只有十几个像素，
  // 上面写不下段名，读者看到一条色带却不知道是什么。
  // 给每段设一个最小高度，再把其余段按比例压缩——编织书里罗纹带也普遍画得比实际厚。
  const MIN_STEP_H = 34;
  const kyRaw = totalRows > 0 ? plotH / totalRows : 0;
  const shownRows = bp.steps.map((s) => Math.max(s.rows, kyRaw > 0 ? MIN_STEP_H / kyRaw : s.rows));
  const totalShown = shownRows.reduce((a, b) => a + b, 0);

  const kx = plotW / maxSts;
  const ky = totalShown > 0 ? plotH / totalShown : 0;
  const cx = padLeft + plotW / 2;

  const xAt = (sts: number, side: -1 | 1) => cx + (side * sts * kx) / 2;
  /** 第 row 个「显示行」的 y；显示行不等于真实行号，只用于画图 */
  const yAt = (row: number) => padTop + row * ky;
  /** 第 i 段上边缘的显示行偏移 */
  const startAt = (i: number) => shownRows.slice(0, i).reduce((a, b) => a + b, 0);

  const ops: RenderOp[] = [];

  // —— 罗纹底：先铺浅色，避免描边时把文字压住 ——
  bp.steps.forEach((step, i) => {
    if (step.rib && step.rows > 0) {
      ops.push({
        t: 'rect',
        x: xAt(step.topSts, -1),
        y: yAt(startAt(i)),
        w: step.topSts * kx,
        h: shownRows[i]! * ky,
        fill: true,
        color: colors.rib,
        width: 0,
      });
    }
  });

  // —— 轮廓：左缘从上往下，右缘从下往上，闭合成一个多边形 ——
  const leftPts: [number, number][] = [];
  const rightPts: [number, number][] = [];
  bp.steps.forEach((step, i) => {
    const top = startAt(i);
    leftPts.push([xAt(step.topSts, -1), yAt(top)]);
    rightPts.push([xAt(step.topSts, 1), yAt(top)]);
    leftPts.push([xAt(step.bottomSts, -1), yAt(top + shownRows[i]!)]);
    rightPts.push([xAt(step.bottomSts, 1), yAt(top + shownRows[i]!)]);
  });
  ops.push({
    t: 'poly',
    pts: [...leftPts, ...rightPts.slice().reverse()],
    closed: true,
    fill: false,
    color: colors.outline,
  });

  // 顶边、底边加粗，让人一眼看出「这里是起针/收针」
  const first = bp.steps[0];
  const last = bp.steps[bp.steps.length - 1];
  if (first) {
    ops.push({
      t: 'line',
      x1: xAt(first.topSts, -1),
      y1: yAt(0),
      x2: xAt(first.topSts, 1),
      y2: yAt(0),
      width: 1.8,
      color: colors.outline,
    });
  }
  if (last) {
    ops.push({
      t: 'line',
      x1: xAt(last.bottomSts, -1),
      y1: yAt(totalShown),
      x2: xAt(last.bottomSts, 1),
      y2: yAt(totalShown),
      width: 1.8,
      color: colors.outline,
    });
  }

  // —— 分段线 + 段名 ——
  bp.steps.forEach((step, i) => {
    const top = startAt(i);
    if (i > 0) {
      ops.push({
        t: 'line',
        x1: xAt(step.topSts, -1),
        y1: yAt(top),
        x2: xAt(step.topSts, 1),
        y2: yAt(top),
        width: 0.9,
        color: colors.divider,
      });
    }

    // 段名挤不下就跳过，宁可少一行字也不让它压到轮廓线上
    const h = shownRows[i]! * ky;
    const maxTextW = Math.min(step.topSts, step.bottomSts) * kx - 8;
    const nameFits = step.label.length * 13 <= maxTextW;
    if (h >= 18 && nameFits) {
      const mid = yAt(top + shownRows[i]! / 2);
      ops.push({
        t: 'text',
        x: cx,
        y: h >= 30 ? mid - 7 : mid,
        text: step.label,
        size: 13,
        color: colors.label,
        align: 'center',
      });
      if (h >= 30) {
        ops.push({
          t: 'text',
          x: cx,
          y: mid + 9,
          text: `${step.rows} ${step.unit ?? '行'}`,
          size: 12,
          color: colors.dim,
          align: 'center',
        });
      }
    }
  });

  // —— 上方宽度尺寸线 ——
  ops.push({
    t: 'line',
    x1: xAt(first?.topSts ?? 0, -1),
    y1: padTop - 22,
    x2: xAt(first?.topSts ?? 0, 1),
    y2: padTop - 22,
    width: 0.9,
    color: colors.dim,
  });
  dimTicks(ops, xAt(first?.topSts ?? 0, -1), padTop - 22, colors.dim);
  dimTicks(ops, xAt(first?.topSts ?? 0, 1), padTop - 22, colors.dim);
  ops.push({
    t: 'text',
    x: cx,
    y: padTop - 32,
    text: bp.topLabel,
    size: 12,
    color: colors.label,
    align: 'center',
  });

  // —— 下方宽度尺寸线 ——
  const bottomY = padTop + plotH + 16;
  ops.push({
    t: 'line',
    x1: xAt(last?.bottomSts ?? 0, -1),
    y1: bottomY,
    x2: xAt(last?.bottomSts ?? 0, 1),
    y2: bottomY,
    width: 0.9,
    color: colors.dim,
  });
  dimTicks(ops, xAt(last?.bottomSts ?? 0, -1), bottomY, colors.dim);
  dimTicks(ops, xAt(last?.bottomSts ?? 0, 1), bottomY, colors.dim);
  ops.push({
    t: 'text',
    x: cx,
    y: bottomY + 12,
    text: bp.bottomLabel,
    size: 12,
    color: colors.label,
    align: 'center',
  });

  // —— 右侧高度尺寸线 ——
  const dimX = padLeft + plotW + 20;
  ops.push({
    t: 'line',
    x1: dimX,
    y1: padTop,
    x2: dimX,
    y2: padTop + plotH,
    width: 0.9,
    color: colors.dim,
  });
  for (const yy of [padTop, padTop + plotH]) {
    ops.push({ t: 'line', x1: dimX - 4, y1: yy, x2: dimX + 4, y2: yy, width: 0.9, color: colors.dim });
  }
  const midY = padTop + plotH / 2;
  bp.heightLabel.forEach((line, i) => {
    ops.push({
      t: 'text',
      x: dimX + 8,
      y: midY + (i - (bp.heightLabel.length - 1) / 2) * 15,
      text: line,
      size: 12,
      color: colors.label,
      align: 'left',
    });
  });

  return { width, height, ops };
}

/** 尺寸线两端的小竖杠，没有它读者分不清线画到哪 */
function dimTicks(ops: RenderOp[], x: number, y: number, color: string): void {
  ops.push({ t: 'line', x1: x, y1: y - 4, x2: x, y2: y + 4, width: 0.9, color });
}

/** 导出 SVG，便于在浏览器里核对版式、或贴进文档 */
export function blueprintToSvg(bp: Blueprint, opts: BlueprintOptions = {}): string {
  const r = renderBlueprint(bp, opts);
  const body = r.ops
    .map((op) => {
      switch (op.t) {
        case 'line':
          return `<line x1="${n(op.x1)}" y1="${n(op.y1)}" x2="${n(op.x2)}" y2="${n(op.y2)}" stroke="${op.color}" stroke-width="${op.width}"/>`;
        case 'poly': {
          const pts = op.pts.map(([x, y]) => `${n(x)},${n(y)}`).join(' ');
          return op.closed
            ? `<polygon points="${pts}" fill="${op.fill ? op.color : 'none'}" stroke="${op.color}" stroke-width="1.6"/>`
            : `<polyline points="${pts}" fill="none" stroke="${op.color}" stroke-width="1.6"/>`;
        }
        case 'circle':
          return `<circle cx="${n(op.cx)}" cy="${n(op.cy)}" r="${n(op.r)}" fill="${op.fill ? op.color : 'none'}" stroke="${op.color}"/>`;
        case 'rect':
          return `<rect x="${n(op.x)}" y="${n(op.y)}" width="${n(op.w)}" height="${n(op.h)}" fill="${op.fill ? op.color : 'none'}" stroke="${op.fill ? 'none' : op.color}" stroke-width="${op.width}"/>`;
        case 'text': {
          const anchor = op.align === 'center' ? 'middle' : op.align === 'right' ? 'end' : 'start';
          return `<text x="${n(op.x)}" y="${n(op.y)}" font-size="${op.size}" fill="${op.color}" text-anchor="${anchor}" dominant-baseline="middle" font-family="-apple-system, sans-serif">${op.text}</text>`;
        }
      }
    })
    .join('\n  ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${r.width}" height="${r.height}" viewBox="0 0 ${r.width} ${r.height}">\n  <rect width="100%" height="100%" fill="#fff"/>\n  ${body}\n</svg>`;
}

const n = (v: number) => Math.round(v * 100) / 100;
