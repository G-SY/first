const core = require('../../libs/knit-core.js');
const { drawOps, setupCanvas } = require('../../utils/draw.js');
const app = getApp();

const DPR = () => (wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2);

// 屏幕 375 − 页面 padding 32 − 卡片 padding 24 ≈ 319px，留一点余量
const CW = 310;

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

/** 结构图的一段 → 页面上的文字行 */
function stepToRow(step) {
  const unit = step.unit || '行';
  return {
    label: step.label,
    change: `${step.topSts} → ${step.bottomSts} 针`,
    rows: `${step.rows} ${unit}`,
    rule: step.rule || '',
    tone: step.rib ? 'plain' : 'main',
  };
}

Page({
  data: {
    ready: false,
    subtitle: '',
    yokeW: 0,
    yokeH: 0,
    bodyW: 0,
    bodyH: 0,
    sleeveW: 0,
    sleeveH: 0,
    bandW: 0,
    bandH: 0,
    yokeSteps: [],
    bodySteps: [],
    sleeveSteps: [],
    yokeNotes: [],
    bodyNotes: [],
    sleeveNotes: [],
    markers: [],
    bandHoles: '',
    bandNote: '',
    legend: '下针 · 上针 · 滑针（线在前）· 空加针 · 上针右上二并一',
  },

  onLoad() {
    const payload = app.globalData.plan;
    if (!payload) {
      wx.showToast({ title: '请先在参数页生成', icon: 'none' });
      return;
    }

    const { pattern, size, plan } = payload;
    const densityLabel = core.describeDensity(pattern.density);

    const yoke = core.yokeBlueprint(size, plan, pattern.density);
    const body = core.bodyBlueprint(size, plan, pattern.density);
    const sleeve = core.sleeveBlueprint(size, plan, pattern.density);
    const { chart: band, holes } = buildBandChart(size, plan);

    this.blueprints = { yoke, body, sleeve };
    this.rendered = {
      yoke: core.renderBlueprint(yoke, { width: CW, height: 230 }),
      body: core.renderBlueprint(body, { width: CW, height: 160 }),
      sleeve: core.renderBlueprint(sleeve, { width: CW, height: 250 }),
      band: core.renderChart(band, { cellSize: 26, gutter: 26 }),
    };

    this.setData({
      ready: true,
      subtitle: `${densityLabel} · 领口 ${size.castOn} 针 → 分离 ${size.afterSlant} 针 · 整件 ${plan.totalRows} 行`,
      yokeW: this.rendered.yoke.width,
      yokeH: this.rendered.yoke.height,
      bodyW: this.rendered.body.width,
      bodyH: this.rendered.body.height,
      sleeveW: this.rendered.sleeve.width,
      sleeveH: this.rendered.sleeve.height,
      bandW: this.rendered.band.width,
      bandH: this.rendered.band.height,
      yokeSteps: yoke.steps.map(stepToRow),
      bodySteps: body.steps.map(stepToRow),
      sleeveSteps: sleeve.steps.map(stepToRow),
      yokeNotes: yoke.notes,
      bodyNotes: body.notes,
      sleeveNotes: sleeve.notes,
      markers: [
        `第 1 行 · 领口起针 ${size.castOn} 针`,
        `第 ${plan.shortRowRows + 1} 行 · 后领短行结束（${size.shortRowEnd} 针）`,
        `第 ${plan.shortRowRows + plan.yokeRows + 1} 行 · 育克结束（${size.afterYoke} 针），放斜肩记号圈`,
        `第 ${plan.shortRowRows + plan.yokeRows + plan.slantRows} 行 · 斜肩加针结束（${size.afterSlant} 针），分离`,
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
    query.select('#body').fields({ node: true });
    query.select('#sleeve').fields({ node: true });
    query.select('#band').fields({ node: true });
    query.exec((res) => {
      const [y, b, s, band] = res;
      const paint = (hit, key) => {
        if (hit && hit.node) {
          drawOps(setupCanvas(hit.node, this.rendered[key], dpr), this.rendered[key]);
        }
      };
      paint(y, 'yoke');
      paint(b, 'body');
      paint(s, 'sleeve');
      paint(band, 'band');
    });
  },

  onCopyText() {
    const { yoke, body, sleeve } = this.blueprints;
    const lines = [];
    lines.push(`【${yoke.title}】${yoke.subtitle}`);
    lines.push(`${yoke.topLabel} → ${yoke.bottomLabel}`);
    for (const s of yoke.steps) {
      lines.push(`· ${s.label}：${s.topSts} → ${s.bottomSts} 针，${s.rows} 行${s.rule ? '，' + s.rule : ''}`);
    }
    for (const n of yoke.notes) lines.push(`  ${n}`);
    lines.push('');
    lines.push('【关键行】');
    for (const m of this.data.markers) lines.push(`· ${m}`);
    lines.push('');
    lines.push(`【${body.title}】${body.subtitle}`);
    for (const s of body.steps) {
      lines.push(`· ${s.label}：${s.topSts} 针，${s.rows} 行`);
    }
    for (const n of body.notes) lines.push(`  ${n}`);
    lines.push('');
    lines.push(`【${sleeve.title}】${sleeve.subtitle}`);
    for (const s of sleeve.steps) {
      lines.push(`· ${s.label}：${s.topSts} → ${s.bottomSts} 针，${s.rows} 圈${s.rule ? '，' + s.rule : ''}`);
    }
    for (const n of sleeve.notes) lines.push(`  ${n}`);
    lines.push('');
    lines.push(`【门襟】${this.data.bandHoles}；${this.data.bandNote}`);

    wx.setClipboardData({
      data: lines.join('\n'),
      success: () => wx.showToast({ title: '已复制', icon: 'success' }),
    });
  },
});
