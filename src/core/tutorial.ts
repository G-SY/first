/**
 * 教程生成器
 *
 * 把「结构数据 + 密度 + 构造模型」组装成分阶段的文字教程。
 * 每一节都带针数校验点（checkpoint）——这是手工教程最缺的东西：
 * 织到某一阶段时，能立刻核对针上针数对不对，而不是织完才发现。
 *
 * 当前只能生成「结构骨架」：起针分解、分针、分离、总数这些有数据支撑的部分。
 * 行数、短行次数、减针节奏等还缺输入，会在 pending 里列出来。
 */

import type { SaddleCardigan, SaddleCardiganSize } from './garment';
import { SADDLE_CARDIGAN } from './construction';
import type { Construction, TutorialPhase } from './construction';
import { phasesFor } from './construction';

export type LineKind = 'instruction' | 'note' | 'checkpoint';

export interface TutorialLine {
  kind: LineKind;
  text: string;
  /** 该行结束时应有的针数，用于让用户核对 */
  stitchCount?: number;
}

export interface TutorialSection {
  phase: TutorialPhase;
  title: string;
  lines: TutorialLine[];
  /** 生成完整内容还缺的输入字段 */
  missing: string[];
}

export interface Tutorial {
  title: string;
  size: string;
  density: string;
  construction: Construction;
  sections: TutorialSection[];
}

/** 把密度写成人类可读的形式 */
export function describeDensity(d: { stsPer10cm: number; rowsPer10cm?: number }): string {
  const rows = d.rowsPer10cm !== undefined ? ` × ${d.rowsPer10cm} 行` : '';
  return `${d.stsPer10cm} 针${rows} = 10cm`;
}

/**
 * 尺码的人类可读形式。
 * 原图解的尺码是「1/2/3」，按胸围自定义出来的是「98cm」——后者不该再加「码」字。
 */
export function describeSize(size: string): string {
  return /cm$/.test(size) ? `胸围 ${size}` : `${size} 码`;
}

function findSize(pattern: SaddleCardigan, label: string): SaddleCardiganSize {
  const s = pattern.sizes.find((x) => x.label === label);
  if (!s) {
    const labels = pattern.sizes.map((x) => x.label).join(', ');
    throw new Error(`找不到尺码「${label}」，可用尺码：${labels}`);
  }
  return s;
}

/**
 * 生成马鞍肩开衫的结构骨架教程。
 */
export function buildSaddleTutorial(
  pattern: SaddleCardigan,
  sizeLabel: string,
  construction: Construction = SADDLE_CARDIGAN,
): Tutorial {
  const s = findSize(pattern, sizeLabel);
  const phases = phasesFor(construction);

  const sections: TutorialSection[] = phases.map((p) => {
    const section: TutorialSection = {
      phase: p.phase,
      title: p.title,
      lines: [],
      missing: [],
    };

    switch (p.phase) {
      case 'castOn': {
        section.lines.push({
          kind: 'instruction',
          text: `起 ${s.castOn} 针，片织不成圈。分解：左门襟 ${s.band}、左前片 ${s.front}、左肩 ${s.shoulder}、后背 ${s.back}、右肩 ${s.shoulder}、右前片 ${s.front}、右门襟 ${s.band}。`,
          stitchCount: s.castOn,
        });
        section.lines.push({
          kind: 'checkpoint',
          text: `${s.band}×2 + ${s.front}×2 + ${s.shoulder}×2 + ${s.back} = ${s.castOn}`,
          stitchCount: s.castOn,
        });
        break;
      }

      case 'neckShortRows': {
        section.lines.push({
          kind: 'note',
          text: '此处用引返构造后领落差，同时在肩部往返加针。具体引返次数需要后领落差高度。',
        });
        section.missing.push('后领落差 cm', '引返方法（W&T / 德式短行）');
        break;
      }

      case 'yokeIncreases': {
        section.lines.push({
          kind: 'instruction',
          text: `育克阶段按记号圈位置加针，织至 ${s.afterYoke} 针。`,
          stitchCount: s.afterYoke,
        });
        section.missing.push('育克总行数', '加针行与平织行的交替规律');
        break;
      }

      case 'slantIncreases': {
        section.lines.push({
          kind: 'instruction',
          text: `放入 ${4} 条斜肩记号圈，每条占 ${s.slantSts} 针。每 2 行在 4 处各加 1 针（共加 8 针），织至 ${s.afterSlant} 针。`,
          stitchCount: s.afterSlant,
        });
        section.lines.push({
          kind: 'checkpoint',
          text: `门襟 ${s.band}×2 + 前片 ${s.slantFront}×2 + 袖 ${s.slantSleeve}×2 + 后背 ${s.slantBack} + 斜肩针 ${s.slantSts}×4 = ${s.afterSlant}`,
          stitchCount: s.afterSlant,
        });
        section.missing.push('斜肩加针总次数', '斜肩段总行数');
        break;
      }

      case 'separate': {
        const sleeveFinal = s.sleeveOnHold + (s.underarmPickUp ?? s.underarmCastOn);
        section.lines.push({
          kind: 'instruction',
          text: `将左右袖各 ${s.sleeveOnHold} 针穿到废线，两处腋下各绕线加 ${s.underarmCastOn} 针，身体连成一片。`,
          stitchCount: s.bodySts,
        });
        section.lines.push({
          kind: 'checkpoint',
          text: `${s.afterSlant} − ${s.sleeveOnHold}×2 + ${s.underarmCastOn}×2 = ${s.bodySts}（身体）`,
          stitchCount: s.bodySts,
        });
        section.lines.push({
          kind: 'checkpoint',
          text: `单只袖子 ${s.sleeveOnHold} + 腋下挑 ${s.underarmPickUp ?? s.underarmCastOn} = ${sleeveFinal} 针`,
          stitchCount: sleeveFinal,
        });
        break;
      }

      case 'body': {
        section.lines.push({
          kind: 'instruction',
          text: `身体共 ${s.bodySts} 针，按平针及门襟花纹圈／片织到所需长度。`,
          stitchCount: s.bodySts,
        });
        section.missing.push('至腋下身长 cm', '底边罗纹高度 cm');
        break;
      }

      case 'bodyRibbing': {
        section.lines.push({
          kind: 'note',
          text: '换细一号针，先织一行把针数调整为花样的整数倍，再按罗纹规律织底边。',
        });
        section.missing.push('罗纹高度 cm', '罗纹花样（1x1 / 2x2）');
        break;
      }

      case 'sleeves': {
        const sleeveFinal = s.sleeveOnHold + (s.underarmPickUp ?? s.underarmCastOn);
        section.lines.push({
          kind: 'instruction',
          text: `挑起废线上的 ${s.sleeveOnHold} 针及腋下 ${s.underarmPickUp ?? s.underarmCastOn} 针，共 ${sleeveFinal} 针圈织。`,
          stitchCount: sleeveFinal,
        });
        section.missing.push('袖长 cm', '减针节奏', '袖口罗纹高度 cm');
        break;
      }

      case 'finishing': {
        section.lines.push({
          kind: 'instruction',
          text: '藏线头，下水定型，按纽洞位置缝上纽扣。',
        });
        break;
      }

      default: {
        section.lines.push({
          kind: 'note',
          text: `「${p.title}」阶段暂未实现生成逻辑。`,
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
    sections,
  };
}

/** 渲染成纯文本，便于直接复制到小红书/公众号 */
export function renderTutorial(t: Tutorial): string {
  const out: string[] = [];
  out.push(`${t.title} · ${describeSize(t.size)}`);
  out.push(`密度：${t.density}`);
  out.push('');

  t.sections.forEach((s, i) => {
    out.push(`【${i + 1}. ${s.title}】`);
    for (const line of s.lines) {
      const mark = line.kind === 'checkpoint' ? '✓ ' : line.kind === 'note' ? '※ ' : '';
      out.push(`  ${mark}${line.text}`);
    }
    if (s.missing.length > 0) {
      out.push(`  （待补充：${s.missing.join('、')}）`);
    }
    out.push('');
  });

  return out.join('\n');
}
