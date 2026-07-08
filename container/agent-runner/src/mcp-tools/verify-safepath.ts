import { isSafePath } from './core.js';
import path from 'path';

// 模拟测试 isSafePath 安全辅助函数
const baseDir = '/workspace/agent';

const tests = [
  { path: 'test.txt', expected: true },
  { path: 'sub/dir/test.txt', expected: true },
  { path: '../outside.txt', expected: false },
  { path: '/workspace/outside.txt', expected: false },
  { path: '/etc/passwd', expected: false }
];

let failed = false;
for (const t of tests) {
  const resolved = path.isAbsolute(t.path) ? t.path : path.resolve(baseDir, t.path);
  const result = isSafePath(baseDir, resolved);
  if (result !== t.expected) {
    console.error(`测试失败: path="${t.path}", 期望=${t.expected}, 实际=${result}`);
    failed = true;
  }
}

if (!failed) {
  console.log('isSafePath 所有测试用例执行通过!');
} else {
  process.exit(1);
}
