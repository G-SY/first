import { describe, it, expect } from 'vitest';
import { distribute, formatDistribution, toNotation } from '../src/core/distribute';

describe('distribute —— 加减针均匀分配', () => {
  it('复现《编织尺寸调整》p56 袖下的推算：82 行加 12 针', () => {
    // 书中原文结论：每 8 行加 1 针 2 次，每 6 行加 1 针 11 次
    const r = distribute(82, 12, 2);
    expect(r.steps).toEqual([
      { everyRows: 8, times: 2 },
      { everyRows: 6, times: 11 },
    ]);
    expect(r.segments).toBe(13);
    // 13 个间隔只对应 12 次加减针，末段平织 —— 这是最容易算错的一点
    expect(r.changes).toBe(12);
    expect(r.coveredRows).toBe(82);
    expect(r.tailPlainRows).toBe(6);
    expect(r.valid).toBe(true);
  });

  it('用户图解示例：袖长 172 行，两侧各加 19 针', () => {
    const r = distribute(172, 19, 2);
    expect(r.steps).toEqual([
      { everyRows: 10, times: 6 },
      { everyRows: 8, times: 14 },
    ]);
    expect(r.changes).toBe(19);
    expect(r.coveredRows).toBe(172);
    expect(r.valid).toBe(true);
  });

  it('袖窿减针：58 行单边减 12 针', () => {
    const r = distribute(58, 12, 2);
    expect(r.steps).toEqual([
      { everyRows: 6, times: 3 },
      { everyRows: 4, times: 10 },
    ]);
    expect(r.valid).toBe(true);
  });

  it('余数行会被单独报出，不会静默吞掉', () => {
    // 173 行不是 2 的整数倍，alignParity 之前调用会留下 1 行
    const r = distribute(173, 19, 2);
    expect(r.remainderRows).toBe(1);
    expect(r.coveredRows + r.remainderRows).toBe(173);
    expect(r.valid).toBe(true);
  });

  it('行数不足以铺开操作时报错，而不是给出错误的节奏', () => {
    expect(() => distribute(10, 12, 2)).toThrow(/至少需要/);
  });

  it('加减针次数为 0 时整段平织', () => {
    const r = distribute(40, 0, 2);
    expect(r.steps).toEqual([]);
    expect(r.tailPlainRows).toBe(40);
    expect(r.changes).toBe(0);
  });

  it('中文描述里显式提示末段平织', () => {
    const text = formatDistribution(distribute(82, 12, 2), '加1针');
    expect(text).toContain('每8行加1针×2');
    expect(text).toContain('每6行加1针×11');
    expect(text).toContain('实际加12次');
  });

  it('可输出书中的 行数-针数-次数 简写', () => {
    const r = distribute(82, 12, 2);
    expect(toNotation(r, 1)).toEqual(['8-1-2', '6-1-11']);
  });
});
