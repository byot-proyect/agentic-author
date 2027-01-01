import fs from 'node:fs';
import path from 'node:path';

export const clients = ['codex', 'antigravity'];

export function inferClient() {
  if (process.platform === 'linux') {
    for (let pid = process.ppid; pid > 1;) {
      try {
        const executable = path.basename(fs.readlinkSync('/proc/' + pid + '/exe')).toLowerCase();
        if (executable === 'codex' || /^codex-(?:x86_64|aarch64)-/.test(executable)) return 'codex';
        if (executable === 'agy' || executable === 'antigravity') return 'antigravity';
      } catch (error) {
        if (!['ENOENT', 'EACCES', 'EPERM'].includes(error.code)) throw error;
      }
      try {
        const stat = fs.readFileSync('/proc/' + pid + '/stat', 'utf8');
        const parent = Number(stat.slice(stat.lastIndexOf(')') + 1).trim().split(/\s+/)[1]);
        if (!Number.isInteger(parent) || parent === pid) break;
        pid = parent;
      } catch (error) {
        if (!['ENOENT', 'EACCES', 'EPERM'].includes(error.code)) throw error;
        break;
      }
    }
  }
  return process.env.CODEX_THREAD_ID ? 'codex' : undefined;
}
