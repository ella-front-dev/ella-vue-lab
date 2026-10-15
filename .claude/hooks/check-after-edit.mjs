// 막는 실패: 에이전트가 린트 에러가 있는 코드를 남기고 "완료"라고 하는 것.
// 피드백 루프: 검사가 실패하면 exit 2 → 에러 내용이 Claude에게 돌아가 스스로 고친다.
// 모노레포: 고친 파일에서 가장 가까운 package.json의 폴더(= 앱)를 찾아, 그 앱의 eslint로 그 파일만 검사한다.
// 전체 lint(`npm run lint`)는 느려서 단계 검증 때 따로 실행한다.
import { existsSync } from 'node:fs';
import { dirname, join, relative, resolve, isAbsolute, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
import { readInput, projectDir, block } from './lib.mjs';

// ── 프로젝트에 맞게 수정 ───────────────────────────
const CODE_EXT = /\.(ts|tsx|js|jsx|mjs|cjs|vue|svelte)$/;
// lint 기준이 warning 0이므로 warning도 실패로 본다
const MAX_WARNINGS = 0;
// ────────────────────────────────────────────────

const input = await readInput();
const file = input?.tool_input?.file_path ?? '';
if (!CODE_EXT.test(file)) process.exit(0); // md, json, css 등은 검사하지 않는다

const root = resolve(projectDir());
const target = resolve(root, file);
const inside = (p) => {
  const rel = relative(root, p);
  return rel === '' || (rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel));
};
if (!inside(target)) process.exit(0); // 프로젝트 밖 파일 (스크래치 등)

// 고친 파일에서 위로 올라가며 package.json이 있는 첫 폴더를 찾는다 (프로젝트 루트에서 멈춤)
function findAppDir() {
  let dir = dirname(target);
  while (inside(dir)) {
    if (existsSync(join(dir, 'package.json'))) return dir;
    if (dir === root) break;
    dir = dirname(dir);
  }
  return '';
}

const appDir = findAppDir();
if (!appDir) process.exit(0);
const where = relative(root, appDir).replace(/\\/g, '/') || '.';

// 막지 않고 Claude에게 알리기만 한다 (설치 전 단계에서 편집마다 막지 않도록)
function notice(message) {
  console.log(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: message },
  }));
  process.exit(0);
}

const eslintBin = join(appDir, 'node_modules', 'eslint', 'bin', 'eslint.js');
if (!existsSync(eslintBin)) {
  notice(`편집 후 lint를 건너뜀 (${where}): eslint가 설치되어 있지 않습니다. 의존성을 설치하면 검사가 동작합니다 (설치 명령은 ${where}/CLAUDE.md).`);
}

// 셸을 거치지 않는다: 파일 경로가 명령으로 해석되지 않게 인자 배열로 넘긴다.
// `./`를 붙여 `-`로 시작하는 파일 이름이 옵션으로 읽히지 않게 한다.
const relFile = `./${relative(appDir, target).replace(/\\/g, '/')}`;
const result = spawnSync(process.execPath, [eslintBin, '--format', 'json', relFile], {
  cwd: appDir,
  encoding: 'utf8',
});

let messages;
try {
  messages = JSON.parse(result.stdout).flatMap((r) => r.messages ?? []);
} catch {
  // JSON이 아니면 eslint 자체가 실패한 것 (설정 오류 등)
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}${result.error?.message ?? ''}`
    .trim().split('\n').slice(-40).join('\n');
  block(`검사 실패 (${where}: eslint ${relFile}). eslint 실행 오류:\n${output}`);
}

// eslint가 원래 무시하는 파일(점 파일, .storybook/, ignorePatterns)의 "File ignored" 경고는 고칠 수 없으므로 뺀다
const problems = messages.filter((m) => !/^File ignored\b/.test(m.message ?? ''));
const errors = problems.filter((m) => m.severity === 2);
const warnings = problems.filter((m) => m.severity === 1);
if (errors.length > 0 || warnings.length > MAX_WARNINGS) {
  const lines = problems.slice(0, 40).map((m) =>
    `  ${m.line ?? 0}:${m.column ?? 0}  ${m.severity === 2 ? 'error' : 'warning'}  ${m.message}  ${m.ruleId ?? ''}`);
  block(`검사 실패 (${where}: eslint ${relFile}) error ${errors.length}, warning ${warnings.length}. 아래를 고친 뒤 계속하세요:\n${lines.join('\n')}`);
}
