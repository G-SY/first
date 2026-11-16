/* 自动生成，请勿手改。源码在 src/core/，改完执行 npm run build:core */
"use strict";
var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  BUST_RANGE: () => BUST_RANGE,
  KNIT_SYMBOLS: () => KNIT_SYMBOLS,
  NA_YI_JIAN_CARDIGAN: () => NA_YI_JIAN_CARDIGAN,
  RAGLAN_CARDIGAN: () => RAGLAN_CARDIGAN,
  SADDLE_CARDIGAN: () => SADDLE_CARDIGAN,
  SET_IN_FIVE_PIECE_CARDIGAN: () => SET_IN_FIVE_PIECE_CARDIGAN,
  afterSlantSum: () => afterSlantSum,
  alignDown: () => alignDown,
  alignNearest: () => alignNearest,
  alignParity: () => alignParity,
  alignUp: () => alignUp,
  armholeDepth: () => armholeDepth,
  armholeStraight: () => armholeStraight,
  backAfterShortRows: () => backAfterShortRows,
  backNeckWidth: () => backNeckWidth,
  blueprintToSvg: () => blueprintToSvg,
  bodyFromSlant: () => bodyFromSlant,
  buildSaddleTutorial: () => buildSaddleTutorial,
  bustOf: () => bustOf,
  bustTable: () => bustTable,
  buttonBandStitches: () => buttonBandStitches,
  buttonholeRows: () => buttonholeRows,
  castOnSum: () => castOnSum,
  chartFromRows: () => chartFromRows,
  chartToSvg: () => chartToSvg,
  checkSupport: () => checkSupport,
  createChart: () => createChart,
  densityFromGauge: () => densityFromGauge,
  describeDensity: () => describeDensity,
  describeRow: () => describeRow,
  describeSize: () => describeSize,
  distribute: () => distribute,
  easeMidpoint: () => easeMidpoint,
  easeRange: () => easeRange,
  fillRow: () => fillRow,
  fitByBust: () => fitByBust,
  formatDistribution: () => formatDistribution,
  formatShortRow: () => formatShortRow,
  frontAfterShortRows: () => frontAfterShortRows,
  garmentBlueprint: () => garmentBlueprint,
  getCell: () => getCell,
  getSymbol: () => getSymbol,
  inBounds: () => inBounds,
  isSupported: () => isSupported,
  neckCastOnFactor: () => neckCastOnFactor,
  phaseTitles: () => phaseTitles,
  phasesFor: () => phasesFor,
  planCm: () => planCm,
  planRows: () => planRows,
  raglanSplit: () => raglanSplit,
  renderBlueprint: () => renderBlueprint,
  renderChart: () => renderChart,
  renderTutorial: () => renderTutorial,
  rescaleBandRepeats: () => rescaleBandRepeats,
  rescaleRows: () => rescaleRows,
  rescaleSaddleCardigan: () => rescaleSaddleCardigan,
  rescaleStitches: () => rescaleStitches,
  rescaleToMany: () => rescaleToMany,
  rowsPerCm: () => rowsPerCm,
  setCell: () => setCell,
  setCells: () => setCells,
  shortRowRows: () => shortRowRows,
  slantRounds: () => slantRounds,
  slantShoulderHeight: () => slantShoulderHeight,
  sleeveAtYoke: () => sleeveAtYoke,
  sleeveBlueprint: () => sleeveBlueprint,
  sleeveCapHeight: () => sleeveCapHeight,
  sleeveWidth: () => sleeveWidth,
  splitShortRow: () => splitShortRow,
  stsPerCm: () => stsPerCm,
  suggestMaxStep: () => suggestMaxStep,
  symbolGroups: () => symbolGroups,
  toNotation: () => toNotation,
  toRows: () => toRows,
  toSts: () => toSts,
  validateSaddleCardigan: () => validateSaddleCardigan,
  yokeRounds: () => yokeRounds
});
module.exports = __toCommonJS(index_exports);

// src/core/density.ts
function stsPerCm(density) {
  return density.stsPer10cm / 10;
}
function rowsPerCm(density) {
  if (density.rowsPer10cm === void 0) {
    throw new Error("该图解只给出了针密度，缺少行密度，无法推算行数");
  }
  return density.rowsPer10cm / 10;
}
function densityFromGauge(sts, rows) {
  const d = { stsPer10cm: sts };
  if (rows !== void 0) d.rowsPer10cm = rows;
  return d;
}

// src/core/convert.ts
function applyRounding(v, mode) {
  if (mode === "floor") return Math.floor(v);
  if (mode === "ceil") return Math.ceil(v);
  return Math.round(v);
}
function toSts(cm2, density, mode = "round") {
  return applyRounding(cm2 * stsPerCm(density), mode);
}
function toRows(cm2, density, mode = "round") {
  return applyRounding(cm2 * rowsPerCm(density), mode);
}
function alignDown(n2, multiple) {
  if (multiple <= 0) throw new RangeError(`multiple 必须为正数，收到 ${multiple}`);
  return n2 - n2 % multiple;
}
function alignUp(n2, multiple) {
  const down = alignDown(n2, multiple);
  return down === n2 ? n2 : down + multiple;
}
function alignNearest(n2, multiple) {
  const down = alignDown(n2, multiple);
  return n2 - down <= multiple / 2 ? down : down + multiple;
}
function alignParity(n2, parity) {
  const wantOdd = parity === "odd";
  const isOdd = Math.abs(n2 % 2) === 1;
  return wantOdd === isOdd ? n2 : n2 + 1;
}

// src/core/distribute.ts
function assertPositiveInt(n2, name) {
  if (!Number.isInteger(n2) || n2 <= 0) {
    throw new RangeError(`${name} 必须是正整数，收到 ${n2}`);
  }
}
function assertNonNegativeInt(n2, name) {
  if (!Number.isInteger(n2) || n2 < 0) {
    throw new RangeError(`${name} 必须是非负整数，收到 ${n2}`);
  }
}
function distribute(totalRows, totalChanges, interval = 2, remainderFirst = true) {
  assertNonNegativeInt(totalRows, "totalRows");
  assertNonNegativeInt(totalChanges, "totalChanges");
  assertPositiveInt(interval, "interval");
  if (totalRows === 0 || totalChanges === 0) {
    return {
      steps: [],
      segments: totalChanges > 0 ? 1 : 0,
      changes: 0,
      coveredRows: 0,
      tailPlainRows: totalRows,
      remainderRows: 0,
      valid: true
    };
  }
  const units = Math.floor(totalRows / interval);
  const remainderRows = totalRows - units * interval;
  const segments = totalChanges + 1;
  if (units < segments) {
    throw new RangeError(
      `无法在 ${totalRows} 行（每 ${interval} 行一单位，共 ${units} 单位）内均匀铺开 ${totalChanges} 次加减针：至少需要 ${segments * interval} 行。请减少操作次数、增大行数，或把 interval 调小。`
    );
  }
  const q = Math.floor(units / segments);
  const r = units % segments;
  const longSteps = segments - r;
  const shortSteps = r;
  const longUnit = q;
  const shortUnit = q + 1;
  const steps = [];
  if (remainderFirst) {
    if (shortSteps > 0) steps.push({ everyRows: shortUnit * interval, times: shortSteps });
    if (longSteps > 0) steps.push({ everyRows: longUnit * interval, times: longSteps });
  } else {
    if (longSteps > 0) steps.push({ everyRows: longUnit * interval, times: longSteps });
    if (shortSteps > 0) steps.push({ everyRows: shortUnit * interval, times: shortSteps });
  }
  const coveredRows = units * interval;
  const lastStep = steps[steps.length - 1];
  return {
    steps,
    segments,
    changes: segments - 1,
    coveredRows,
    tailPlainRows: lastStep ? lastStep.everyRows : 0,
    remainderRows,
    valid: coveredRows + remainderRows === totalRows && segments - 1 === totalChanges
  };
}
function toNotation(res, stsPerTime) {
  return res.steps.map((s) => `${s.everyRows}-${stsPerTime}-${s.times}`);
}
function formatDistribution(res, action = "加1针") {
  if (res.steps.length === 0) return "本段不加不减";
  const parts = res.steps.map((s) => `每${s.everyRows}行${action}×${s.times}`);
  return `${parts.join("，")}（末段${res.tailPlainRows}行为平织，实际${action.replace("1针", "")}${res.changes}次）`;
}

// src/core/shortRow.ts
function suggestMaxStep(total) {
  if (total <= 0) throw new RangeError(`总针数必须为正整数，收到 ${total}`);
  if (total < 20) return 3;
  if (total < 30) return 4;
  return 5;
}
function splitShortRow(total, maxStep) {
  if (!Number.isInteger(total) || total <= 0) {
    throw new RangeError(`单侧引返针数必须是正整数，收到 ${total}`);
  }
  const stepMax = maxStep != null ? maxStep : suggestMaxStep(total);
  if (!Number.isInteger(stepMax) || stepMax <= 0) {
    throw new RangeError(`最大步长必须是正整数，收到 ${stepMax}`);
  }
  const steps = [];
  let remaining = total;
  let current = Math.min(stepMax, total);
  while (remaining > 0) {
    const take = Math.min(current, remaining);
    steps.push(take);
    remaining -= take;
    current -= 1;
    if (current < 1) {
      current = Math.min(stepMax, Math.max(1, Math.floor(remaining / 2)));
    }
  }
  return {
    steps,
    turns: steps.length,
    rows: steps.length * 2,
    totalSts: steps.reduce((a, b) => a + b, 0)
  };
}
function formatShortRow(plan) {
  return `${plan.steps.join(",")}（共 ${plan.turns} 次，${plan.rows} 行）`;
}

// src/core/rules.ts
function easeRange(level) {
  switch (level) {
    case "tight":
      return [1, 2];
    case "fitted":
      return [6, 8];
    case "loose":
      return [15, 20];
  }
}
function easeMidpoint(level) {
  const [lo, hi] = easeRange(level);
  return (lo + hi) / 2;
}
function neckCastOnFactor(style) {
  switch (style) {
    case "halfTurtle":
      return 0.8;
    case "smallRound":
      return 0.9;
    case "lowRound":
      return 1;
  }
}
function backNeckWidth(shoulderWidth) {
  return shoulderWidth / 3 + 4;
}
function slantShoulderHeight(shoulderWidth) {
  return shoulderWidth / 10;
}
function armholeStraight(bust, gender = "women", shoulder = "normal") {
  const base = bust / 10;
  if (shoulder === "flat") return base + 13;
  return base + (gender === "men" ? 11 : 10);
}
function armholeDepth(bust, shoulderWidth, gender = "women", shoulder = "normal") {
  return armholeStraight(bust, gender, shoulder) + slantShoulderHeight(shoulderWidth);
}
function sleeveCapHeight(bust) {
  return bust / 10 + 4;
}
function sleeveWidth(bust, gender = "women", shoulder = "normal") {
  const base = bust * 1.5 / 10;
  if (shoulder === "flat") return base + 7.5;
  return base + (gender === "men" ? 4.5 : 3.5);
}
function raglanSplit(totalSts, frontPercent = 35) {
  if (!Number.isInteger(totalSts) || totalSts <= 0) {
    throw new RangeError(`起针数必须是正整数，收到 ${totalSts}`);
  }
  const front = Math.round(totalSts * frontPercent / 100);
  const sleeve = Math.round((totalSts - front * 2) / 2);
  const stem = totalSts - front * 2 - sleeve * 2;
  return { front, back: front, sleeve, stem };
}
function buttonBandStitches(repeats) {
  if (!Number.isInteger(repeats) || repeats <= 0) {
    throw new RangeError(`门襟重复次数必须是正整数，收到 ${repeats}`);
  }
  return 1 + repeats * 2;
}
function buttonholeRows(count, spacing, firstRow) {
  if (!Number.isInteger(count) || count <= 0) {
    throw new RangeError(`纽洞数量必须是正整数，收到 ${count}`);
  }
  if (!Number.isInteger(spacing) || spacing <= 0) {
    throw new RangeError(`纽洞间隔必须是正整数，收到 ${spacing}`);
  }
  return Array.from({ length: count }, (_, i) => firstRow + i * spacing);
}

// src/core/garment.ts
function shortRowRows(s) {
  return (s.shortRowEnd - s.castOn) / 4;
}
function yokeRounds(s) {
  return (s.afterYoke - s.shortRowEnd) / 4;
}
function slantRounds(s) {
  return (s.afterSlant - s.afterYoke) / 8;
}
function frontAfterShortRows(s) {
  return s.front + shortRowRows(s);
}
function backAfterShortRows(s) {
  return s.back + shortRowRows(s) * 2;
}
function sleeveAtYoke(s) {
  return (s.afterYoke - s.band * 2 - frontAfterShortRows(s) * 2 - backAfterShortRows(s)) / 2;
}
function castOnSum(s) {
  return s.band * 2 + s.front * 2 + s.shoulder * 2 + s.back;
}
function afterSlantSum(s) {
  return s.band * 2 + s.slantFront * 2 + s.slantSleeve * 2 + s.slantBack + s.slantSts * 4;
}
function bodyFromSlant(s) {
  return s.afterSlant - s.sleeveOnHold * 2 + s.underarmCastOn * 2;
}
function validateSaddleCardigan(p) {
  const issues = [];
  if (p.bandRepeats <= 0) {
    issues.push({ code: "BAND_REPEATS", message: "门襟重复次数必须为正整数" });
  }
  for (const s of p.sizes) {
    const expectedBand = 1 + p.bandRepeats * 2;
    if (s.band !== expectedBand) {
      issues.push({
        code: "BAND_MISMATCH",
        size: s.label,
        message: `门襟针数 ${s.band} 与 1+2×${p.bandRepeats}=${expectedBand} 不符`
      });
    }
    const castOn = castOnSum(s);
    if (castOn !== s.castOn) {
      issues.push({
        code: "CAST_ON_MISMATCH",
        size: s.label,
        message: `起针分解合计 ${castOn} 针，与声明的 ${s.castOn} 针不符`
      });
    }
    const slant = afterSlantSum(s);
    if (slant !== s.afterSlant) {
      issues.push({
        code: "SLANT_TOTAL_MISMATCH",
        size: s.label,
        message: `斜肩末各部位合计 ${slant} 针，与声明的 ${s.afterSlant} 针不符`
      });
    }
    const body = bodyFromSlant(s);
    if (body !== s.bodySts) {
      issues.push({
        code: "BODY_MISMATCH",
        size: s.label,
        message: `分离后身体应为 ${body} 针，与声明的 ${s.bodySts} 针不符`
      });
    }
    const yokeDelta = s.afterYoke - s.shortRowEnd;
    if (yokeDelta <= 0 || yokeDelta % 4 !== 0) {
      issues.push({
        code: "YOKE_ROUNDS",
        size: s.label,
        message: `育克加针 ${yokeDelta} 针不是 4 的倍数，除不尽（每轮加 4 针）`
      });
    }
    const slantDelta = s.afterSlant - s.afterYoke;
    if (slantDelta <= 0 || slantDelta % 8 !== 0) {
      issues.push({
        code: "SLANT_ROUNDS",
        size: s.label,
        message: `斜肩加针 ${slantDelta} 针不是 8 的倍数，除不尽（每轮加 8 针）`
      });
    }
    const shortDelta = s.shortRowEnd - s.castOn;
    if (shortDelta <= 0 || shortDelta % 4 !== 0) {
      issues.push({
        code: "SHORT_ROW_ROWS",
        size: s.label,
        message: `短行加针 ${shortDelta} 针不是 4 的倍数（每次短行加 4 针）`
      });
    }
    const sleeve = sleeveAtYoke(s);
    if (!Number.isInteger(sleeve) || sleeve <= 0) {
      issues.push({
        code: "YOKE_SLEEVE",
        size: s.label,
        message: `育克末袖子针数 ${sleeve} 不是正整数，育克分解对不上`
      });
    }
  }
  return issues;
}
var NA_YI_JIAN_CARDIGAN = {
  name: "那一件开衫",
  density: { stsPer10cm: 15, rowsPer10cm: 20 },
  bandRepeats: 4,
  // 行数基准来自原图解正文（编织说明页 5-10），只存推不出来的那些：
  // 「短行 + 育克 + 斜肩 + 身体」三段恒为 107 行，见 rows.ts
  rows: {
    "1": {
      bodyEndRow: 97,
      bottomRibRows: 9,
      yokeEndRow: 22,
      firstButtonholeRow: 12,
      buttonholeSpacing: 18,
      buttonholeCount: 6,
      cuffSts: 44
    },
    "2": {
      bodyEndRow: 95,
      bottomRibRows: 9,
      yokeEndRow: 24,
      firstButtonholeRow: 10,
      buttonholeSpacing: 18,
      buttonholeCount: 6,
      cuffSts: 49
    },
    "3": {
      bodyEndRow: 93,
      bottomRibRows: 9,
      yokeEndRow: 26,
      firstButtonholeRow: 8,
      buttonholeSpacing: 18,
      buttonholeCount: 6,
      cuffSts: 54
    }
  },
  sizes: [
    {
      label: "1",
      castOn: 91,
      band: 9,
      front: 14,
      shoulder: 7,
      back: 31,
      shortRowEnd: 131,
      afterYoke: 175,
      afterSlant: 263,
      slantFront: 34,
      slantSleeve: 51,
      slantBack: 71,
      slantSts: 1,
      bodySts: 167,
      sleeveOnHold: 51,
      underarmCastOn: 3
    },
    {
      label: "2",
      castOn: 91,
      band: 9,
      front: 14,
      shoulder: 7,
      back: 31,
      shortRowEnd: 139,
      afterYoke: 187,
      afterSlant: 283,
      slantFront: 37,
      slantSleeve: 55,
      slantBack: 77,
      slantSts: 1,
      bodySts: 181,
      sleeveOnHold: 55,
      underarmCastOn: 4
    },
    {
      label: "3",
      castOn: 91,
      band: 9,
      front: 14,
      shoulder: 7,
      back: 31,
      shortRowEnd: 147,
      afterYoke: 199,
      afterSlant: 303,
      slantFront: 40,
      slantSleeve: 59,
      slantBack: 83,
      slantSts: 1,
      bodySts: 195,
      sleeveOnHold: 59,
      underarmCastOn: 5
    }
  ]
};

// src/core/rescale.ts
function roundBy(v, mode) {
  if (mode === "floor") return Math.floor(v);
  if (mode === "ceil") return Math.ceil(v);
  return Math.round(v);
}
function rescaleStitches(sts, from, to, multiple = 1, mode = "round") {
  if (sts < 0) throw new RangeError(`针数不能为负，收到 ${sts}`);
  if (multiple <= 0) throw new RangeError(`模数必须为正整数，收到 ${multiple}`);
  const cm2 = sts / stsPerCm(from);
  const raw = cm2 * stsPerCm(to);
  const rounded = roundBy(raw, mode);
  const result = multiple > 1 ? alignNearest(rounded, multiple) : rounded;
  return { fromValue: sts, physicalCm: cm2, raw, result, delta: result - rounded };
}
function rescaleRows(rows, from, to, evenOnly = true, mode = "round") {
  if (rows < 0) throw new RangeError(`行数不能为负，收到 ${rows}`);
  const cm2 = rows / rowsPerCm(from);
  const raw = cm2 * rowsPerCm(to);
  const rounded = roundBy(raw, mode);
  const result = evenOnly ? alignParity(rounded, "even") : rounded;
  return { fromValue: rows, physicalCm: cm2, raw, result, delta: result - rounded };
}
function rescaleBandRepeats(repeats, from, to) {
  if (repeats <= 0) throw new RangeError(`门襟重复次数必须为正整数，收到 ${repeats}`);
  const bandSts = 1 + repeats * 2;
  const cm2 = bandSts / stsPerCm(from);
  const rawSts = cm2 * stsPerCm(to);
  const bodySts = rawSts - 1;
  const newRepeats = Math.max(1, Math.round(bodySts / 2));
  return { from: repeats, to: newRepeats, physicalCm: cm2 };
}
function rescaleSaddleCardigan(pattern, to) {
  var _a;
  const from = pattern.density;
  const details = {};
  const bandInfo = rescaleBandRepeats(pattern.bandRepeats, from, to);
  const newBand = 1 + bandInfo.to * 2;
  const sizes = pattern.sizes.map((s) => {
    const conv = (key, value) => {
      const r = rescaleStitches(value, from, to);
      details[`${s.label}.${key}`] = r;
      return r.result;
    };
    const front = conv("front", s.front);
    const shoulder = conv("shoulder", s.shoulder);
    const back = conv("back", s.back);
    const slantFront = conv("slantFront", s.slantFront);
    const slantSleeve = conv("slantSleeve", s.slantSleeve);
    const sleeveOnHold = conv("sleeveOnHold", s.sleeveOnHold);
    const underarm = conv("underarmCastOn", s.underarmCastOn);
    const shortRowRowsOld = (s.shortRowEnd - s.castOn) / 4;
    const yokeRowsOld = (s.afterYoke - s.shortRowEnd) / 4 * 2;
    const slantRowsOld = (s.afterSlant - s.afterYoke) / 8 * 2;
    const shortRowRowsNew = Math.max(1, rescaleRows(shortRowRowsOld, from, to, false).result);
    const yokeRowsNew = Math.max(2, alignParity(rescaleRows(yokeRowsOld, from, to).result, "even"));
    const slantRowsNew = Math.max(2, alignParity(rescaleRows(slantRowsOld, from, to).result, "even"));
    const next = {
      label: s.label,
      band: newBand,
      front,
      shoulder,
      back,
      shortRowEnd: 0,
      afterYoke: 0,
      afterSlant: 0,
      slantFront,
      slantSleeve,
      slantBack: 0,
      sleeveOnHold,
      underarmCastOn: underarm,
      underarmPickUp: s.underarmPickUp,
      slantSts: s.slantSts,
      // 斜肩针是结构针，不随密度缩放
      castOn: 0,
      bodySts: 0
    };
    next.castOn = castOnSum(next);
    next.shortRowEnd = next.castOn + 4 * shortRowRowsNew;
    next.afterYoke = next.shortRowEnd + 4 * (yokeRowsNew / 2);
    next.afterSlant = next.afterYoke + 8 * (slantRowsNew / 2);
    next.slantBack = next.afterSlant - (next.band * 2 + slantFront * 2 + slantSleeve * 2 + next.slantSts * 4);
    next.bodySts = bodyFromSlant(next);
    return next;
  });
  const newRows = {};
  for (const [label, r] of Object.entries((_a = pattern.rows) != null ? _a : {})) {
    const rows = (v) => Math.max(1, rescaleRows(v, from, to, false).result);
    newRows[label] = {
      bodyEndRow: rows(r.bodyEndRow),
      bottomRibRows: rows(r.bottomRibRows),
      yokeEndRow: rows(r.yokeEndRow),
      firstButtonholeRow: rows(r.firstButtonholeRow),
      buttonholeSpacing: rows(r.buttonholeSpacing),
      buttonholeCount: r.buttonholeCount,
      // 袖口剩多少针是「针数」，不是行数
      cuffSts: rescaleStitches(r.cuffSts, from, to).result
    };
  }
  return {
    pattern: __spreadValues(__spreadProps(__spreadValues({}, pattern), {
      density: to,
      bandRepeats: bandInfo.to,
      sizes
    }), pattern.rows ? { rows: newRows } : {}),
    details
  };
}
function rescaleToMany(pattern, targets) {
  return targets.map((d) => rescaleSaddleCardigan(pattern, d).pattern);
}

// src/core/fit.ts
var BUST_RANGE = { min: 60, max: 160 };
function clamp(n2, lo, hi) {
  return Math.min(hi, Math.max(lo, n2));
}
function alignMod4(n2, target) {
  const r = (n2 % 4 + 4) % 4;
  const up = (target - r + 4) % 4;
  return up <= 2 ? n2 + up : n2 - (4 - up);
}
function bustOf(pattern, size) {
  return (size.bodySts - size.band) / stsPerCm(pattern.density);
}
function bustTable(pattern) {
  const out = {};
  for (const s of pattern.sizes) out[s.label] = Math.round(bustOf(pattern, s));
  return out;
}
function fitByBust(pattern, bustCm) {
  const { min, max } = BUST_RANGE;
  if (!Number.isFinite(bustCm) || bustCm < min || bustCm > max) {
    throw new RangeError(`成衣胸围需在 ${min}~${max}cm 之间，收到「${bustCm}」`);
  }
  const first = pattern.sizes[0];
  if (!first) throw new RangeError("这份图解没有尺码数据，无法按胸围反推");
  const perCm = stsPerCm(pattern.density);
  const band = first.band;
  const castOn = first.castOn;
  const bodyRaw = Math.round(bustCm * perCm) + band;
  const base = pattern.sizes.reduce(
    (best, cur) => Math.abs(cur.bodySts - bodyRaw) < Math.abs(best.bodySts - bodyRaw) ? cur : best
  );
  const k = bodyRaw / base.bodySts;
  const baseBust = (base.bodySts - band) / perCm;
  const sleeveOnHold = Math.max(1, Math.round(base.sleeveOnHold * k));
  const underarmCastOn = clamp(
    Math.round(base.underarmCastOn + (bustCm - baseBust) / 10),
    2,
    8
  );
  const wantMod = ((castOn - 2 * sleeveOnHold + 2 * underarmCastOn) % 4 + 4) % 4;
  const bodySts = alignMod4(bodyRaw, wantMod);
  const afterSlant = bodySts + sleeveOnHold * 2 - underarmCastOn * 2;
  const shortRowRows2 = (base.shortRowEnd - base.castOn) / 4;
  const shortRowEnd = castOn + shortRowRows2 * 4;
  const totalRounds = (afterSlant - shortRowEnd) / 4;
  const baseTotalRounds = (base.afterSlant - base.shortRowEnd) / 4;
  const baseYokeRounds = (base.afterYoke - base.shortRowEnd) / 4;
  let yokeRounds2 = Math.round(baseYokeRounds * totalRounds / baseTotalRounds);
  if ((totalRounds - yokeRounds2) % 2 !== 0) {
    yokeRounds2 -= 1;
  }
  yokeRounds2 = clamp(yokeRounds2, 1, totalRounds - 2);
  const slantRounds2 = (totalRounds - yokeRounds2) / 2;
  const afterYoke = shortRowEnd + 4 * yokeRounds2;
  const slantSts = base.slantSts;
  const slantFront = Math.max(1, Math.round(base.slantFront * k));
  const slantSleeve = sleeveOnHold;
  const slantBack = afterSlant - (band * 2 + slantFront * 2 + slantSleeve * 2 + slantSts * 4);
  if (slantBack <= 0) {
    throw new RangeError(`胸围 ${bustCm}cm 算出来的后背针数不合理（${slantBack}），请检查密度`);
  }
  const size = {
    label: `${Math.round(bustCm)}cm`,
    castOn,
    band,
    front: base.front,
    shoulder: base.shoulder,
    back: base.back,
    shortRowEnd,
    afterYoke,
    afterSlant,
    slantFront,
    slantSleeve,
    slantBack,
    slantSts,
    bodySts,
    sleeveOnHold,
    underarmCastOn
  };
  return {
    size,
    actualBustCm: (bodySts - band) / perCm,
    baseLabel: base.label,
    yokeIncreases: Math.round((afterYoke - base.castOn) / 4),
    slantIncreases: Math.round((afterSlant - afterYoke) / 4)
  };
}

// src/core/construction.ts
var SADDLE_CARDIGAN = {
  direction: "top-down",
  shoulder: "saddle",
  pieces: "one-piece",
  band: "integrated",
  collar: "attached"
};
var RAGLAN_CARDIGAN = {
  direction: "top-down",
  shoulder: "raglan",
  pieces: "one-piece",
  band: "picked-up",
  collar: "picked-up"
};
var SET_IN_FIVE_PIECE_CARDIGAN = {
  direction: "bottom-up",
  shoulder: "set-in",
  pieces: "five-piece",
  band: "decreased",
  collar: "separate"
};
function checkSupport(c) {
  const issues = [];
  if (c.direction === "bottom-up") {
    issues.push({
      code: "DIRECTION_UNSUPPORTED",
      message: "第一版只支持从上往下编织。从下往上需要「分片织 → 缝合 → 挑领」的独立流程，计划在第二版支持。"
    });
  }
  if (c.pieces === "five-piece") {
    issues.push({
      code: "PIECES_UNSUPPORTED",
      message: "第一版只支持整件编织，暂不支持分片后缝合。"
    });
  }
  if (c.collar === "separate") {
    issues.push({
      code: "COLLAR_UNSUPPORTED",
      message: "第一版暂不支持「领子单独织好再缝合」，请改用 attached 或 picked-up。"
    });
  }
  return issues;
}
function isSupported(c) {
  return checkSupport(c).length === 0;
}
var PHASE_LIBRARY = {
  castOn: {
    phase: "castOn",
    title: "起针",
    requires: ["density", "castOn"]
  },
  neckShortRows: {
    phase: "neckShortRows",
    title: "后领短行",
    requires: ["neckDropRows", "shortRowMethod"]
  },
  yokeIncreases: {
    phase: "yokeIncreases",
    title: "育克加针",
    requires: ["yokeRows", "increasePositions", "afterYoke"]
  },
  slantIncreases: {
    phase: "slantIncreases",
    title: "斜肩加针",
    requires: ["slantRows", "slantSts", "afterSlant"]
  },
  separate: {
    phase: "separate",
    title: "分离身体与袖子",
    requires: ["sleeveOnHold", "underarmCastOn"]
  },
  body: {
    phase: "body",
    title: "身体",
    requires: ["bodySts", "bodyRows"]
  },
  bodyRibbing: {
    phase: "bodyRibbing",
    title: "底边罗纹",
    requires: ["ribbingHeightCm", "ribbingPattern"]
  },
  band: {
    phase: "band",
    title: "挑门襟",
    requires: ["bandSts", "pickUpRate", "buttonholeRows"]
  },
  collar: {
    phase: "collar",
    title: "挑领子",
    requires: ["collarSts", "collarHeightCm", "collarShortRows"]
  },
  sleeves: {
    phase: "sleeves",
    title: "袖子",
    requires: ["sleeveSts", "sleeveRows", "decreaseSchedule"]
  },
  finishing: {
    phase: "finishing",
    title: "收尾",
    requires: ["buttons"]
  }
};
function phasesFor(c) {
  const out = [];
  if (c.direction === "bottom-up") {
    out.push(PHASE_LIBRARY.castOn, PHASE_LIBRARY.body, PHASE_LIBRARY.bodyRibbing);
    return out;
  }
  out.push(PHASE_LIBRARY.castOn);
  out.push(PHASE_LIBRARY.neckShortRows);
  out.push(PHASE_LIBRARY.yokeIncreases);
  if (c.shoulder === "saddle") {
    out.push(PHASE_LIBRARY.slantIncreases);
  }
  out.push(PHASE_LIBRARY.separate);
  out.push(PHASE_LIBRARY.body);
  out.push(PHASE_LIBRARY.bodyRibbing);
  if (c.band === "picked-up") {
    out.push(PHASE_LIBRARY.band);
  }
  if (c.collar === "picked-up") {
    out.push(PHASE_LIBRARY.collar);
  }
  out.push(PHASE_LIBRARY.sleeves);
  out.push(PHASE_LIBRARY.finishing);
  return out;
}
function phaseTitles(c) {
  return phasesFor(c).map((p) => p.title);
}

// src/core/tutorial.ts
function describeDensity(d) {
  const rows = d.rowsPer10cm !== void 0 ? ` × ${d.rowsPer10cm} 行` : "";
  return `${d.stsPer10cm} 针${rows} = 10cm`;
}
function describeSize(size) {
  return /cm$/.test(size) ? `胸围 ${size}` : `${size} 码`;
}
function findSize(pattern, label) {
  const s = pattern.sizes.find((x) => x.label === label);
  if (!s) {
    const labels = pattern.sizes.map((x) => x.label).join(", ");
    throw new Error(`找不到尺码「${label}」，可用尺码：${labels}`);
  }
  return s;
}
function buildSaddleTutorial(pattern, sizeLabel, construction = SADDLE_CARDIGAN) {
  const s = findSize(pattern, sizeLabel);
  const phases = phasesFor(construction);
  const sections = phases.map((p) => {
    var _a, _b, _c, _d;
    const section = {
      phase: p.phase,
      title: p.title,
      lines: [],
      missing: []
    };
    switch (p.phase) {
      case "castOn": {
        section.lines.push({
          kind: "instruction",
          text: `起 ${s.castOn} 针，片织不成圈。分解：左门襟 ${s.band}、左前片 ${s.front}、左肩 ${s.shoulder}、后背 ${s.back}、右肩 ${s.shoulder}、右前片 ${s.front}、右门襟 ${s.band}。`,
          stitchCount: s.castOn
        });
        section.lines.push({
          kind: "checkpoint",
          text: `${s.band}×2 + ${s.front}×2 + ${s.shoulder}×2 + ${s.back} = ${s.castOn}`,
          stitchCount: s.castOn
        });
        break;
      }
      case "neckShortRows": {
        section.lines.push({
          kind: "note",
          text: "此处用引返构造后领落差，同时在肩部往返加针。具体引返次数需要后领落差高度。"
        });
        section.missing.push("后领落差 cm", "引返方法（W&T / 德式短行）");
        break;
      }
      case "yokeIncreases": {
        section.lines.push({
          kind: "instruction",
          text: `育克阶段按记号圈位置加针，织至 ${s.afterYoke} 针。`,
          stitchCount: s.afterYoke
        });
        section.missing.push("育克总行数", "加针行与平织行的交替规律");
        break;
      }
      case "slantIncreases": {
        section.lines.push({
          kind: "instruction",
          text: `放入 ${4} 条斜肩记号圈，每条占 ${s.slantSts} 针。每 2 行在 4 处各加 1 针（共加 8 针），织至 ${s.afterSlant} 针。`,
          stitchCount: s.afterSlant
        });
        section.lines.push({
          kind: "checkpoint",
          text: `门襟 ${s.band}×2 + 前片 ${s.slantFront}×2 + 袖 ${s.slantSleeve}×2 + 后背 ${s.slantBack} + 斜肩针 ${s.slantSts}×4 = ${s.afterSlant}`,
          stitchCount: s.afterSlant
        });
        section.missing.push("斜肩加针总次数", "斜肩段总行数");
        break;
      }
      case "separate": {
        const sleeveFinal = s.sleeveOnHold + ((_a = s.underarmPickUp) != null ? _a : s.underarmCastOn);
        section.lines.push({
          kind: "instruction",
          text: `将左右袖各 ${s.sleeveOnHold} 针穿到废线，两处腋下各绕线加 ${s.underarmCastOn} 针，身体连成一片。`,
          stitchCount: s.bodySts
        });
        section.lines.push({
          kind: "checkpoint",
          text: `${s.afterSlant} − ${s.sleeveOnHold}×2 + ${s.underarmCastOn}×2 = ${s.bodySts}（身体）`,
          stitchCount: s.bodySts
        });
        section.lines.push({
          kind: "checkpoint",
          text: `单只袖子 ${s.sleeveOnHold} + 腋下挑 ${(_b = s.underarmPickUp) != null ? _b : s.underarmCastOn} = ${sleeveFinal} 针`,
          stitchCount: sleeveFinal
        });
        break;
      }
      case "body": {
        section.lines.push({
          kind: "instruction",
          text: `身体共 ${s.bodySts} 针，按平针及门襟花纹圈／片织到所需长度。`,
          stitchCount: s.bodySts
        });
        section.missing.push("至腋下身长 cm", "底边罗纹高度 cm");
        break;
      }
      case "bodyRibbing": {
        section.lines.push({
          kind: "note",
          text: "换细一号针，先织一行把针数调整为花样的整数倍，再按罗纹规律织底边。"
        });
        section.missing.push("罗纹高度 cm", "罗纹花样（1x1 / 2x2）");
        break;
      }
      case "sleeves": {
        const sleeveFinal = s.sleeveOnHold + ((_c = s.underarmPickUp) != null ? _c : s.underarmCastOn);
        section.lines.push({
          kind: "instruction",
          text: `挑起废线上的 ${s.sleeveOnHold} 针及腋下 ${(_d = s.underarmPickUp) != null ? _d : s.underarmCastOn} 针，共 ${sleeveFinal} 针圈织。`,
          stitchCount: sleeveFinal
        });
        section.missing.push("袖长 cm", "减针节奏", "袖口罗纹高度 cm");
        break;
      }
      case "finishing": {
        section.lines.push({
          kind: "instruction",
          text: "藏线头，下水定型，按纽洞位置缝上纽扣。"
        });
        break;
      }
      default: {
        section.lines.push({
          kind: "note",
          text: `「${p.title}」阶段暂未实现生成逻辑。`
        });
        section.missing.push(...p.requires);
      }
    }
    return section;
  });
  return {
    title: pattern.name,
    size: sizeLabel,
    density: describeDensity(pattern.density),
    construction,
    sections
  };
}
function renderTutorial(t) {
  const out = [];
  out.push(`${t.title} · ${describeSize(t.size)}`);
  out.push(`密度：${t.density}`);
  out.push("");
  t.sections.forEach((s, i) => {
    out.push(`【${i + 1}. ${s.title}】`);
    for (const line2 of s.lines) {
      const mark = line2.kind === "checkpoint" ? "✓ " : line2.kind === "note" ? "※ " : "";
      out.push(`  ${mark}${line2.text}`);
    }
    if (s.missing.length > 0) {
      out.push(`  （待补充：${s.missing.join("、")}）`);
    }
    out.push("");
  });
  return out.join("\n");
}

// src/core/symbols.ts
var line = (x1, y1, x2, y2) => ({
  t: "line",
  x1,
  y1,
  x2,
  y2
});
var chevron = (up) => {
  const top = up ? 0.22 : 0.78;
  const bottom = up ? 0.78 : 0.22;
  return [
    { t: "poly", pts: [[0.18, bottom], [0.5, top], [0.82, bottom]] }
  ];
};
var textOp = (text, size = 0.42, y = 0.62) => ({
  t: "text",
  x: 0.5,
  y,
  text,
  size
});
var KNIT_SYMBOLS = {
  knit: {
    id: "knit",
    name: "下针",
    abbr: "k",
    desc: "正面上针目呈 V 形",
    group: "基础",
    // 一个 V：两笔斜线交于底部
    ops: [{ t: "poly", pts: [[0.28, 0.28], [0.5, 0.72], [0.72, 0.28]] }]
  },
  purl: {
    id: "purl",
    name: "上针",
    abbr: "p",
    desc: "正面呈横向凸起",
    group: "基础",
    ops: [line(0.2, 0.5, 0.8, 0.5)]
  },
  knitTbl: {
    id: "knitTbl",
    name: "扭下针",
    abbr: "ktbl",
    desc: "下针织后侧线圈，针目扭转",
    group: "基础",
    ops: [
      { t: "poly", pts: [[0.28, 0.28], [0.5, 0.72], [0.72, 0.28]] },
      line(0.5, 0.28, 0.5, 0.72)
    ]
  },
  purlTbl: {
    id: "purlTbl",
    name: "扭上针",
    abbr: "ptbl",
    desc: "上针织后侧线圈",
    group: "基础",
    ops: [line(0.2, 0.5, 0.8, 0.5), line(0.5, 0.3, 0.5, 0.7)]
  },
  yo: {
    id: "yo",
    name: "空加针",
    abbr: "yo",
    desc: "持线绕右棒针一圈，形成镂空孔",
    group: "加针",
    ops: [{ t: "circle", cx: 0.5, cy: 0.5, r: 0.2 }]
  },
  m1l: {
    id: "m1l",
    name: "左加针",
    abbr: "M1L",
    desc: "挑起横线，织扭下针（向左倾）",
    group: "加针",
    ops: [line(0.5, 0.22, 0.34, 0.78), textOp("+", 0.2, 0.3)]
  },
  m1r: {
    id: "m1r",
    name: "右加针",
    abbr: "M1R",
    desc: "挑起横线，织下针（向右倾）",
    group: "加针",
    ops: [line(0.5, 0.22, 0.66, 0.78), textOp("+", 0.2, 0.3)]
  },
  m1p: {
    id: "m1p",
    name: "上针加针",
    abbr: "M1L-p",
    desc: "反面上挑起横线加针",
    group: "加针",
    ops: [line(0.34, 0.3, 0.66, 0.7), line(0.66, 0.3, 0.34, 0.7)]
  },
  k2tog: {
    id: "k2tog",
    name: "左上二并一",
    abbr: "k2tog",
    desc: "下针同时并掉 2 针，右针在上",
    group: "减针",
    ops: [line(0.7, 0.24, 0.3, 0.76)]
  },
  ssk: {
    id: "ssk",
    name: "右上二并一",
    abbr: "ssk",
    desc: "滑针后拨收，左针在上",
    group: "减针",
    ops: [line(0.3, 0.24, 0.7, 0.76)]
  },
  skpo: {
    id: "skpo",
    name: "右上二并一（滑拨）",
    abbr: "skpo",
    desc: "滑 1 针、织 1 针、拨收",
    group: "减针",
    ops: [line(0.3, 0.24, 0.7, 0.76), line(0.62, 0.62, 0.78, 0.78)]
  },
  k3tog: {
    id: "k3tog",
    name: "中上三并一",
    abbr: "k3tog",
    desc: "三针并一针，中间针在上",
    group: "减针",
    ops: [...chevron(true), line(0.5, 0.22, 0.5, 0.8)]
  },
  ssp: {
    id: "ssp",
    name: "上针右上二并一",
    abbr: "Ssp",
    desc: "反面上的右上二并一",
    group: "减针",
    ops: [{ t: "poly", pts: [[0.3, 0.24], [0.7, 0.76]] }, line(0.3, 0.76, 0.7, 0.24)]
  },
  cdd: {
    id: "cdd",
    name: "中上三并一（下针）",
    abbr: "cdd",
    desc: "滑两针、织一针、两针套过",
    group: "减针",
    ops: [textOp("∧", 0.5, 0.68)]
  },
  sl1wyif: {
    id: "sl1wyif",
    name: "滑针（线在前）",
    abbr: "sl1 wyif",
    desc: "持线在织物前面，上针方向滑一针",
    group: "滑针",
    ops: [line(0.3, 0.5, 0.7, 0.5), { t: "circle", cx: 0.3, cy: 0.28, r: 0.09, fill: true }]
  },
  sl1wyib: {
    id: "sl1wyib",
    name: "滑针（线在后）",
    abbr: "sl1 wyib",
    desc: "持线在织物后面，上针方向滑一针",
    group: "滑针",
    ops: [line(0.3, 0.5, 0.7, 0.5), { t: "circle", cx: 0.7, cy: 0.72, r: 0.09, fill: true }]
  },
  noStitch: {
    id: "noStitch",
    name: "无针",
    abbr: "—",
    desc: "此处没有针目，仅用于排版对齐",
    group: "滑针",
    empty: true,
    ops: []
  },
  cable2l: {
    id: "cable2l",
    name: "2/2 左绞花",
    abbr: "C4L",
    desc: "2 针在前交叉到左侧",
    group: "绞花",
    ops: [
      { t: "poly", pts: [[0.35, 0.85], [0.35, 0.15], [0.68, 0.38]] },
      { t: "poly", pts: [[0.65, 0.85], [0.65, 0.15], [0.32, 0.38]] }
    ]
  },
  cable2r: {
    id: "cable2r",
    name: "2/2 右绞花",
    abbr: "C4R",
    desc: "2 针在后交叉到右侧",
    group: "绞花",
    ops: [
      { t: "poly", pts: [[0.35, 0.15], [0.35, 0.85], [0.68, 0.62]] },
      { t: "poly", pts: [[0.65, 0.15], [0.65, 0.85], [0.32, 0.62]] }
    ]
  },
  cable4l: {
    id: "cable4l",
    name: "小绞花左",
    abbr: "C2L",
    desc: "1/1 左绞",
    group: "绞花",
    ops: [
      { t: "poly", pts: [[0.4, 0.8], [0.4, 0.2], [0.62, 0.42]] },
      { t: "poly", pts: [[0.6, 0.8], [0.6, 0.2], [0.38, 0.42]] }
    ]
  },
  cable4r: {
    id: "cable4r",
    name: "小绞花右",
    abbr: "C2R",
    desc: "1/1 右绞",
    group: "绞花",
    ops: [
      { t: "poly", pts: [[0.4, 0.2], [0.4, 0.8], [0.62, 0.58]] },
      { t: "poly", pts: [[0.6, 0.2], [0.6, 0.8], [0.38, 0.58]] }
    ]
  },
  colorA: {
    id: "colorA",
    name: "配色 A",
    abbr: "A",
    desc: "提花主色",
    group: "配色",
    ops: [{ t: "poly", pts: [[0.15, 0.15], [0.85, 0.15], [0.85, 0.85], [0.15, 0.85]], closed: true, fill: true }]
  },
  colorB: {
    id: "colorB",
    name: "配色 B",
    abbr: "B",
    desc: "提花配色",
    group: "配色",
    ops: [{ t: "circle", cx: 0.5, cy: 0.5, r: 0.28, fill: true }]
  }
};
function symbolGroups() {
  const order = ["基础", "加针", "减针", "滑针", "绞花", "配色"];
  return order.map((group) => ({
    group,
    items: Object.values(KNIT_SYMBOLS).filter((s) => s.group === group)
  }));
}
function getSymbol(id) {
  const s = KNIT_SYMBOLS[id];
  if (!s) throw new Error(`未知符号：${id}`);
  return s;
}

// src/core/chart.ts
var DEFAULTS = {
  cellSize: 28,
  gutter: 26,
  showGrid: true,
  showRowNumbers: true,
  showColNumbers: true,
  showRepeat: true
};
var PALETTE = {
  grid: "#D9D0C4",
  boldGrid: "#A8998A",
  symbol: "#3D352C",
  label: "#8C8378",
  repeat: "#C4756B",
  paper: "#FFFFFF"
};
function createChart(width, height, fill = "knit", name = "未命名花样") {
  if (width < 1 || height < 1) throw new RangeError("图解至少要有 1 列 1 行");
  return {
    name,
    width,
    height,
    cells: Array.from({ length: height }, () => Array.from({ length: width }, () => fill))
  };
}
function inBounds(chart, row, col) {
  return row >= 0 && row < chart.height && col >= 0 && col < chart.width;
}
function getCell(chart, row, col) {
  if (!inBounds(chart, row, col)) throw new RangeError(`格子 (${row}, ${col}) 超出图解范围`);
  return chart.cells[row][col];
}
function setCell(chart, row, col, symbol) {
  if (!inBounds(chart, row, col)) throw new RangeError(`格子 (${row}, ${col}) 超出图解范围`);
  if (!KNIT_SYMBOLS[symbol]) throw new Error(`未知符号：${symbol}`);
  const cells = chart.cells.map((r) => r.slice());
  cells[row][col] = symbol;
  return __spreadProps(__spreadValues({}, chart), { cells });
}
function setCells(chart, edits) {
  const cells = chart.cells.map((r) => r.slice());
  for (const [row, col, symbol] of edits) {
    if (!inBounds(chart, row, col)) throw new RangeError(`格子 (${row}, ${col}) 超出图解范围`);
    cells[row][col] = symbol;
  }
  return __spreadProps(__spreadValues({}, chart), { cells });
}
function fillRow(chart, row, pattern) {
  if (pattern.length === 0) throw new Error("花样序列不能为空");
  const cells = chart.cells.map((r) => r.slice());
  for (let c = 0; c < chart.width; c++) {
    cells[row][c] = pattern[c % pattern.length];
  }
  return __spreadProps(__spreadValues({}, chart), { cells });
}
function chartFromRows(rows, name = "未命名花样") {
  const height = rows.length;
  const width = Math.max(...rows.map((r) => r.length));
  if (height === 0 || width === 0) throw new Error("至少需要 1 行 1 列");
  const cells = rows.map((r) => {
    const line2 = r.slice();
    while (line2.length < width) line2.push("noStitch");
    return line2;
  });
  return { name, width, height, cells };
}
function describeRow(chart, row) {
  const cells = chart.cells[row];
  if (!cells) throw new RangeError(`第 ${row + 1} 行不存在`);
  const parts = [];
  const push = (count2, id) => {
    parts.push(count2 === 1 ? shortName(id) : `${count2}${shortName(id)}`);
  };
  let current = cells[0];
  let count = 0;
  for (const c of cells) {
    if (c === current) {
      count += 1;
    } else {
      push(count, current);
      current = c;
      count = 1;
    }
  }
  push(count, current);
  return parts.join(", ");
}
function shortName(id) {
  const s = KNIT_SYMBOLS[id];
  return s ? s.name.replace(/（.*?）/g, "") : id;
}
function renderChart(chart, opts = {}) {
  var _a, _b, _c, _d, _e, _f, _g;
  const cell = (_a = opts.cellSize) != null ? _a : DEFAULTS.cellSize;
  const gutter = (_b = opts.gutter) != null ? _b : DEFAULTS.gutter;
  const showGrid = (_c = opts.showGrid) != null ? _c : DEFAULTS.showGrid;
  const showRowNumbers = (_d = opts.showRowNumbers) != null ? _d : DEFAULTS.showRowNumbers;
  const showColNumbers = (_e = opts.showColNumbers) != null ? _e : DEFAULTS.showColNumbers;
  const showRepeat = (_f = opts.showRepeat) != null ? _f : DEFAULTS.showRepeat;
  const colors = __spreadValues(__spreadValues({}, PALETTE), (_g = opts.colors) != null ? _g : {});
  const gridW = chart.width * cell;
  const gridH = chart.height * cell;
  const leftPad = showRowNumbers ? gutter : 0;
  const topPad = showColNumbers ? gutter : 0;
  const width = leftPad + gridW + 4;
  const height = topPad + gridH + 4;
  const ops = [];
  const cellX = (col) => leftPad + col * cell;
  const cellY = (row) => topPad + (chart.height - 1 - row) * cell;
  if (showGrid) {
    for (let r = 0; r <= chart.height; r++) {
      const y = topPad + r * cell;
      const bold = (chart.height - r) % 5 === 0;
      ops.push({
        t: "line",
        x1: leftPad,
        y1: y,
        x2: leftPad + gridW,
        y2: y,
        width: bold ? 1.4 : 0.7,
        color: bold ? colors.boldGrid : colors.grid
      });
    }
    for (let c = 0; c <= chart.width; c++) {
      const x = leftPad + c * cell;
      const bold = c % 5 === 0;
      ops.push({
        t: "line",
        x1: x,
        y1: topPad,
        x2: x,
        y2: topPad + gridH,
        width: bold ? 1.4 : 0.7,
        color: bold ? colors.boldGrid : colors.grid
      });
    }
  }
  for (let row = 0; row < chart.height; row++) {
    for (let col = 0; col < chart.width; col++) {
      const id = chart.cells[row][col];
      const symbol = getSymbol(id);
      if (symbol.empty) continue;
      const gx = cellX(col);
      const gy = cellY(row);
      for (const op of symbol.ops) {
        ops.push(scaleOp(op, gx, gy, cell, colors.symbol));
      }
    }
  }
  if (showRowNumbers) {
    for (let row = 0; row < chart.height; row++) {
      const y = cellY(row) + cell / 2;
      ops.push({
        t: "text",
        x: leftPad - 6,
        y,
        text: String(row + 1),
        size: Math.min(11, cell * 0.42),
        color: colors.label,
        align: "right"
      });
    }
  }
  if (showColNumbers) {
    for (let col = 0; col < chart.width; col++) {
      ops.push({
        t: "text",
        x: cellX(col) + cell / 2,
        y: topPad - cell * 0.28,
        text: String(col + 1),
        size: Math.min(11, cell * 0.42),
        color: colors.label,
        align: "center"
      });
    }
  }
  if (showRepeat && chart.repeat) {
    const { startCol, cols } = chart.repeat;
    ops.push({
      t: "rect",
      x: cellX(startCol),
      y: topPad,
      w: cols * cell,
      h: gridH,
      fill: false,
      color: colors.repeat,
      width: 1.6
    });
  }
  return { width, height, ops };
}
function scaleOp(op, gx, gy, cell, color) {
  return scaleOpInner(op, gx, gy, cell, color);
}
function scaleOpInner(op, gx, gy, cell, color) {
  var _a, _b, _c;
  switch (op.t) {
    case "line":
      return {
        t: "line",
        x1: gx + op.x1 * cell,
        y1: gy + op.y1 * cell,
        x2: gx + op.x2 * cell,
        y2: gy + op.y2 * cell,
        width: 1.6,
        color
      };
    case "poly":
      return {
        t: "poly",
        pts: op.pts.map(([x, y]) => [gx + x * cell, gy + y * cell]),
        closed: (_a = op.closed) != null ? _a : false,
        fill: (_b = op.fill) != null ? _b : false,
        color
      };
    case "circle":
      return {
        t: "circle",
        cx: gx + op.cx * cell,
        cy: gy + op.cy * cell,
        r: op.r * cell,
        fill: (_c = op.fill) != null ? _c : false,
        color
      };
    case "text":
      return {
        t: "text",
        x: gx + op.x * cell,
        y: gy + op.y * cell,
        text: op.text,
        size: op.size * cell,
        color,
        align: "center"
      };
  }
}
function chartToSvg(chart, opts = {}) {
  const r = renderChart(chart, opts);
  const body = r.ops.map((op) => {
    switch (op.t) {
      case "line":
        return `<line x1="${f(op.x1)}" y1="${f(op.y1)}" x2="${f(op.x2)}" y2="${f(op.y2)}" stroke="${op.color}" stroke-width="${op.width}"/>`;
      case "poly": {
        const pts = op.pts.map(([x, y]) => `${f(x)},${f(y)}`).join(" ");
        return op.closed ? `<polygon points="${pts}" fill="${op.fill ? op.color : "none"}" stroke="${op.color}" stroke-width="1.6"/>` : `<polyline points="${pts}" fill="none" stroke="${op.color}" stroke-width="1.6"/>`;
      }
      case "circle":
        return `<circle cx="${f(op.cx)}" cy="${f(op.cy)}" r="${f(op.r)}" fill="${op.fill ? op.color : "none"}" stroke="${op.color}" stroke-width="1.6"/>`;
      case "text": {
        const anchor = op.align === "center" ? "middle" : op.align === "right" ? "end" : "start";
        return `<text x="${f(op.x)}" y="${f(op.y)}" font-size="${f(op.size)}" fill="${op.color}" text-anchor="${anchor}" dominant-baseline="middle" font-family="sans-serif">${escapeXml(op.text)}</text>`;
      }
      case "rect":
        return `<rect x="${f(op.x)}" y="${f(op.y)}" width="${f(op.w)}" height="${f(op.h)}" fill="${op.fill ? op.color : "none"}" stroke="${op.color}" stroke-width="${op.width}"/>`;
    }
  }).join("\n  ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${r.width}" height="${r.height}" viewBox="0 0 ${r.width} ${r.height}">
  ${body}
</svg>`;
}
var f = (n2) => Math.round(n2 * 100) / 100;
var escapeXml = (s) => s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]);

// src/core/rows.ts
var SLEEVE_PLAIN_BEFORE = 9;
var SLEEVE_DECREASE_EVERY = 10;
var SLEEVE_PLAIN_AFTER = 9;
var CUFF_RIB_ROWS = 8;
function pickBaseline(pattern, size) {
  const table = pattern.rows;
  if (!table) {
    throw new Error("这份图解没有行数基准数据，无法推算行数节奏");
  }
  const candidates = pattern.sizes.filter((s) => table[s.label]);
  if (candidates.length === 0) {
    throw new Error("行数基准表里没有任何可用尺码");
  }
  const base = candidates.reduce(
    (best, cur) => Math.abs(cur.bodySts - size.bodySts) < Math.abs(best.bodySts - size.bodySts) ? cur : best
  );
  return { base, rows: table[base.label] };
}
function planRows(pattern, size) {
  var _a, _b;
  const { base, rows } = pickBaseline(pattern, size);
  const shortRowRows2 = (size.shortRowEnd - size.castOn) / 4;
  const yokeRows = (size.afterYoke - size.shortRowEnd) / 4 * 2;
  const yokeRounds2 = yokeRows / 2;
  const slantRows = (size.afterSlant - size.afterYoke) / 8 * 2;
  const slantRounds2 = slantRows / 2;
  const baseShortRows = (base.shortRowEnd - base.castOn) / 4;
  const totalToHem = baseShortRows + rows.bodyEndRow;
  const bodyRows = Math.max(2, totalToHem - shortRowRows2 - yokeRows - slantRows);
  const slantEndRow = yokeRows + slantRows;
  const bodyEndRow = slantEndRow + bodyRows;
  const totalRows = bodyEndRow + rows.bottomRibRows;
  const buttonholeRows2 = [];
  const firstHandle = Math.max(2, rows.firstButtonholeRow + (yokeRows - rows.yokeEndRow));
  for (let i = 0; i < rows.buttonholeCount; i++) {
    const row = firstHandle + i * rows.buttonholeSpacing;
    if (row >= totalRows) break;
    buttonholeRows2.push(row);
  }
  const sleevePickUp = size.slantSleeve + ((_a = size.underarmPickUp) != null ? _a : size.underarmCastOn);
  const k = sleevePickUp / (base.slantSleeve + ((_b = base.underarmPickUp) != null ? _b : base.underarmCastOn));
  let cuffSts = Math.max(2, Math.round(rows.cuffSts * k));
  if ((sleevePickUp - cuffSts) % 2 !== 0) cuffSts -= 1;
  const sleeveDecreaseTimes = (sleevePickUp - cuffSts) / 2;
  return {
    shortRowRows: shortRowRows2,
    yokeRows,
    yokeRounds: yokeRounds2,
    slantRows,
    slantRounds: slantRounds2,
    slantEndRow,
    bodyRows,
    bodyEndRow,
    bottomRibRows: rows.bottomRibRows,
    totalRows,
    garmentRows: shortRowRows2 + totalRows,
    buttonholeRows: buttonholeRows2,
    sleevePickUp,
    sleevePlainBefore: SLEEVE_PLAIN_BEFORE,
    sleeveDecreaseEvery: SLEEVE_DECREASE_EVERY,
    sleeveDecreaseTimes: Math.max(0, sleeveDecreaseTimes),
    sleeveCuffSts: cuffSts,
    sleevePlainAfter: SLEEVE_PLAIN_AFTER,
    cuffRibRows: CUFF_RIB_ROWS
  };
}
function planCm(pattern, rows) {
  return rows / rowsPerCm(pattern.density);
}

// src/core/blueprint.ts
var PALETTE2 = {
  outline: "#5A5148",
  divider: "#B9AFA2",
  dim: "#8C8378",
  label: "#3D352C",
  rib: "#F1EAE0"
};
function cm(n2) {
  const v = n2.toFixed(1);
  return `${v.endsWith(".0") ? v.slice(0, -2) : v}cm`;
}
function stsText(sts, d) {
  return `${cm(sts / stsPerCm(d))}（${sts}针）`;
}
function rowsText(rows, d) {
  return `${cm(rows / rowsPerCm(d))}（${rows}行）`;
}
function garmentBlueprint(size, plan, density) {
  const steps = [
    {
      label: "后领短行",
      rows: plan.shortRowRows,
      topSts: size.castOn,
      bottomSts: size.shortRowEnd,
      rule: `每 1 行 +4 针 × ${plan.shortRowRows} 次`
    },
    {
      label: "育克",
      rows: plan.yokeRows,
      topSts: size.shortRowEnd,
      bottomSts: size.afterYoke,
      rule: `每 2 行 +4 针 × ${plan.yokeRounds} 次`
    },
    {
      label: "斜肩",
      rows: plan.slantRows,
      topSts: size.afterYoke,
      bottomSts: size.afterSlant,
      rule: `每 2 行 +8 针 × ${plan.slantRounds} 次`
    },
    {
      label: "身体",
      rows: plan.bodyRows,
      topSts: size.bodySts,
      bottomSts: size.bodySts,
      disconnect: true
    },
    {
      label: "底边罗纹",
      rows: plan.bottomRibRows,
      topSts: size.bodySts,
      bottomSts: size.bodySts,
      rib: true
    }
  ];
  const totalRows = plan.garmentRows;
  return {
    title: "整件结构图",
    subtitle: `领口 ${size.castOn} 针 → 下摆 ${size.bodySts} 针 · 共 ${totalRows} 行`,
    steps,
    topLabel: `领口 ${stsText(size.castOn, density)}`,
    bottomLabel: `下摆 ${stsText(size.bodySts, density)}`,
    heightLabel: [`${totalRows} 行`, cm(totalRows / rowsPerCm(density))],
    sleeve: {
      sts: size.sleeveOnHold,
      // 袖子示意块高度：身体段的 55%，够看出「挂在这儿」，又不至于挤到罗纹
      rows: Math.max(4, Math.round(plan.bodyRows * 0.7)),
      label: "袖"
    },
    notes: [
      `分离时取下两袖各 ${size.sleeveOnHold} 针，腋下各绕加 ${size.underarmCastOn} 针，身体剩 ${size.bodySts} 针`,
      `身体平织 ${plan.bodyRows} 行后换细针织底边罗纹 ${plan.bottomRibRows} 行`,
      `纽洞在第 ${plan.buttonholeRows.join("、")} 行（门襟花样网格里标出）`
    ]
  };
}
function sleeveBlueprint(size, plan, density) {
  const decRows = plan.sleeveDecreaseTimes * plan.sleeveDecreaseEvery;
  const totalRound = plan.sleevePlainBefore + decRows + plan.sleevePlainAfter + plan.cuffRibRows;
  const steps = [
    {
      label: "袖山平织",
      rows: plan.sleevePlainBefore,
      topSts: plan.sleevePickUp,
      bottomSts: plan.sleevePickUp,
      unit: "圈"
    },
    {
      label: "袖下减针",
      rows: decRows,
      topSts: plan.sleevePickUp,
      bottomSts: plan.sleeveCuffSts,
      unit: "圈",
      rule: `每 ${plan.sleeveDecreaseEvery} 圈 −2 针 × ${plan.sleeveDecreaseTimes} 次`
    },
    {
      label: "袖口平织",
      rows: plan.sleevePlainAfter,
      topSts: plan.sleeveCuffSts,
      bottomSts: plan.sleeveCuffSts,
      unit: "圈"
    },
    {
      label: "袖口罗纹",
      rows: plan.cuffRibRows,
      topSts: plan.sleeveCuffSts,
      bottomSts: plan.sleeveCuffSts,
      rib: true,
      unit: "圈"
    }
  ];
  return {
    title: "袖子结构图",
    subtitle: `腋下挑 ${plan.sleevePickUp} 针 → 袖口 ${plan.sleeveCuffSts} 针 · 共 ${totalRound} 圈`,
    steps,
    topLabel: `挑针 ${stsText(plan.sleevePickUp, density)}`,
    bottomLabel: `袖口 ${stsText(plan.sleeveCuffSts, density)}`,
    heightLabel: [`${totalRound} 圈`, cm(totalRound / rowsPerCm(density))],
    notes: [
      `先平织 ${plan.sleevePlainBefore} 圈，之后每 ${plan.sleeveDecreaseEvery} 圈减 2 针 × ${plan.sleeveDecreaseTimes} 次`,
      `再平织 ${plan.sleevePlainAfter} 圈，换细针织袖口罗纹 ${plan.cuffRibRows} 圈收针`,
      `袖身 ${plan.sleevePickUp} 针来自斜肩段的袖子 ${size.slantSleeve} 针 + 腋下挑 ${plan.sleevePickUp - size.slantSleeve} 针`
    ]
  };
}
function renderBlueprint(bp, opts = {}) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k;
  const width = (_a = opts.width) != null ? _a : 320;
  const height = (_b = opts.height) != null ? _b : 220;
  const colors = __spreadValues(__spreadValues({}, PALETTE2), (_c = opts.colors) != null ? _c : {});
  const padTop = 46;
  const padBottom = 40;
  const padLeft = 14;
  const padRight = 84;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const totalRows = bp.steps.reduce((sum, s) => sum + s.rows, 0);
  const maxSts = bp.steps.reduce((m, s) => Math.max(m, s.topSts, s.bottomSts), 1);
  const MIN_STEP_H = 42;
  const kyRaw = totalRows > 0 ? plotH / totalRows : 0;
  const shownRows = bp.steps.map((s) => Math.max(s.rows, kyRaw > 0 ? MIN_STEP_H / kyRaw : s.rows));
  const totalShown = shownRows.reduce((a, b) => a + b, 0);
  const kx = plotW / maxSts;
  const ky = totalShown > 0 ? plotH / totalShown : 0;
  const cx = padLeft + plotW / 2;
  const xAt = (sts, side) => cx + side * sts * kx / 2;
  const yAt = (row) => padTop + row * ky;
  const startAt = (i) => shownRows.slice(0, i).reduce((a, b) => a + b, 0);
  const ops = [];
  const splitIndex = bp.steps.findIndex((s) => s.disconnect);
  if (bp.sleeve && splitIndex > 0) {
    const prev = bp.steps[splitIndex - 1];
    const cur = bp.steps[splitIndex];
    const splitY = startAt(splitIndex);
    const bodyShown = shownRows[splitIndex];
    const pxPerRow = cur.rows > 0 ? bodyShown * ky / cur.rows : 0;
    const slotH = Math.min(plotH - splitY * ky, bp.sleeve.rows * pxPerRow);
    const slotW = (prev.bottomSts - cur.topSts) / 2 * kx;
    for (const side of [-1, 1]) {
      const x = side === -1 ? xAt(cur.topSts, -1) - slotW : xAt(cur.topSts, 1);
      ops.push({
        t: "rect",
        x,
        y: yAt(splitY),
        w: slotW,
        h: slotH,
        fill: true,
        color: "#F6F1E9",
        width: 0
      });
      ops.push({
        t: "rect",
        x,
        y: yAt(splitY),
        w: slotW,
        h: slotH,
        fill: false,
        color: "#C9BDAD",
        width: 0.9
      });
      if (slotW >= 22 && slotH >= 26) {
        const midX = x + slotW / 2;
        const midY2 = yAt(splitY) + slotH / 2;
        ops.push({
          t: "text",
          x: midX,
          y: slotH >= 46 ? midY2 - 7 : midY2,
          text: bp.sleeve.label,
          size: 12,
          color: colors.label,
          align: "center"
        });
        if (slotH >= 46) {
          ops.push({
            t: "text",
            x: midX,
            y: midY2 + 8,
            text: `${bp.sleeve.sts} 针`,
            size: 11,
            color: colors.dim,
            align: "center"
          });
        }
      }
    }
  }
  bp.steps.forEach((step, i) => {
    if (step.rib && step.rows > 0) {
      ops.push({
        t: "rect",
        x: xAt(step.topSts, -1),
        y: yAt(startAt(i)),
        w: step.topSts * kx,
        h: shownRows[i] * ky,
        fill: true,
        color: colors.rib,
        width: 0
      });
    }
  });
  const leftPts = [];
  const rightPts = [];
  bp.steps.forEach((step, i) => {
    const top = startAt(i);
    leftPts.push([xAt(step.topSts, -1), yAt(top)]);
    rightPts.push([xAt(step.topSts, 1), yAt(top)]);
    leftPts.push([xAt(step.bottomSts, -1), yAt(top + shownRows[i])]);
    rightPts.push([xAt(step.bottomSts, 1), yAt(top + shownRows[i])]);
  });
  ops.push({
    t: "poly",
    pts: [...leftPts, ...rightPts.slice().reverse()],
    closed: true,
    fill: false,
    color: colors.outline
  });
  const first = bp.steps[0];
  const last = bp.steps[bp.steps.length - 1];
  if (first) {
    ops.push({
      t: "line",
      x1: xAt(first.topSts, -1),
      y1: yAt(0),
      x2: xAt(first.topSts, 1),
      y2: yAt(0),
      width: 1.8,
      color: colors.outline
    });
  }
  if (last) {
    ops.push({
      t: "line",
      x1: xAt(last.bottomSts, -1),
      y1: yAt(totalShown),
      x2: xAt(last.bottomSts, 1),
      y2: yAt(totalShown),
      width: 1.8,
      color: colors.outline
    });
  }
  bp.steps.forEach((step, i) => {
    var _a2;
    const top = startAt(i);
    if (i > 0) {
      const isSplit = !!step.disconnect;
      ops.push({
        t: "line",
        x1: isSplit ? xAt(bp.steps[i - 1].bottomSts, -1) : xAt(step.topSts, -1),
        y1: yAt(top),
        x2: isSplit ? xAt(bp.steps[i - 1].bottomSts, 1) : xAt(step.topSts, 1),
        y2: yAt(top),
        width: isSplit ? 1.8 : 0.9,
        color: isSplit ? colors.outline : colors.divider
      });
    }
    const h = shownRows[i] * ky;
    const maxTextW = Math.min(step.topSts, step.bottomSts) * kx - 8;
    const nameFits = step.label.length * 13 <= maxTextW;
    if (h >= 18 && nameFits) {
      const mid = yAt(top + shownRows[i] / 2);
      ops.push({
        t: "text",
        x: cx,
        y: h >= 30 ? mid - 6 : mid,
        text: step.label,
        size: 13,
        color: colors.label,
        align: "center"
      });
      if (h >= 30) {
        ops.push({
          t: "text",
          x: cx,
          y: mid + 11,
          text: `${step.rows} ${(_a2 = step.unit) != null ? _a2 : "行"}`,
          size: 12,
          color: colors.dim,
          align: "center"
        });
      }
    }
  });
  ops.push({
    t: "line",
    x1: xAt((_d = first == null ? void 0 : first.topSts) != null ? _d : 0, -1),
    y1: padTop - 22,
    x2: xAt((_e = first == null ? void 0 : first.topSts) != null ? _e : 0, 1),
    y2: padTop - 22,
    width: 0.9,
    color: colors.dim
  });
  dimTicks(ops, xAt((_f = first == null ? void 0 : first.topSts) != null ? _f : 0, -1), padTop - 22, colors.dim);
  dimTicks(ops, xAt((_g = first == null ? void 0 : first.topSts) != null ? _g : 0, 1), padTop - 22, colors.dim);
  ops.push({
    t: "text",
    x: cx,
    y: padTop - 32,
    text: bp.topLabel,
    size: 12,
    color: colors.label,
    align: "center"
  });
  const bottomY = padTop + plotH + 16;
  ops.push({
    t: "line",
    x1: xAt((_h = last == null ? void 0 : last.bottomSts) != null ? _h : 0, -1),
    y1: bottomY,
    x2: xAt((_i = last == null ? void 0 : last.bottomSts) != null ? _i : 0, 1),
    y2: bottomY,
    width: 0.9,
    color: colors.dim
  });
  dimTicks(ops, xAt((_j = last == null ? void 0 : last.bottomSts) != null ? _j : 0, -1), bottomY, colors.dim);
  dimTicks(ops, xAt((_k = last == null ? void 0 : last.bottomSts) != null ? _k : 0, 1), bottomY, colors.dim);
  ops.push({
    t: "text",
    x: cx,
    y: bottomY + 12,
    text: bp.bottomLabel,
    size: 12,
    color: colors.label,
    align: "center"
  });
  const dimX = padLeft + plotW + 20;
  ops.push({
    t: "line",
    x1: dimX,
    y1: padTop,
    x2: dimX,
    y2: padTop + plotH,
    width: 0.9,
    color: colors.dim
  });
  for (const yy of [padTop, padTop + plotH]) {
    ops.push({ t: "line", x1: dimX - 4, y1: yy, x2: dimX + 4, y2: yy, width: 0.9, color: colors.dim });
  }
  const midY = padTop + plotH / 2;
  bp.heightLabel.forEach((line2, i) => {
    ops.push({
      t: "text",
      x: dimX + 8,
      y: midY + (i - (bp.heightLabel.length - 1) / 2) * 15,
      text: line2,
      size: 12,
      color: colors.label,
      align: "left"
    });
  });
  return { width, height, ops };
}
function dimTicks(ops, x, y, color) {
  ops.push({ t: "line", x1: x, y1: y - 4, x2: x, y2: y + 4, width: 0.9, color });
}
function blueprintToSvg(bp, opts = {}) {
  const r = renderBlueprint(bp, opts);
  const body = r.ops.map((op) => {
    switch (op.t) {
      case "line":
        return `<line x1="${n(op.x1)}" y1="${n(op.y1)}" x2="${n(op.x2)}" y2="${n(op.y2)}" stroke="${op.color}" stroke-width="${op.width}"/>`;
      case "poly": {
        const pts = op.pts.map(([x, y]) => `${n(x)},${n(y)}`).join(" ");
        return op.closed ? `<polygon points="${pts}" fill="${op.fill ? op.color : "none"}" stroke="${op.color}" stroke-width="1.6"/>` : `<polyline points="${pts}" fill="none" stroke="${op.color}" stroke-width="1.6"/>`;
      }
      case "circle":
        return `<circle cx="${n(op.cx)}" cy="${n(op.cy)}" r="${n(op.r)}" fill="${op.fill ? op.color : "none"}" stroke="${op.color}"/>`;
      case "rect":
        return `<rect x="${n(op.x)}" y="${n(op.y)}" width="${n(op.w)}" height="${n(op.h)}" fill="${op.fill ? op.color : "none"}" stroke="${op.fill ? "none" : op.color}" stroke-width="${op.width}"/>`;
      case "text": {
        const anchor = op.align === "center" ? "middle" : op.align === "right" ? "end" : "start";
        return `<text x="${n(op.x)}" y="${n(op.y)}" font-size="${op.size}" fill="${op.color}" text-anchor="${anchor}" dominant-baseline="middle" font-family="-apple-system, sans-serif">${op.text}</text>`;
      }
    }
  }).join("\n  ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${r.width}" height="${r.height}" viewBox="0 0 ${r.width} ${r.height}">
  <rect width="100%" height="100%" fill="#fff"/>
  ${body}
</svg>`;
}
var n = (v) => Math.round(v * 100) / 100;
