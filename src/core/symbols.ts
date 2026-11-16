/**
 * 棒针符号库
 *
 * 每个符号 = 一个 id + 中文名 + 缩写 + 一组「归一化绘制指令」。
 *
 * 归一化是关键：所有坐标都在 0..1 的格子里描述，渲染时乘以格子边长。
 * 这样同一套符号既能用 Canvas 画（小程序），也能用 SVG 画（导出/网页），
 * 不用维护两份图形代码。core 层不依赖任何绘图 API，可以纯逻辑测试。
 *
 * 符号取自中文棒针图解的通行画法（日本工业规格 JIS 一系）。
 * 图形只是辅助识别，真正无歧义的是 name / abbr。
 */

/** 一条绘制指令，坐标都是 0..1 的格子内相对值 */
export type DrawOp =
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number }
  | { t: 'poly'; pts: [number, number][]; closed?: boolean; fill?: boolean }
  | { t: 'circle'; cx: number; cy: number; r: number; fill?: boolean }
  | { t: 'text'; x: number; y: number; text: string; size: number };

export type KnitSymbolId =
  // —— 基础针 ——
  | 'knit'
  | 'purl'
  | 'knitTbl'
  | 'purlTbl'
  // —— 加针 ——
  | 'yo'
  | 'm1l'
  | 'm1r'
  | 'm1p'
  // —— 减针 ——
  | 'k2tog'
  | 'ssk'
  | 'skpo'
  | 'k3tog'
  | 'ssp'
  | 'cdd'
  // —— 滑针 / 特殊 ——
  | 'sl1wyif'
  | 'sl1wyib'
  | 'noStitch'
  // —— 绞花（跨格，用绳状标记） ——
  | 'cable2l'
  | 'cable2r'
  | 'cable4l'
  | 'cable4r'
  // —— 配色 ——
  | 'colorA'
  | 'colorB';

export interface KnitSymbol {
  id: KnitSymbolId;
  /** 中文名 */
  name: string;
  /** 图解/教程里常用的缩写 */
  abbr: string;
  /** 一行说明，写进文字教程时用 */
  desc: string;
  /** 归一化绘制指令 */
  ops: DrawOp[];
  /** 是否占位（noStitch 不织，只是排版占位） */
  empty?: boolean;
  /** 分类，用于符号面板分组 */
  group: '基础' | '加针' | '减针' | '滑针' | '绞花' | '配色';
}

/** 一条从 (x1,y1) 到 (x2,y2) 的线段 */
const line = (x1: number, y1: number, x2: number, y2: number): DrawOp => ({
  t: 'line',
  x1,
  y1,
  x2,
  y2,
});

/** 把两条斜线拼成「∧」或「∨」 */
const chevron = (up: boolean): DrawOp[] => {
  const top = up ? 0.22 : 0.78;
  const bottom = up ? 0.78 : 0.22;
  return [
    { t: 'poly', pts: [[0.18, bottom], [0.5, top], [0.82, bottom]] },
  ];
};

const textOp = (text: string, size = 0.42, y = 0.62): DrawOp => ({
  t: 'text',
  x: 0.5,
  y,
  text,
  size,
});

export const KNIT_SYMBOLS: Record<KnitSymbolId, KnitSymbol> = {
  knit: {
    id: 'knit',
    name: '下针',
    abbr: 'k',
    desc: '正面上针目呈 V 形',
    group: '基础',
    // 一个 V：两笔斜线交于底部
    ops: [{ t: 'poly', pts: [[0.28, 0.28], [0.5, 0.72], [0.72, 0.28]] }],
  },
  purl: {
    id: 'purl',
    name: '上针',
    abbr: 'p',
    desc: '正面呈横向凸起',
    group: '基础',
    ops: [line(0.2, 0.5, 0.8, 0.5)],
  },
  knitTbl: {
    id: 'knitTbl',
    name: '扭下针',
    abbr: 'ktbl',
    desc: '下针织后侧线圈，针目扭转',
    group: '基础',
    ops: [
      { t: 'poly', pts: [[0.28, 0.28], [0.5, 0.72], [0.72, 0.28]] },
      line(0.5, 0.28, 0.5, 0.72),
    ],
  },
  purlTbl: {
    id: 'purlTbl',
    name: '扭上针',
    abbr: 'ptbl',
    desc: '上针织后侧线圈',
    group: '基础',
    ops: [line(0.2, 0.5, 0.8, 0.5), line(0.5, 0.3, 0.5, 0.7)],
  },

  yo: {
    id: 'yo',
    name: '空加针',
    abbr: 'yo',
    desc: '持线绕右棒针一圈，形成镂空孔',
    group: '加针',
    ops: [{ t: 'circle', cx: 0.5, cy: 0.5, r: 0.2 }],
  },
  m1l: {
    id: 'm1l',
    name: '左加针',
    abbr: 'M1L',
    desc: '挑起横线，织扭下针（向左倾）',
    group: '加针',
    ops: [line(0.5, 0.22, 0.34, 0.78), textOp('+', 0.2, 0.3)],
  },
  m1r: {
    id: 'm1r',
    name: '右加针',
    abbr: 'M1R',
    desc: '挑起横线，织下针（向右倾）',
    group: '加针',
    ops: [line(0.5, 0.22, 0.66, 0.78), textOp('+', 0.2, 0.3)],
  },
  m1p: {
    id: 'm1p',
    name: '上针加针',
    abbr: 'M1L-p',
    desc: '反面上挑起横线加针',
    group: '加针',
    ops: [line(0.34, 0.3, 0.66, 0.7), line(0.66, 0.3, 0.34, 0.7)],
  },

  k2tog: {
    id: 'k2tog',
    name: '左上二并一',
    abbr: 'k2tog',
    desc: '下针同时并掉 2 针，右针在上',
    group: '减针',
    ops: [line(0.7, 0.24, 0.3, 0.76)],
  },
  ssk: {
    id: 'ssk',
    name: '右上二并一',
    abbr: 'ssk',
    desc: '滑针后拨收，左针在上',
    group: '减针',
    ops: [line(0.3, 0.24, 0.7, 0.76)],
  },
  skpo: {
    id: 'skpo',
    name: '右上二并一（滑拨）',
    abbr: 'skpo',
    desc: '滑 1 针、织 1 针、拨收',
    group: '减针',
    ops: [line(0.3, 0.24, 0.7, 0.76), line(0.62, 0.62, 0.78, 0.78)],
  },
  k3tog: {
    id: 'k3tog',
    name: '中上三并一',
    abbr: 'k3tog',
    desc: '三针并一针，中间针在上',
    group: '减针',
    ops: [...chevron(true), line(0.5, 0.22, 0.5, 0.8)],
  },
  ssp: {
    id: 'ssp',
    name: '上针右上二并一',
    abbr: 'Ssp',
    desc: '反面上的右上二并一',
    group: '减针',
    ops: [{ t: 'poly', pts: [[0.3, 0.24], [0.7, 0.76]] }, line(0.3, 0.76, 0.7, 0.24)],
  },
  cdd: {
    id: 'cdd',
    name: '中上三并一（下针）',
    abbr: 'cdd',
    desc: '滑两针、织一针、两针套过',
    group: '减针',
    ops: [textOp('∧', 0.5, 0.68)],
  },

  sl1wyif: {
    id: 'sl1wyif',
    name: '滑针（线在前）',
    abbr: 'sl1 wyif',
    desc: '持线在织物前面，上针方向滑一针',
    group: '滑针',
    ops: [line(0.3, 0.5, 0.7, 0.5), { t: 'circle', cx: 0.3, cy: 0.28, r: 0.09, fill: true }],
  },
  sl1wyib: {
    id: 'sl1wyib',
    name: '滑针（线在后）',
    abbr: 'sl1 wyib',
    desc: '持线在织物后面，上针方向滑一针',
    group: '滑针',
    ops: [line(0.3, 0.5, 0.7, 0.5), { t: 'circle', cx: 0.7, cy: 0.72, r: 0.09, fill: true }],
  },
  noStitch: {
    id: 'noStitch',
    name: '无针',
    abbr: '—',
    desc: '此处没有针目，仅用于排版对齐',
    group: '滑针',
    empty: true,
    ops: [],
  },

  cable2l: {
    id: 'cable2l',
    name: '2/2 左绞花',
    abbr: 'C4L',
    desc: '2 针在前交叉到左侧',
    group: '绞花',
    ops: [
      { t: 'poly', pts: [[0.35, 0.85], [0.35, 0.15], [0.68, 0.38]] },
      { t: 'poly', pts: [[0.65, 0.85], [0.65, 0.15], [0.32, 0.38]] },
    ],
  },
  cable2r: {
    id: 'cable2r',
    name: '2/2 右绞花',
    abbr: 'C4R',
    desc: '2 针在后交叉到右侧',
    group: '绞花',
    ops: [
      { t: 'poly', pts: [[0.35, 0.15], [0.35, 0.85], [0.68, 0.62]] },
      { t: 'poly', pts: [[0.65, 0.15], [0.65, 0.85], [0.32, 0.62]] },
    ],
  },
  cable4l: {
    id: 'cable4l',
    name: '小绞花左',
    abbr: 'C2L',
    desc: '1/1 左绞',
    group: '绞花',
    ops: [
      { t: 'poly', pts: [[0.4, 0.8], [0.4, 0.2], [0.62, 0.42]] },
      { t: 'poly', pts: [[0.6, 0.8], [0.6, 0.2], [0.38, 0.42]] },
    ],
  },
  cable4r: {
    id: 'cable4r',
    name: '小绞花右',
    abbr: 'C2R',
    desc: '1/1 右绞',
    group: '绞花',
    ops: [
      { t: 'poly', pts: [[0.4, 0.2], [0.4, 0.8], [0.62, 0.58]] },
      { t: 'poly', pts: [[0.6, 0.2], [0.6, 0.8], [0.38, 0.58]] },
    ],
  },

  colorA: {
    id: 'colorA',
    name: '配色 A',
    abbr: 'A',
    desc: '提花主色',
    group: '配色',
    ops: [{ t: 'poly', pts: [[0.15, 0.15], [0.85, 0.15], [0.85, 0.85], [0.15, 0.85]], closed: true, fill: true }],
  },
  colorB: {
    id: 'colorB',
    name: '配色 B',
    abbr: 'B',
    desc: '提花配色',
    group: '配色',
    ops: [{ t: 'circle', cx: 0.5, cy: 0.5, r: 0.28, fill: true }],
  },
};

/** 按分组列出符号，供符号面板使用 */
export function symbolGroups(): { group: string; items: KnitSymbol[] }[] {
  const order: KnitSymbol['group'][] = ['基础', '加针', '减针', '滑针', '绞花', '配色'];
  return order.map((group) => ({
    group,
    items: Object.values(KNIT_SYMBOLS).filter((s) => s.group === group),
  }));
}

export function getSymbol(id: KnitSymbolId): KnitSymbol {
  const s = KNIT_SYMBOLS[id];
  if (!s) throw new Error(`未知符号：${id}`);
  return s;
}
