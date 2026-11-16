/* 用 mock 的 wx / Page / App 跑一遍真实页面逻辑 */
const path = require('path');
const root = path.join(__dirname, '..');

let appInstance = null;
let pageInstance = null;

global.App = (opts) => { appInstance = opts; };
global.getApp = () => appInstance;
global.Page = (opts) => { pageInstance = opts; };

const calls = [];
global.wx = {
  showLoading: () => calls.push('loading'),
  hideLoading: () => calls.push('hide'),
  navigateTo: (o) => calls.push('nav:' + o.url),
  showToast: (o) => calls.push('toast:' + o.title),
  showModal: (o) => calls.push('modal:' + o.content),
  setClipboardData: (o) => { calls.push('clip'); if (o.success) o.success(); },
  navigateBack: () => calls.push('back'),
  getWindowInfo: () => ({ pixelRatio: 2, windowWidth: 375 }),
  // 图解页要用 canvas，这里给一个什么都不画的空实现
  createSelectorQuery: () => {
    const q = {
      in: () => q,
      select: () => q,
      fields: () => q,
      exec: (cb) => cb([null, null, null]),
    };
    return q;
  },
};

const mount = (file) => {
  pageInstance = null;
  require(path.join(root, file));
  const p = pageInstance;
  p.setData = function (d) { Object.assign(this.data, d); };
  return p;
};

require(path.join(root, 'miniprogram/app.js'));

// ---- 参数页 ----
const index = mount('miniprogram/pages/index/index.js');
index.onLoad();
console.log('① 参数页初始值:', index.data.patternName, '|', index.data.originDensity);

// 改成 18针×24行，2 码
index.onStsInput({ detail: { value: '18' } });
index.onRowsInput({ detail: { value: '24' } });
index.onSizeChange({ currentTarget: { dataset: { key: '2' } } });
console.log('② 修改后 changed =', index.data.changed);
index.onGenerate();
console.log('③ 调用记录:', calls.join(', '));

const plan = appInstance.globalData.plan;
console.log('④ 图解数据:', plan.size.label + '码', '| 身体', plan.size.bodySts, '针');
console.log('   短行', plan.plan.shortRowRows, '行 → 育克', plan.plan.yokeRows,
            '行(' + plan.plan.yokeRounds + '轮) → 斜肩', plan.plan.slantRows,
            '行 → 身体', plan.plan.bodyRows, '行 → 罗纹', plan.plan.bottomRibRows,
            '行 / 共', plan.plan.totalRows, '行');
console.log('   纽洞行:', plan.plan.buttonholeRows.join(','));
console.log('   袖子: 挑', plan.plan.sleevePickUp, '针 减', plan.plan.sleeveDecreaseTimes,
            '次到', plan.plan.sleeveCuffSts, '针');

// 行列数必须自洽
const pr = plan.plan;
if (pr.bodyEndRow !== pr.yokeRows + pr.slantRows + pr.bodyRows)
  throw new Error('行数对不上：bodyEndRow ' + pr.bodyEndRow);
if (pr.totalRows !== pr.bodyEndRow + pr.bottomRibRows)
  throw new Error('总行数对不上：' + pr.totalRows);
if (plan.size.afterSlant !== plan.size.afterYoke + pr.slantRounds * 8)
  throw new Error('斜肩加针数对不上');
console.log('⑤ 自洽检查: 育克', pr.yokeRows, '+ 斜肩', pr.slantRows, '+ 身体', pr.bodyRows,
            '= 第', pr.bodyEndRow, '行 / 共', pr.totalRows, '行 ✓');

// ---- 按胸围自定义（原图解没有的尺寸）----
calls.length = 0;
index.onSizeChange({ currentTarget: { dataset: { key: 'custom' } } });
index.onBustInput({ detail: { value: '98' } });
index.onGenerate();
const p2 = appInstance.globalData.plan;
console.log('⑤b 自定义 98cm: 身体', p2.size.bodySts, '针 | 共', p2.plan.totalRows, '行 | 育克', p2.plan.yokeRows, '行');
console.log('    调用:', calls.join(', '));

// 胸围非法
calls.length = 0;
index.onBustInput({ detail: { value: '500' } });
index.onGenerate();
console.log('⑤c 胸围超范围拦截:', calls.join(', '));

// ---- 图解页 ----
const pat = mount('miniprogram/pages/pattern/pattern.js');
pat.onLoad();
if (!pat.data.ready) throw new Error('图解页没准备好');
console.log('⑥ 图解页:', pat.data.subtitle);
for (const key of ['yokeSteps', 'bodySteps', 'sleeveSteps']) {
  console.log('   ' + key + ':', pat.data[key].map((s) => s.label + ' ' + s.change).join(' | '));
}
console.log('   画布: 育克', pat.data.yokeW + 'x' + pat.data.yokeH,
            '身体', pat.data.bodyW + 'x' + pat.data.bodyH,
            '袖子', pat.data.sleeveW + 'x' + pat.data.sleeveH);
// 结构图的每段针数必须首尾相接，否则图上会画出断口
for (const key of ['yokeSteps', 'sleeveSteps']) {
  const steps = pat.data[key];
  for (let i = 1; i < steps.length; i++) {
    const prevTo = steps[i - 1].change.split('→')[1].replace(/\s*针$/, '').trim();
    const curFrom = steps[i].change.split('→')[0].replace(/\s*针$/, '').trim();
    // 平织段没有箭头，跳过
    if (!steps[i].change.includes('→')) continue;
    if (prevTo !== curFrom) throw new Error(key + ' 第 ' + i + ' 段针数断开：' + prevTo + ' ≠ ' + curFrom);
  }
}
console.log('⑦ 结构图分段针数首尾相接 ✓');
pat.onCopyText();
console.log('   复制调用:', calls[calls.length - 1]);

// ---- 教程页 ----
const tut = mount('miniprogram/pages/tutorial/tutorial.js');
tut.onLoad();
console.log('⑥ 教程页:', tut.data.summary);
console.log('   待补充示例:', tut.data.sections[1].missingText);
tut.onCopy();
console.log('⑦ 复制调用:', calls[calls.length - 1]);

// ---- 边界：非法输入 ----
calls.length = 0;
index.data.stsPer10cm = '0';
index.onGenerate();
console.log('⑧ 非法输入拦截:', calls.join(', '));
