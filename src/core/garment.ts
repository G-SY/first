/**
 * 款式结构模型：从上往下 · 马鞍肩 · 开衫
 *
 * 参照「那一件开衫」（冯阿No）的真实图解建立。
 * 这种款式的门襟是**连着织**的（不是后挑），起针就含两边门襟，
 * 这是它和普通圆领套衫最大的结构差异。
 *
 * 尺寸链路（每个环节都必须自洽，否则织到一半会卡住）：
 *
 *   领边起针 castOn
 *        │  短行造后领 + 肩部往返加针
 *        ▼
 *   育克末 afterYoke  ── 分针：门襟 / 前片 / 袖子 / 后背 (+4 条斜肩针)
 *        │  斜肩加针（每次 4 处各加 2 针）
 *        ▼
 *   斜肩末 afterSlant
 *        │  分离：取下两袖，腋下各加 underarmCastOn 针
 *        ▼
 *   身体 bodySts              袖子（腋下挑针后）sleeveSts
 */

import type { Density } from './density';

/** 单个尺码的完整针数账本 */
export interface SaddleCardiganSize {
  label: string;
  /** 领边起针总数（片织，不成圈） */
  castOn: number;
  /** 单侧门襟针数 */
  band: number;
  /** 单侧前片针数 */
  front: number;
  /** 单侧肩膀（马鞍）针数 */
  shoulder: number;
  /** 后背片针数 */
  back: number;
  /** 育克结束、尚未放斜肩记号圈时的总针数 */
  afterYoke: number;
  /** 斜肩加针结束时的总针数 */
  afterSlant: number;
  /** 斜肩加针阶段的袖子针数（单只） */
  slantSleeve: number;
  /** 斜肩加针阶段的后背针数 */
  slantBack: number;
  /** 斜肩加针阶段的前片针数（单侧） */
  slantFront: number;
  /** 斜肩针数（4 条，每条 1 针时填 1） */
  slantSts: number;
  /** 身体总针数（含两边门襟） */
  bodySts: number;
  /** 分离时单只袖子放到废线上的针数 */
  sleeveOnHold: number;
  /** 腋下绕线加针数（单侧），计入身体 */
  underarmCastOn: number;
  /**
   * 腋下挑针数（单侧），计入袖子。
   * 不同作者做法不同：「那一件开衫」加 3 挑 3；「青果领开衫」加 4 却挑 8。
   * 省略时等于 underarmCastOn。
   */
  underarmPickUp?: number;
}

export interface SaddleCardigan {
  name: string;
  density: Density;
  /** 门襟 1下1上 的重复次数，9 针门襟 = 1 边针 + 2×4 */
  bandRepeats: number;
  sizes: SaddleCardiganSize[];
}

export interface ValidationIssue {
  code: string;
  size?: string;
  message: string;
}

/** 起针分解：2×门襟 + 2×前片 + 2×肩 + 后背 */
export function castOnSum(s: SaddleCardiganSize): number {
  return s.band * 2 + s.front * 2 + s.shoulder * 2 + s.back;
}

/** 斜肩末总针数 = 门襟×2 + 前片×2 + 袖×2 + 后背 + 斜肩针×4 */
export function afterSlantSum(s: SaddleCardiganSize): number {
  return (
    s.band * 2 + s.slantFront * 2 + s.slantSleeve * 2 + s.slantBack + s.slantSts * 4
  );
}

/** 分离后身体针数 = 斜肩末总针数 − 两袖 + 两侧腋下加针 */
export function bodyFromSlant(s: SaddleCardiganSize): number {
  return s.afterSlant - s.sleeveOnHold * 2 + s.underarmCastOn * 2;
}

/**
 * 校验一份图解数据是否自洽。
 * 这类「账对不上」是手工图解最常见的错误来源，也正是程序该替人把关的地方。
 */
export function validateSaddleCardigan(p: SaddleCardigan): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (p.bandRepeats <= 0) {
    issues.push({ code: 'BAND_REPEATS', message: '门襟重复次数必须为正整数' });
  }

  for (const s of p.sizes) {
    const expectedBand = 1 + p.bandRepeats * 2;
    if (s.band !== expectedBand) {
      issues.push({
        code: 'BAND_MISMATCH',
        size: s.label,
        message: `门襟针数 ${s.band} 与 1+2×${p.bandRepeats}=${expectedBand} 不符`,
      });
    }

    const castOn = castOnSum(s);
    if (castOn !== s.castOn) {
      issues.push({
        code: 'CAST_ON_MISMATCH',
        size: s.label,
        message: `起针分解合计 ${castOn} 针，与声明的 ${s.castOn} 针不符`,
      });
    }

    const slant = afterSlantSum(s);
    if (slant !== s.afterSlant) {
      issues.push({
        code: 'SLANT_TOTAL_MISMATCH',
        size: s.label,
        message: `斜肩末各部位合计 ${slant} 针，与声明的 ${s.afterSlant} 针不符`,
      });
    }

    const body = bodyFromSlant(s);
    if (body !== s.bodySts) {
      issues.push({
        code: 'BODY_MISMATCH',
        size: s.label,
        message: `分离后身体应为 ${body} 针，与声明的 ${s.bodySts} 针不符`,
      });
    }
  }

  return issues;
}

/**
 * 「那一件开衫」原始数据（第 1/2/3 码）
 * 用于回归测试：引擎必须能完整复现作者给的每一个数字。
 */
export const NA_YI_JIAN_CARDIGAN: SaddleCardigan = {
  name: '那一件开衫',
  density: { stsPer10cm: 15, rowsPer10cm: 20 },
  bandRepeats: 4,
  sizes: [
    {
      label: '1',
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
      underarmCastOn: 3,
    },
    {
      label: '2',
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
      underarmCastOn: 4,
    },
    {
      label: '3',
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
      underarmCastOn: 5,
    },
  ],
};
