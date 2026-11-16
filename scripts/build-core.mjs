#!/usr/bin/env node
/**
 * 把 src/core 打包成小程序可直接 require 的 CommonJS 文件。
 *
 * 小程序运行时不支持 ESM / TypeScript，也不做跨目录模块解析，
 * 所以用 esbuild 打成一个自包含的 CJS 产物。
 */
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const outfile = 'miniprogram/libs/knit-core.js';
mkdirSync(dirname(outfile), { recursive: true });

await build({
  entryPoints: ['src/index.ts'],
  outfile,
  bundle: true,
  format: 'cjs',
  platform: 'neutral',
  target: 'es2017',
  charset: 'utf8',
  legalComments: 'none',
  // 入口文件是 `export *` 的纯重导出，tree shaking 会把它们全部摇掉，
  // 导致产物里一个导出都没有。这里必须关掉。
  treeShaking: false,
  banner: {
    js: '/* 自动生成，请勿手改。源码在 src/core/，改完执行 npm run build:core */',
  },
});

console.log(`✓ 已生成 ${outfile}`);
