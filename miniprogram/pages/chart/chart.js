const core = require('../../libs/knit-core.js');
const { drawOps, setupCanvas } = require('../../utils/draw.js');

const CELL = 30;
const GUTTER = 28;

/** 循环切换用的常用符号 */
const CYCLE = ['knit', 'purl', 'yo', 'k2tog', 'ssk', 'noStitch'];

/** 演示花样：2x2 罗纹打底，中间插一个洞眼和一条绞花，用来检验渲染 */
function buildDemo() {
  let c = core.createChart(14, 10, 'knit', '2x2 罗纹 + 洞眼演示');
  const rib = ['knit', 'knit', 'purl', 'purl'];
  for (let r = 0; r < c.height; r++) {
    if (r % 2 === 0) {
      c = core.fillRow(c, r, rib);
    } else {
      // 反面行：上下针互换
      c = core.fillRow(c, r, ['purl', 'purl', 'knit', 'knit']);
    }
  }
  // 第 5、6 行做一个镂空洞眼
  c = core.setCells(c, [
    [4, 4, 'yo'],
    [4, 6, 'k2tog'],
    [5, 5, 'yo'],
    [5, 7, 'ssk'],
  ]);
  // 右侧一条小绞花，每 4 行绞一次
  for (let r = 0; r < c.height; r++) {
    for (let col = 10; col < 14; col++) {
      const isTurn = (r + 1) % 4 === 0;
      const id = isTurn ? (r % 8 === 3 ? 'cable2l' : 'cable2r') : 'knit';
      c = core.setCell(c, r, col, id);
    }
  }
  c.repeat = { startCol: 0, cols: 4 };
  return c;
}

Page({
  data: {
    name: '',
    meta: '',
    cw: 0,
    ch: 0,
    tip: '点格子可以切换符号',
  },

  onLoad() {
    this.chart = buildDemo();
    const rendered = core.renderChart(this.chart, { cellSize: CELL, gutter: GUTTER });
    this.rendered = rendered;
    this.setData({
      name: this.chart.name,
      meta: `${this.chart.width} 针 × ${this.chart.height} 行 · 循环标记为第 1–4 列`,
      cw: rendered.width,
      ch: rendered.height,
    });
  },

  onReady() {
    wx.createSelectorQuery()
      .in(this)
      .select('#chart')
      .fields({ node: true, size: true })
      .exec((res) => {
        const info = res && res[0];
        if (!info || !info.node) return;
        const dpr = wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2;
        this.ctx = setupCanvas(info.node, this.rendered, dpr);
        this.paint();
      });
  },

  paint() {
    if (!this.ctx) return;
    drawOps(this.ctx, this.rendered);
  },

  onCanvasTap(e) {
    const rect = e.detail;
    const x = rect.x;
    const y = rect.y;

    const col = Math.floor((x - GUTTER) / CELL);
    const row = this.chart.height - 1 - Math.floor((y - GUTTER) / CELL);

    if (!core.inBounds(this.chart, row, col)) return;

    const current = core.getCell(this.chart, row, col);
    const next = CYCLE[(CYCLE.indexOf(current) + 1) % CYCLE.length];
    this.chart = core.setCell(this.chart, row, col, next);
    // 改了格子必须重算绘制指令，paint 只负责照着画
    this.rendered = core.renderChart(this.chart, { cellSize: CELL, gutter: GUTTER });

    this.setData({ tip: `第 ${row + 1} 行 第 ${col + 1} 列 → ${core.getSymbol(next).name}` });
    this.paint();
  },
});
