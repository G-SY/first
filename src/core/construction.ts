/**
 * 编织构造模型
 *
 * 「开衫」不是一个结构，而是一族结构的组合。三份真实图解已经证明了这点：
 *
 *   那一件开衫  top-down · saddle   · one-piece  · integrated band · attached collar
 *   青果领开衫  top-down · raglan   · one-piece  · picked-up  band · picked-up collar
 *   咸水开衫    bottom-up· set-in   · five-piece · decreased  band · separate collar
 *
 * 把款式拆成 5 个正交维度后，「新增一款」= 填一组参数，
 * 而不是再写一套结构代码。教程生成器只依赖这些维度，不依赖具体款式。
 */

/** 编织方向 */
export type Direction = 'top-down' | 'bottom-up';

/** 肩型 */
export type Shoulder = 'raglan' | 'saddle' | 'set-in';

/** 片数：整件圈织/片织，还是分片后缝合 */
export type Pieces = 'one-piece' | 'five-piece';

/** 门襟从哪来 */
export type BandSource =
  /** 起针就含门襟，全程连着织（那一件开衫） */
  | 'integrated'
  /** 织完身体再挑起来织（青果领开衫） */
  | 'picked-up'
  /** 靠平收逐针减出来（咸水开衫） */
  | 'decreased';

/** 领子从哪来 */
export type CollarSource =
  /** 与衣身连织 */
  | 'attached'
  /** 挑针后织，常见配合引返（青果领开衫） */
  | 'picked-up'
  /** 单独织好再缝合（咸水开衫） */
  | 'separate';

export interface Construction {
  direction: Direction;
  shoulder: Shoulder;
  pieces: Pieces;
  /** 圆领套衫没有门襟，省略 */
  band?: BandSource;
  collar: CollarSource;
}

/* ------------------------------------------------------------------ *
 * 预设：已解析的真实款式
 * ------------------------------------------------------------------ */

/** 那一件开衫（冯阿No）：从上往下马鞍肩，门襟连织 */
export const SADDLE_CARDIGAN: Construction = {
  direction: 'top-down',
  shoulder: 'saddle',
  pieces: 'one-piece',
  band: 'integrated',
  collar: 'attached',
};

/** 青果领开衫（阿烨）：从上往下插肩，门襟与领子都后挑 */
export const RAGLAN_CARDIGAN: Construction = {
  direction: 'top-down',
  shoulder: 'raglan',
  pieces: 'one-piece',
  band: 'picked-up',
  collar: 'picked-up',
};

/** 咸水开衫（阿烨）：从下往上插肩，分五片缝合 —— 第一版不支持 */
export const SET_IN_FIVE_PIECE_CARDIGAN: Construction = {
  direction: 'bottom-up',
  shoulder: 'set-in',
  pieces: 'five-piece',
  band: 'decreased',
  collar: 'separate',
};

/* ------------------------------------------------------------------ *
 * 支持范围
 * ------------------------------------------------------------------ */

export interface SupportIssue {
  code: string;
  message: string;
}

/**
 * 检查某组构造是否在第一版支持范围内。
 * 返回空数组表示支持；否则每条 issue 说明一处不支持的原因。
 */
export function checkSupport(c: Construction): SupportIssue[] {
  const issues: SupportIssue[] = [];

  if (c.direction === 'bottom-up') {
    issues.push({
      code: 'DIRECTION_UNSUPPORTED',
      message:
        '第一版只支持从上往下编织。从下往上需要「分片织 → 缝合 → 挑领」的独立流程，计划在第二版支持。',
    });
  }

  if (c.pieces === 'five-piece') {
    issues.push({
      code: 'PIECES_UNSUPPORTED',
      message: '第一版只支持整件编织，暂不支持分片后缝合。',
    });
  }

  if (c.collar === 'separate') {
    issues.push({
      code: 'COLLAR_UNSUPPORTED',
      message: '第一版暂不支持「领子单独织好再缝合」，请改用 attached 或 picked-up。',
    });
  }

  return issues;
}

/** 是否在第一版支持范围内 */
export function isSupported(c: Construction): boolean {
  return checkSupport(c).length === 0;
}

/* ------------------------------------------------------------------ *
 * 教程阶段
 * ------------------------------------------------------------------ */

export type TutorialPhase =
  | 'castOn'
  | 'neckShortRows'
  | 'yokeIncreases'
  | 'slantIncreases'
  | 'separate'
  | 'body'
  | 'bodyRibbing'
  | 'band'
  | 'collar'
  | 'sleeves'
  | 'finishing';

export interface PhaseInfo {
  phase: TutorialPhase;
  title: string;
  /** 生成该阶段所需的输入字段，供 UI 提示用户补参数 */
  requires: readonly string[];
}

const PHASE_LIBRARY: Record<TutorialPhase, PhaseInfo> = {
  castOn: {
    phase: 'castOn',
    title: '起针',
    requires: ['density', 'castOn'],
  },
  neckShortRows: {
    phase: 'neckShortRows',
    title: '后领短行',
    requires: ['neckDropRows', 'shortRowMethod'],
  },
  yokeIncreases: {
    phase: 'yokeIncreases',
    title: '育克加针',
    requires: ['yokeRows', 'increasePositions', 'afterYoke'],
  },
  slantIncreases: {
    phase: 'slantIncreases',
    title: '斜肩加针',
    requires: ['slantRows', 'slantSts', 'afterSlant'],
  },
  separate: {
    phase: 'separate',
    title: '分离身体与袖子',
    requires: ['sleeveOnHold', 'underarmCastOn'],
  },
  body: {
    phase: 'body',
    title: '身体',
    requires: ['bodySts', 'bodyRows'],
  },
  bodyRibbing: {
    phase: 'bodyRibbing',
    title: '底边罗纹',
    requires: ['ribbingHeightCm', 'ribbingPattern'],
  },
  band: {
    phase: 'band',
    title: '挑门襟',
    requires: ['bandSts', 'pickUpRate', 'buttonholeRows'],
  },
  collar: {
    phase: 'collar',
    title: '挑领子',
    requires: ['collarSts', 'collarHeightCm', 'collarShortRows'],
  },
  sleeves: {
    phase: 'sleeves',
    title: '袖子',
    requires: ['sleeveSts', 'sleeveRows', 'decreaseSchedule'],
  },
  finishing: {
    phase: 'finishing',
    title: '收尾',
    requires: ['buttons'],
  },
};

/**
 * 按构造推导教程的阶段顺序。
 *
 * 关键差异：
 * - 马鞍肩有独立的「斜肩加针」阶段；插肩的加针并入育克
 * - 门襟连织时起针就含门襟，没有独立的「挑门襟」阶段
 * - 领子挑织才有「挑领子」阶段（连织时在起针与短行阶段已完成）
 */
export function phasesFor(c: Construction): PhaseInfo[] {
  const out: PhaseInfo[] = [];

  if (c.direction === 'bottom-up') {
    // 第一版不生成；保留分支以便第二版扩展
    out.push(PHASE_LIBRARY.castOn, PHASE_LIBRARY.body, PHASE_LIBRARY.bodyRibbing);
    return out;
  }

  out.push(PHASE_LIBRARY.castOn);
  out.push(PHASE_LIBRARY.neckShortRows);
  out.push(PHASE_LIBRARY.yokeIncreases);

  if (c.shoulder === 'saddle') {
    out.push(PHASE_LIBRARY.slantIncreases);
  }

  out.push(PHASE_LIBRARY.separate);
  out.push(PHASE_LIBRARY.body);
  out.push(PHASE_LIBRARY.bodyRibbing);

  if (c.band === 'picked-up') {
    out.push(PHASE_LIBRARY.band);
  }
  if (c.collar === 'picked-up') {
    out.push(PHASE_LIBRARY.collar);
  }

  out.push(PHASE_LIBRARY.sleeves);
  out.push(PHASE_LIBRARY.finishing);

  return out;
}

/** 阶段序列的标题列表，便于直接渲染目录 */
export function phaseTitles(c: Construction): string[] {
  return phasesFor(c).map((p) => p.title);
}
