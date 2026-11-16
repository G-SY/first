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
index.onSizeChange({ currentTarget: { dataset: { size: '2' } } });
console.log('② 修改后 changed =', index.data.changed);
index.onGenerate();
console.log('③ 调用记录:', calls.join(', '));

const t = appInstance.globalData.tutorial;
console.log('④ 教程:', t.title, t.size + '码', '|', t.density);
console.log('   阶段数:', t.sections.length);
console.log('   阶段:', t.sections.map(s => s.title).join(' → '));

const castOn = t.sections[0].lines[0];
console.log('⑤ 起针:', castOn.text);
const sep = t.sections.find(s => s.phase === 'separate');
console.log('   分离校验:', sep.lines[1].text);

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
