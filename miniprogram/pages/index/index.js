const core = require('../../libs/knit-core.js');
const app = getApp();

Page({
  data: {
    patternName: '那一件开衫',
    patternDesc: '从上往下 · 马鞍肩 · 门襟连织',
    stsPer10cm: '15',
    rowsPer10cm: '20',
    originDensity: '15 针 × 20 行 = 10cm',
    sizes: [],
    selectedSize: '1',
    bustCm: '',
    changed: false,
  },

  onLoad() {
    const p = core.NA_YI_JIAN_CARDIGAN;
    // 尺码卡片上直接写胸围 —— 只写「1码/2码」用户无从判断自己该选哪个
    const busts = core.bustTable(p);
    const sizes = p.sizes.map((s) => ({
      key: s.label,
      title: `${s.label} 码`,
      sub: `${busts[s.label]}cm`,
    }));
    sizes.push({ key: 'custom', title: '自定义', sub: '按胸围' });

    this.setData({
      patternName: p.name,
      originDensity: core.describeDensity(p.density),
      stsPer10cm: String(p.density.stsPer10cm),
      rowsPer10cm: String(p.density.rowsPer10cm),
      sizes,
      selectedSize: p.sizes[0].label,
      bustCm: String(busts[p.sizes[0].label]),
    });
  },

  onStsInput(e) {
    this.setData({ stsPer10cm: e.detail.value });
    this.refreshChanged();
  },

  onRowsInput(e) {
    this.setData({ rowsPer10cm: e.detail.value });
    this.refreshChanged();
  },

  refreshChanged() {
    const origin = core.NA_YI_JIAN_CARDIGAN.density;
    const changed =
      Number(this.data.stsPer10cm) !== origin.stsPer10cm ||
      Number(this.data.rowsPer10cm) !== origin.rowsPer10cm;
    this.setData({ changed });
  },

  onSizeChange(e) {
    const key = e.currentTarget.dataset.key;
    const patch = { selectedSize: key };
    // 切到自定义时，把当前码的胸围预填进去，用户改个数字就行
    if (key === 'custom' && !this.data.bustCm) {
      patch.bustCm = String(core.bustTable(core.NA_YI_JIAN_CARDIGAN)[this.data.selectedSize] || '');
    }
    this.setData(patch);
  },

  onBustInput(e) {
    this.setData({ bustCm: e.detail.value });
  },

  onGenerate() {
    const sts = Number(this.data.stsPer10cm);
    const rows = Number(this.data.rowsPer10cm);

    if (!sts || !rows || sts <= 0 || rows <= 0) {
      wx.showToast({ title: '请填写有效的密度', icon: 'none' });
      return;
    }

    const custom = this.data.selectedSize === 'custom';
    const bust = Number(this.data.bustCm);
    const { min, max } = core.BUST_RANGE;
    if (custom && !(bust >= min && bust <= max)) {
      wx.showToast({ title: `胸围请填 ${min}~${max}cm`, icon: 'none' });
      return;
    }

    wx.showLoading({ title: '生成图解' });

    try {
      // ① 先换线：按你的密度重算全部针数（各部位独立换算、总数重新推导）
      const { pattern } = core.rescaleSaddleCardigan(
        core.NA_YI_JIAN_CARDIGAN,
        core.densityFromGauge(sts, rows),
      );

      // ② 再定尺寸：直接选原码，或按胸围反推一套新针数
      let target = pattern;
      let size;
      if (custom) {
        const fit = core.fitByBust(pattern, bust);
        target = { ...pattern, sizes: [...pattern.sizes, fit.size] };
        size = fit.size;
      } else {
        size = pattern.sizes.find((s) => s.label === this.data.selectedSize);
      }
      if (!size) throw new Error('找不到所选尺码');

      // ③ 算行数节奏，交给图解页去画
      const plan = core.planRows(target, size);
      app.globalData.plan = { pattern: target, size, plan };
      app.globalData.tutorial = core.buildSaddleTutorial(target, size.label);

      wx.hideLoading();
      wx.navigateTo({ url: '/pages/pattern/pattern' });
    } catch (err) {
      wx.hideLoading();
      wx.showModal({
        title: '生成失败',
        content: String(err && err.message ? err.message : err),
        showCancel: false,
      });
    }
  },
});
