const core = require('../../libs/knit-core.js');
const app = getApp();

Page({
  data: {
    tutorial: null,
    sections: [],
    summary: '',
  },

  onLoad() {
    const t = app.globalData.tutorial;
    if (!t) {
      wx.showToast({ title: '数据丢失，请重新生成', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1200);
      return;
    }

    // WXML 不能直接渲染数组，先把 missing 拼成字符串
    const sections = t.sections.map((s) => ({
      phase: s.phase,
      title: s.title,
      lines: s.lines,
      missingText: s.missing.join('、'),
      checkpoints: s.lines.filter((l) => l.kind === 'checkpoint').length,
    }));

    const checkCount = sections.reduce((n, s) => n + s.checkpoints, 0);

    this.setData({
      tutorial: t,
      sections,
      summary: `${t.size} 码 · ${t.density} · ${sections.length} 个阶段 · ${checkCount} 处针数校验`,
    });
  },

  onCopy() {
    const text = core.renderTutorial(this.data.tutorial);
    wx.setClipboardData({
      data: text,
      success: () => wx.showToast({ title: '已复制', icon: 'success' }),
    });
  },

  onBack() {
    wx.navigateBack();
  },
});
