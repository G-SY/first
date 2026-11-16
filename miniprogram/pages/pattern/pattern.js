const core = require('../../libs/knit-core.js');
const { drawOps, setupCanvas } = require('../../utils/draw.js');
const app = getApp();

const DPR = () => (wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2);

/** 门襟花样网格：9 针 1×1 罗纹，纽洞按实际行号标出来 */
function buildBandChart(size, plan) {
  const rows = 12;
  let chart = core.createChart(size.band, rows, 'knit', '门襟 1×1 罗纹');

  for (let r = 0; r < rows; r++) {
    const face = r % 2 === 0; // 偶数行是正面
    const row = [];
    for (let col = 0; col < size.band; col++) {
      if (col === 0) row.push('sl1wyif');
      else if (col === size.band - 1) row.push(face ? 'purl' : 'knit');
      else row.push((col % 2 === 1) === face ? 'knit' : 'purl');
    }
    chart = core.setCells(
      chart,
      row.map((s, col) => [r, col, s]),
    );
  }

  // 纽洞落在图解的前 12 行内就标出来（yo + ssp 占两格）
  const holes = plan.buttonholeRows.filter((row) => row <= rows);
  const edits = [];
  for (const row of holes) {
    edits.push([row - 1, 2, 'yo']);
    edits.push([row - 1, 3, 'ssp']);
  }
  if (edits.length) chart = core.setCells(chart, edits);

  return { chart, holes };
}

Page({
  data: {
    ready: false,
    title: '',
    subtitle: '',
    yokeW: 0,
    yokeH: 0,
    sleeveW: 0,
    sleeveH: 0,
    bandW: 0,
    bandH: 0,
    segs: [],
    markers: [],
    sleeveSummary: [],
    bandHoles: '',
    bandNote: '',
  },

  onLoad() {
    const payload = app.globalData.plan;
    if (!payload) {
      wx.showToast({ title: '请先在参数页生成', icon: 'none' });
      return;
    }

    const { pattern, size, plan } = payload;
    const densityLabel = core.describeDensity(pattern.density);

    const yoke = core.yokeSchematic(size, plan, densityLabel);
    const sleeve = core.sleeveSchematic(size, plan, densityLabel);
    const { chart: band, holes } = buildBandChart(size, plan);

    this.rendered = {
      // 屏幕 375 - 页面 padding 32 - 卡片 padding 24 ≈ 319px 可用
      yoke: core.renderSchematic(yoke, { width: 310, height: 340 }),
      sleeve: core.renderSchematic(sleeve, { width: 310, height: 270 }),
      band: core.renderChart(band, { cellSize: 26, gutter: 26 }),
    };

    this.setData({
      ready: true,
      title: yoke.title,
      subtitle: yoke.subtitle,
      yokeW: this.rendered.yoke.width,
      yokeH: this.rendered.yoke.height,
      sleeveW: this.rendered.sleeve.width,
      sleeveH: this.rendered.sleeve.height,
      bandW: this.rendered.band.width,
      bandH: this.rendered.band.height,
      segs: yoke.segments.map((s) => ({
        label: s.label,
        detail:
          s.changes > 0
            ? `${s.fromSts} → ${s.toSts} 针 · ${s.rows} 行 · 每 ${s.everyRows} 行 ${s.stepSts > 0 ? '+' : ''}${s.stepSts} 针 × ${s.changes} 次`
            : `${s.fromSts} 针 · 平织 ${s.rows} 行`,
        tone: s.changes > 0 ? 'inc' : 'plain',
      })),
      markers: yoke.markers.map((m) => `第 ${m.row} 行 · ${m.text}`),
      sleeveSummary: [
        `挑 ${plan.sleevePickUp} 针，先平织 ${plan.sleevePlainBefore} 圈`,
        `之后每 ${plan.sleeveDecreaseEvery} 圈减 2 针，共 ${plan.sleeveDecreaseTimes} 次 → 剩 ${plan.sleeveCuffSts} 针`,
        `再平织 ${plan.sleevePlainAfter} 圈，换细针织袖口 ${plan.cuffRibRows} 圈`,
      ],
      bandHoles: holes.length ? `前 12 行内的纽洞：第 ${holes.join('、')} 行` : '前 12 行内没有纽洞',
      bandNote: `完整门襟共 ${size.band} 针，长度到第 ${plan.totalRows} 行`,
    });
  },

  onReady() {
    if (!this.data.ready) return;
    const dpr = DPR();
    const query = wx.createSelectorQuery().in(this);

    query.select('#yoke').fields({ node: true });
    query.select('#sleeve').fields({ node: true });
    query.select('#band').fields({ node: true });
    query.exec((res) => {
      const [y, s, b] = res;
      if (y && y.node) drawOps(setupCanvas(y.node, this.rendered.yoke, dpr), this.rendered.yoke);
      if (s && s.node) drawOps(setupCanvas(s.node, this.rendered.sleeve, dpr), this.rendered.sleeve);
      if (b && b.node) drawOps(setupCanvas(b.node, this.rendered.band, dpr), this.rendered.band);
    });
  },

  onCopyText() {
    const lines = [];
    lines.push(this.data.title);
    lines.push(this.data.subtitle);
    lines.push('');
    lines.push('【分段】');
    for (const s of this.data.segs) lines.push(`· ${s.label}：${s.detail}`);
    lines.push('');
    lines.push('【关键行】');
    for (const m of this.data.markers) lines.push(`· ${m}`);
    lines.push('');
    lines.push('【袖子】');
    for (const s of this.data.sleeveSummary) lines.push(`· ${s}`);
    lines.push('');
    lines.push(`【门襟】${this.data.bandHoles}；${this.data.bandNote}`);

    wx.setClipboardData({
      data: lines.join('\n'),
      success: () => wx.showToast({ title: '已复制', icon: 'success' }),
    });
  },
});
