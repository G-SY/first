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
  };
}

Page({
  data: {
    ready: false,
    subtitle: '',
    garmentW: 0,
    garmentH: 0,
    sleeveW: 0,
    sleeveH: 0,
    bandW: 0,
    bandH: 0,
    steps: [],
    sleeveSteps: [],
    notes: [],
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

    const garment = core.garmentBlueprint(size, plan, pattern.density);
    const sleeve = core.sleeveBlueprint(size, plan, pattern.density);
    const { chart: band, holes } = buildBandChart(size, plan);

    this.blueprints = { garment, sleeve };
    this.rendered = {
      garment: core.renderBlueprint(garment, { width: CW, height: 420 }),
      sleeve: core.renderBlueprint(sleeve, { width: CW, height: 250 }),
      band: core.renderChart(band, { cellSize: 26, gutter: 26 }),
    };

    this.setData({
      ready: true,
      subtitle: `${densityLabel} · 领口 ${size.castOn} 针 → 下摆 ${size.bodySts} 针 · 共 ${plan.garmentRows} 行`,
      garmentW: this.rendered.garment.width,
      garmentH: this.rendered.garment.height,
      sleeveW: this.rendered.sleeve.width,
      sleeveH: this.rendered.sleeve.height,
      bandW: this.rendered.band.width,
      bandH: this.rendered.band.height,
      steps: garment.steps.map(stepToRow),
      sleeveSteps: sleeve.steps.map(stepToRow),
      notes: garment.notes,
      sleeveNotes: sleeve.notes,
      markers: [
        `第 1 行 · 领口起针 ${size.castOn} 针`,
        `第 ${plan.shortRowRows + 1} 行 · 后领短行结束（${size.shortRowEnd} 针）`,
        `第 ${plan.shortRowRows + plan.yokeRows + 1} 行 · 育克结束（${size.afterYoke} 针），放斜肩记号圈`,
        `第 ${plan.shortRowRows + plan.yokeRows + plan.slantRows} 行 · 斜肩加针结束（${size.afterSlant} 针），分离`,
        `第 ${plan.shortRowRows + plan.yokeRows + plan.slantRows + plan.bodyRows} 行 · 换细针织底边罗纹`,
      ],
      bandHoles: holes.length
        ? `育克开始后第 ${holes.join('、')} 行开纽洞`
        : '前 12 行内没有纽洞',
      bandNote: `完整门襟共 ${size.band} 针，通身到底边共 ${plan.garmentRows} 行`,
    });
  },

  onReady() {
    if (!this.data.ready) return;
    const dpr = DPR();
    const query = wx.createSelectorQuery().in(this);

    query.select('#garment').fields({ node: true });
    query.select('#sleeve').fields({ node: true });
    query.select('#band').fields({ node: true });
    query.exec((res) => {
      const [g, s, band] = res;
      const paint = (hit, key) => {
        if (hit && hit.node) {
          drawOps(setupCanvas(hit.node, this.rendered[key], dpr), this.rendered[key]);
        }
      };
      paint(g, 'garment');
      paint(s, 'sleeve');
      paint(band, 'band');
    });
  },

  onCopyText() {
    const { garment, sleeve } = this.blueprints;
    const lines = [];
    lines.push(`【${garment.title}】${garment.subtitle}`);
    lines.push(`${garment.topLabel} → ${garment.bottomLabel}`);
    for (const s of garment.steps) {
      lines.push(
        `· ${s.label}：${s.topSts} → ${s.bottomSts} 针，${s.rows} 行${s.rule ? '，' + s.rule : ''}`,
      );
    }
    for (const n of garment.notes) lines.push(`  ${n}`);
    lines.push('');
    lines.push('【关键行】');
    for (const m of this.data.markers) lines.push(`· ${m}`);
    lines.push('');
    lines.push(`【${sleeve.title}】${sleeve.subtitle}`);
    for (const s of sleeve.steps) {
      lines.push(
        `· ${s.label}：${s.topSts} → ${s.bottomSts} 针，${s.rows} 圈${s.rule ? '，' + s.rule : ''}`,
      );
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
