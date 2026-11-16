import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // 只认项目自己的 tests/ 目录
    include: ['tests/**/*.test.ts'],
    // .wave/ 下是其他 worktree 的同名测试文件，重复扫描会让用例数翻倍
    exclude: ['**/node_modules/**', '**/dist/**', '**/.wave/**'],
  },
});
