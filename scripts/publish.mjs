#!/usr/bin/env node
/**
 * wx-blog 远端推送脚本（只推送，不创建远端仓库；不处理任何凭据）。
 *
 * 用法：
 *   1. 复制 scripts/publish.config.example.json 为 scripts/publish.config.json
 *      （该文件已被 .gitignore 忽略，不会入库）
 *   2. 填写 remote_url（GitHub 仓库 URL）与 branch（如 main）
 *   3. 在仓库根目录运行：node scripts/publish.mjs
 *
 * 网络：本机直连 github.com 不可达；脚本会把 HTTP_PROXY/HTTPS_PROXY 设为
 * http://127.0.0.1:59060，然后执行 git remote add origin / git push -u origin <branch>。
 */
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..');
const configPath = join(here, 'publish.config.json');
const PROXY = 'http://127.0.0.1:59060';

if (!existsSync(configPath)) {
  console.error('[publish] 未找到 scripts/publish.config.json —— 拒绝执行任何 git 远端操作（本仓库默认无远端）。');
  console.error('[publish] 手动等价步骤：');
  console.error('[publish]   1. git remote add origin <你的 GitHub 仓库 URL>');
  console.error('[publish]   2. PowerShell: $env:HTTP_PROXY = ' + JSON.stringify(PROXY) + '; $env:HTTPS_PROXY = ' + JSON.stringify(PROXY));
  console.error('[publish]   3. git push -u origin main');
  console.error('[publish] 或者：复制 publish.config.example.json 为 publish.config.json，填好后重跑本脚本。');
  process.exit(1);
}

let cfg;
try {
  cfg = JSON.parse(readFileSync(configPath, 'utf8'));
} catch (err) {
  console.error('[publish] publish.config.json 解析失败：' + err.message);
  process.exit(1);
}
if (typeof cfg.remote_url !== 'string' || !cfg.remote_url.trim()) {
  console.error('[publish] 配置缺少 remote_url（GitHub 仓库 URL）。');
  process.exit(1);
}
if (typeof cfg.branch !== 'string' || !cfg.branch.trim()) {
  console.error('[publish] 配置缺少 branch（如 main）。');
  process.exit(1);
}

const env = Object.assign({}, process.env, { HTTP_PROXY: PROXY, HTTPS_PROXY: PROXY });

function git(args) {
  console.log('[git] git ' + args.join(' '));
  const r = spawnSync('git', args, { cwd: repo, env: env, encoding: 'utf8' });
  const out = String(r.stdout || '') + String(r.stderr || '');
  if (out.trim()) console.log(out.trim());
  if (r.error) { console.error('[publish] 无法启动 git：' + r.error.message); process.exit(1); }
  if (r.status !== 0) { console.error('[publish] git ' + args.join(' ') + ' 失败（exit ' + r.status + '）。'); process.exit(r.status || 1); }
}

const cur = spawnSync('git', ['remote', 'get-url', 'origin'], { cwd: repo, encoding: 'utf8' });
if (cur.status === 0 && String(cur.stdout || '').trim()) {
  if (String(cur.stdout).trim() !== cfg.remote_url.trim()) git(['remote', 'set-url', 'origin', cfg.remote_url.trim()]);
} else {
  git(['remote', 'add', 'origin', cfg.remote_url.trim()]);
}

git(['push', '-u', 'origin', cfg.branch.trim()]);
console.log('[publish] 推送完成。下一步：readthedocs.org → Add Project → 导入本仓库。');
