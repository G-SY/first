const core = require('../../libs/knit-core.js');
const app = getApp();

Page({
  data: {
    patternName: '那一件开衫',
    patternDesc: '从上往下 · 马鞍肩 · 门襟连织',
    stsPer10cm: '15',
    rowsPer10cm: '20',
    originDensity: '15 针 × 20 行 = 10cm',
    sizes: ['1', '2', '3'],
    selectedSize: '1',
    changed: false,
  },

  onLoad() {
    const p = core.NA_YI_JIAN_CARDIGAN;
    this.setData({
      patternName: p.name,
      originDensity: core.describeDensity(p.density),
      stsPer10cm: String(p.density.stsPer10cm),
      rowsPer10cm: String(p.density.rowsPer10cm),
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
    this.setData({ selectedSize: e.currentTarget.dataset.size });
  },

  onGenerate() {
    const sts = Number(this.data.stsPer10cm);
    const rows = Number(this.data.rowsPer10cm);

    if (!sts || !rows || sts <= 0 || rows <= 0) {
      wx.showToast({ title: '请填写有效的密度', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '换算中' });

    try {
      // 换密度重算：各部位针数与总数全部重新推导，保证内部自洽
      const { pattern } = core.rescaleSaddleCardigan(
        core.NA_YI_JIAN_CARDIGAN,
        core.densityFromGauge(sts, rows),
      );
      const tutorial = core.buildSaddleTutorial(pattern, this.data.selectedSize);
      app.globalData.tutorial = tutorial;

      wx.hideLoading();
      wx.navigateTo({ url: '/pages/tutorial/tutorial' });
    } catch (err) {
      wx.hideLoading();
      wx.showModal({
        title: '换算失败',
        content: String(err && err.message ? err.message : err),
        showCancel: false,
      });
    }
  },
});
