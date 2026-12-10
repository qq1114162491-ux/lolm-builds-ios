import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const IGNORE_DIRS = new Set([
  'node_modules',
  'dist',
  'release',
  '.git',
  '.cache',
  'Pods',
  'symlinks',
  'Payload',
]);
const IGNORE_FILES = new Set(['.DS_Store', 'tsconfig.tsbuildinfo']);

async function collectFiles(dir, relPrefix = '') {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const result = [];
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      if (relPrefix === 'ios/App' && entry.name === 'build') continue;
      if (relPrefix === 'ios/App/App' && entry.name === 'public') continue;
      const sub = await collectFiles(
        path.join(dir, entry.name),
        relPrefix ? `${relPrefix}/${entry.name}` : entry.name
      );
      result.push(...sub);
    } else if (entry.isFile()) {
      if (IGNORE_FILES.has(entry.name) || entry.name.endsWith('.ipa') || entry.name.endsWith('.exe')) continue;
      result.push({
        fullPath: path.join(dir, entry.name),
        relPath: relPrefix ? `${relPrefix}/${entry.name}` : entry.name,
      });
    }
  }
  return result;
}

async function ghApi(token, apiPath, options = {}) {
  const res = await fetch(`https://api.github.com${apiPath}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'lolm-builds-ios-cloud-builder',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} (${apiPath}): ${json?.message || text.slice(0, 200)}`);
  }
  return json;
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  let token = (process.env.GITHUB_TOKEN || '').trim();
  const repoName = process.env.GITHUB_REPO || 'lolm-builds-ios';
  const isPrivate = process.argv.includes('--private');

  if (!token) {
    console.log('\n=== LOLM 峡谷出装圣典 · 免 Mac 云端一键编译 iOS .ipa ===');
    console.log('需要一个 GitHub Token（权限勾选 repo 与 workflow）：');
    console.log('生成地址：https://github.com/settings/tokens/new?scopes=repo,workflow&description=LOLM-iOS-Build\n');
    const rl = readline.createInterface({ input, output });
    token = (await rl.question('请粘贴你的 GitHub Token（ghp_ 开头，右键粘贴后按回车，仅内存使用不保存）：'))
      .replace(/^["']|["']$/g, '')
      .trim();
    rl.close();
  }

  if (!token) {
    console.error('未提供 GITHUB_TOKEN，已取消。');
    process.exit(1);
  }

  console.log('1/5 验证 GitHub 账号...');
  const user = await ghApi(token, '/user');
  const owner = user.login;
  console.log(`    已认证账号：${owner}`);

  console.log(`2/5 检查或创建仓库 ${owner}/${repoName}...`);
  let repo;
  try {
    repo = await ghApi(token, `/repos/${owner}/${repoName}`);
    console.log(`    已复用现有仓库：${repo.html_url}`);
  } catch {
    repo = await ghApi(token, '/user/repos', {
      method: 'POST',
      body: JSON.stringify({
        name: repoName,
        description: '峡谷出装圣典 - LOLM 英雄联盟手游最新出装与符文大乱斗 iOS 客户端',
        private: isPrivate,
        auto_init: true,
      }),
    });
    console.log(`    已自动创建仓库：${repo.html_url} (${isPrivate ? '私有' : '公开 - 免费 macOS 编译'})`);
    await sleep(2500);
  }

  const branch = repo.default_branch || 'main';
  const ref = await ghApi(token, `/repos/${owner}/${repoName}/git/ref/heads/${branch}`);
  const parentSha = ref.object.sha;
  const parentCommit = await ghApi(token, `/repos/${owner}/${repoName}/git/commits/${parentSha}`);

  console.log('3/5 上传项目源码与原生 iOS 工程（自动跳过 node_modules 和大文件）...');
  const files = await collectFiles(ROOT);
  console.log(`    共收集 ${files.length} 个源码与资源文件，正在上传...`);

  const treeItems = [];
  const batchSize = 6;
  for (let i = 0; i < files.length; i += batchSize) {
    const batch = files.slice(i, i + batchSize);
    const created = await Promise.all(
      batch.map(async (f) => {
        const buf = await fs.readFile(f.fullPath);
        const blob = await ghApi(token, `/repos/${owner}/${repoName}/git/blobs`, {
          method: 'POST',
          body: JSON.stringify({
            content: buf.toString('base64'),
            encoding: 'base64',
          }),
        });
        return {
          path: f.relPath,
          mode: '100644',
          type: 'blob',
          sha: blob.sha,
        };
      })
    );
    treeItems.push(...created);
    process.stdout.write(`\r    上传进度：${Math.min(i + batchSize, files.length)}/${files.length}`);
  }
  console.log('');

  const tree = await ghApi(token, `/repos/${owner}/${repoName}/git/trees`, {
    method: 'POST',
    body: JSON.stringify({ tree: treeItems }),
  });

  const commit = await ghApi(token, `/repos/${owner}/${repoName}/git/commits`, {
    method: 'POST',
    body: JSON.stringify({
      message: 'Build LOLM iOS IPA (Patch 7.3 + Rune ARAM)',
      tree: tree.sha,
      parents: [parentSha],
    }),
  });

  await ghApi(token, `/repos/${owner}/${repoName}/git/refs/heads/${branch}`, {
    method: 'PATCH',
    body: JSON.stringify({ sha: commit.sha, force: true }),
  });
  console.log(`    推送成功！Commit: ${commit.sha.slice(0, 7)}`);

  console.log('4/5 等待 GitHub Actions (macos-15 Xcode) 云端编译 .ipa（通常需 3~5 分钟）...');
  console.log(`    实时日志页：https://github.com/${owner}/${repoName}/actions`);

  let run = null;
  for (let attempt = 0; attempt < 15; attempt++) {
    await sleep(4000);
    const runs = await ghApi(token, `/repos/${owner}/${repoName}/actions/runs?per_page=5`);
    run = (runs.workflow_runs || []).find((r) => r.head_sha === commit.sha);
    if (run) break;
  }

  if (!run) {
    console.log('未立即检测到自动触发的工作流，请在 Actions 页面手动点击 Run workflow。');
    process.exit(0);
  }

  console.log(`    已触发云端构建 #${run.run_number}：${run.html_url}`);
  while (run.status !== 'completed') {
    await sleep(12000);
    run = await ghApi(token, `/repos/${owner}/${repoName}/actions/runs/${run.id}`);
    console.log(`    [${new Date().toLocaleTimeString()}] 状态：${run.status} ...`);
  }

  if (run.conclusion !== 'success') {
    throw new Error(`云端编译未成功 (${run.conclusion})，请查看日志：${run.html_url}`);
  }

  console.log('5/5 编译成功！正在自动下载 .ipa 到本地 release/ 目录...');
  const arts = await ghApi(token, `/repos/${owner}/${repoName}/actions/runs/${run.id}/artifacts`);
  const ipaArt = (arts.artifacts || []).find((a) => a.name.includes('IPA')) || arts.artifacts?.[0];
  if (!ipaArt) {
    throw new Error(`未找到构建产物，请前往网页手动下载：${run.html_url}`);
  }

  const dlRes = await fetch(ipaArt.archive_download_url, {
    headers: {
      Authorization: `Bearer ${token}`,
      'User-Agent': 'lolm-builds-ios-cloud-builder',
    },
  });
  if (!dlRes.ok) throw new Error(`下载产物失败: HTTP ${dlRes.status}`);
  const zipBuf = Buffer.from(await dlRes.arrayBuffer());
  const outZip = path.join(ROOT, 'release', 'LOLM-iOS-IPA-Artifact.zip');
  const outIpa = path.join(ROOT, 'release', 'LOLM-峡谷出装圣典-iOS-unsigned.ipa');
  await fs.mkdir(path.join(ROOT, 'release'), { recursive: true });
  await fs.writeFile(outZip, zipBuf);

  try {
    execFileSync('powershell', [
      '-NoProfile',
      '-Command',
      `Expand-Archive -Path '${outZip}' -DestinationPath '${path.join(ROOT, 'release')}' -Force`,
    ]);
    console.log(`\n🎉 大功告成！iOS 安装包已自动解压到：\n   ${outIpa}`);
    spawn('explorer.exe', [`/select,${outIpa}`], { detached: true, stdio: 'ignore' }).unref();
  } catch {
    console.log(`\n🎉 大功告成！iOS .ipa 产物包已下载到：\n   ${outZip}`);
  }
  console.log('使用 TrollStore 巨魔 / Sideloadly / AltStore / 爱思助手 即可装到你的 iPhone！');
}

main().catch((err) => {
  console.error('\n❌ 出错：', err.message);
  process.exit(1);
});
