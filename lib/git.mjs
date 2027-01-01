import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function run(directory, ...args) {
  const result = spawnSync('git', ['--no-optional-locks', '-C', directory, ...args], {
    maxBuffer: 64 * 1024 * 1024,
    timeout: 5000,
  });
  return result.status === 0 ? result.stdout : null;
}

function sha256(content) {
  return createHash('sha256').update(content).digest('hex');
}

function repoPath(root, file) {
  const absolute = path.resolve(root, file);
  let directory = path.dirname(absolute);
  while (!fs.existsSync(directory) && directory !== root) directory = path.dirname(directory);
  const repository = run(directory, 'rev-parse', '--show-toplevel')?.toString().trim();
  if (!repository) return null;
  const relative = path.relative(fs.realpathSync(repository), absolute);
  if (!relative || relative.split(path.sep)[0] === '..' || path.isAbsolute(relative)) return null;
  return { directory, path: relative.split(path.sep).join('/') };
}

export function gitVersion(root, file, expected) {
  if (!expected) return null;
  const location = repoPath(root, file);
  if (!location) return null;
  const commit = run(location.directory, 'rev-parse', '--verify', 'HEAD')?.toString().trim();
  if (!commit) return null;
  const content = run(location.directory, 'cat-file', 'blob', commit + ':' + location.path);
  return content && sha256(content) === expected ? { commit, path: location.path } : null;
}

export function gitBytes(root, file, reference, expected) {
  if (!reference || !expected || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(reference.commit)) return null;
  const location = repoPath(root, file);
  if (!location || reference.path !== location.path) return null;
  const content = run(location.directory, 'cat-file', 'blob', reference.commit + ':' + reference.path);
  return content && sha256(content) === expected ? content : null;
}
