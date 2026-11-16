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
  backNeckWidth: () => backNeckWidth,
  bodyFromSlant: () => bodyFromSlant,
  buildSaddleTutorial: () => buildSaddleTutorial,
  bustOf: () => bustOf,
  bustTable: () => bustTable,
  buttonBandStitches: () => buttonBandStitches,
  buttonholeRows: () => buttonholeRows,
  castOnSum: () => castOnSum,
  checkSupport: () => checkSupport,
  densityFromGauge: () => densityFromGauge,
  describeDensity: () => describeDensity,
  describeSize: () => describeSize,
  distribute: () => distribute,
  easeMidpoint: () => easeMidpoint,
  easeRange: () => easeRange,
  fitByBust: () => fitByBust,
  formatDistribution: () => formatDistribution,
  formatShortRow: () => formatShortRow,
  isSupported: () => isSupported,
  neckCastOnFactor: () => neckCastOnFactor,
  phaseTitles: () => phaseTitles,
  phasesFor: () => phasesFor,
  raglanSplit: () => raglanSplit,
  renderTutorial: () => renderTutorial,
  rescaleBandRepeats: () => rescaleBandRepeats,
  rescaleRows: () => rescaleRows,
  rescaleSaddleCardigan: () => rescaleSaddleCardigan,
  rescaleStitches: () => rescaleStitches,
  rescaleToMany: () => rescaleToMany,
  rowsPerCm: () => rowsPerCm,
  slantShoulderHeight: () => slantShoulderHeight,
  sleeveCapHeight: () => sleeveCapHeight,
  sleeveWidth: () => sleeveWidth,
  splitShortRow: () => splitShortRow,
  stsPerCm: () => stsPerCm,
  suggestMaxStep: () => suggestMaxStep,
  toNotation: () => toNotation,
  toRows: () => toRows,
  toSts: () => toSts,
  validateSaddleCardigan: () => validateSaddleCardigan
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
function toSts(cm, density, mode = "round") {
  return applyRounding(cm * stsPerCm(density), mode);
}
function toRows(cm, density, mode = "round") {
  return applyRounding(cm * rowsPerCm(density), mode);
}
function alignDown(n, multiple) {
  if (multiple <= 0) throw new RangeError(`multiple 必须为正数，收到 ${multiple}`);
  return n - n % multiple;
}
function alignUp(n, multiple) {
  const down = alignDown(n, multiple);
  return down === n ? n : down + multiple;
}
function alignNearest(n, multiple) {
  const down = alignDown(n, multiple);
  return n - down <= multiple / 2 ? down : down + multiple;
}
function alignParity(n, parity) {
  const wantOdd = parity === "odd";
  const isOdd = Math.abs(n % 2) === 1;
  return wantOdd === isOdd ? n : n + 1;
}

// src/core/distribute.ts
function assertPositiveInt(n, name) {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError(`${name} 必须是正整数，收到 ${n}`);
  }
}
function assertNonNegativeInt(n, name) {
  if (!Number.isInteger(n) || n < 0) {
    throw new RangeError(`${name} 必须是非负整数，收到 ${n}`);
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
  }
  return issues;
}
var NA_YI_JIAN_CARDIGAN = {
  name: "那一件开衫",
  density: { stsPer10cm: 15, rowsPer10cm: 20 },
  bandRepeats: 4,
  sizes: [
    {
      label: "1",
      castOn: 91,
      band: 9,
      front: 14,
      shoulder: 7,
      back: 31,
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
      afterYoke: 213,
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
  const cm = sts / stsPerCm(from);
  const raw = cm * stsPerCm(to);
  const rounded = roundBy(raw, mode);
  const result = multiple > 1 ? alignNearest(rounded, multiple) : rounded;
  return { fromValue: sts, physicalCm: cm, raw, result, delta: result - rounded };
}
function rescaleRows(rows, from, to, evenOnly = true, mode = "round") {
  if (rows < 0) throw new RangeError(`行数不能为负，收到 ${rows}`);
  const cm = rows / rowsPerCm(from);
  const raw = cm * rowsPerCm(to);
  const rounded = roundBy(raw, mode);
  const result = evenOnly ? alignParity(rounded, "even") : rounded;
  return { fromValue: rows, physicalCm: cm, raw, result, delta: result - rounded };
}
function rescaleBandRepeats(repeats, from, to) {
  if (repeats <= 0) throw new RangeError(`门襟重复次数必须为正整数，收到 ${repeats}`);
  const bandSts = 1 + repeats * 2;
  const cm = bandSts / stsPerCm(from);
  const rawSts = cm * stsPerCm(to);
  const bodySts = rawSts - 1;
  const newRepeats = Math.max(1, Math.round(bodySts / 2));
  return { from: repeats, to: newRepeats, physicalCm: cm };
}
function rescaleSaddleCardigan(pattern, to) {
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
    const slantBack = conv("slantBack", s.slantBack);
    const sleeveOnHold = conv("sleeveOnHold", s.sleeveOnHold);
    const underarm = conv("underarmCastOn", s.underarmCastOn);
    const next = {
      label: s.label,
      band: newBand,
      front,
      shoulder,
      back,
      slantFront,
      slantSleeve,
      slantBack,
      sleeveOnHold,
      underarmCastOn: underarm,
      underarmPickUp: s.underarmPickUp,
      slantSts: s.slantSts,
      // 斜肩针是结构针，不随密度缩放
      castOn: 0,
      afterYoke: 0,
      afterSlant: 0,
      bodySts: 0
    };
    next.castOn = castOnSum(next);
    next.afterSlant = afterSlantSum(next);
    next.bodySts = bodyFromSlant(next);
    const yokeRatio = stsPerCm(to) / stsPerCm(from);
    next.afterYoke = Math.round(s.afterYoke * yokeRatio);
    return next;
  });
  return {
    pattern: __spreadProps(__spreadValues({}, pattern), {
      density: to,
      bandRepeats: bandInfo.to,
      sizes
    }),
    details
  };
}
function rescaleToMany(pattern, targets) {
  return targets.map((d) => rescaleSaddleCardigan(pattern, d).pattern);
}

// src/core/fit.ts
var BUST_RANGE = { min: 60, max: 160 };
function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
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
  const bodySts = Math.round(bustCm * perCm) + band;
  const base = pattern.sizes.reduce(
    (best, cur) => Math.abs(cur.bodySts - bodySts) < Math.abs(best.bodySts - bodySts) ? cur : best
  );
  const k = bodySts / base.bodySts;
  const baseBust = (base.bodySts - band) / perCm;
  const sleeveOnHold = Math.max(1, Math.round(base.sleeveOnHold * k));
  const underarmCastOn = clamp(
    Math.round(base.underarmCastOn + (bustCm - baseBust) / 10),
    2,
    8
  );
  const afterSlant = bodySts + sleeveOnHold * 2 - underarmCastOn * 2;
  const afterYoke = Math.round(base.afterYoke * afterSlant / base.afterSlant);
  const slantSts = base.slantSts;
  const slantFront = Math.max(1, Math.round(base.slantFront * k));
  const slantSleeve = sleeveOnHold;
  const slantBack = afterSlant - (band * 2 + slantFront * 2 + slantSleeve * 2 + slantSts * 4);
  if (slantBack <= 0) {
    throw new RangeError(`胸围 ${bustCm}cm 算出来的后背针数不合理（${slantBack}），请检查密度`);
  }
  const size = {
    label: `${Math.round(bustCm)}cm`,
    castOn: base.castOn,
    band,
    front: base.front,
    shoulder: base.shoulder,
    back: base.back,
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
    for (const line of s.lines) {
      const mark = line.kind === "checkpoint" ? "✓ " : line.kind === "note" ? "※ " : "";
      out.push(`  ${mark}${line.text}`);
    }
    if (s.missing.length > 0) {
      out.push(`  （待补充：${s.missing.join("、")}）`);
    }
    out.push("");
  });
  return out.join("\n");
}
