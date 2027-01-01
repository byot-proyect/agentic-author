import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { clients } from './client.mjs';
import { gitBytes, gitVersion } from './git.mjs';

export class UsageError extends Error {
  constructor(key, detail = '') {
    super(detail);
    this.key = key;
  }
}

export const settings = [
  ['tone', ['serio_natural', 'formal', 'cercano']],
  ['detail', ['breve', 'equilibrado', 'tecnico']],
  ['updates', ['hitos', 'frecuentes']],
  ['focus', ['sistema', 'concreto']],
  ['decision_lens', ['evidencia', 'personas']],
  ['workflow', ['estructurado', 'exploratorio']],
];

export const defaultPersonality = Object.fromEntries(settings.map(([key, values]) => [key, values[0]]));

export function workspace(from, explicit, init) {
  let root = fs.realpathSync(explicit || from);
  if (explicit || init) return root;
  while (!fs.existsSync(path.join(root, '.autoria', 'install.json'))) {
    const parent = path.dirname(root);
    if (parent === root) throw new UsageError('initialized');
    root = parent;
  }
  return root;
}

function safePath(root, filename, internal) {
  if (!filename) throw new UsageError('path');
  const absolute = path.resolve(root, filename);
  const relative = path.relative(root, absolute);
  const parts = relative.split(path.sep);
  if (!relative || parts[0] === '..' || path.isAbsolute(relative) ||
      (!internal && ['.autoria', '.git'].includes(parts[0]))) {
    throw new UsageError('path', filename);
  }
  let current = root;
  for (const [index, part] of parts.entries()) {
    current = path.join(current, part);
    const info = fs.lstatSync(current, { throwIfNoEntry: false });
    if (!info) continue;
    const expected = index === parts.length - 1 ? info.isFile() : info.isDirectory();
    if (!expected) throw new UsageError('path', filename);
  }
  return absolute;
}

export function read(root, filename) {
  const absolute = safePath(root, filename, true);
  try {
    return fs.readFileSync(absolute, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

export function write(root, filename, content) {
  const absolute = safePath(root, filename, true);
  fs.mkdirSync(path.dirname(absolute), { recursive: true });
  const temp = path.join(path.dirname(absolute), '.' + randomUUID() + '.tmp');
  try {
    fs.writeFileSync(temp, content, { flag: 'wx', flush: true });
    fs.renameSync(temp, absolute);
  } finally {
    fs.rmSync(temp, { force: true });
  }
}

export function hash(data) {
  return createHash('sha256').update(data).digest('hex');
}

function fileVersion(root, filename) {
  const absolute = safePath(root, filename, false);
  let sha256 = null;
  try {
    const fd = fs.openSync(absolute, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
    try {
      const digest = createHash('sha256');
      const buffer = Buffer.alloc(64 * 1024);
      for (let count; (count = fs.readSync(fd, buffer)) > 0;) digest.update(buffer.subarray(0, count));
      sha256 = digest.digest('hex');
    } finally {
      fs.closeSync(fd);
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  return { path: path.relative(root, absolute).split(path.sep).join('/'), sha256 };
}

export function readJson(root, file, fallback = null) {
  const content = read(root, file);
  return content === null ? fallback : JSON.parse(content);
}

export function writeJson(root, file, value) {
  write(root, file, JSON.stringify(value, null, 2) + '\n');
}

export function locked(root, operation) {
  const lock = safePath(root, '.autoria/registry.lock/owner.json', true);
  const directory = path.dirname(lock);
  fs.mkdirSync(path.dirname(directory), { recursive: true });
  try {
    fs.mkdirSync(directory);
  } catch (error) {
    if (error.code === 'EEXIST') throw new UsageError('busy', directory);
    throw error;
  }
  try {
    writeJson(root, '.autoria/registry.lock/owner.json', { pid: process.pid, started_at: new Date().toISOString() });
    return operation();
  } finally {
    fs.rmSync(lock, { force: true });
    fs.rmdirSync(directory);
  }
}

function parseProfile(content) {
  const data = { personality: {} };
  let section = data;
  for (const line of content.split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    if (line.trim() === '[personality]') {
      section = data.personality;
      continue;
    }
    const match = line.match(/^\s*([a-z_]+)\s*=\s*(.*)$/);
    if (!match) throw new UsageError('profile');
    if (match[1] === 'birth_date' && /^\d{4}-\d{2}-\d{2}$/.test(match[2])) {
      section[match[1]] = match[2];
    } else {
      section[match[1]] = JSON.parse(match[2]);
    }
  }
  for (const [key, allowed] of settings) {
    const value = data.personality[key];
    if (value !== undefined && !allowed.includes(value)) throw new UsageError('profile', key);
  }
  return data;
}

export function profiles(root) {
  const directory = path.dirname(safePath(root, '.autoria/agentes/profile.toml', true));
  if (!fs.existsSync(directory)) return [];
  const all = fs.readdirSync(directory)
    .filter(name => /^[a-f0-9-]{36}\.toml$/.test(name))
    .map(name => {
      const profile = parseProfile(read(root, '.autoria/agentes/' + name));
      if (profile.agent_id + '.toml' !== name) throw new UsageError('profile', name);
      return profile;
    });
  const bound = all.filter(profile => profile.client).map(profile => profile.client);
  if (new Set(bound).size !== bound.length || bound.some(client => !clients.includes(client))) {
    throw new UsageError('binding');
  }
  return all;
}

export function saveProfile(root, profile) {
  const { personality, ...identity } = profile;
  const lines = Object.entries(identity).map(([key, value]) => key + ' = ' + JSON.stringify(value));
  lines.push('', '[personality]', 'schema_version = 1');
  for (const [key, value] of Object.entries(personality)) {
    if (key !== 'schema_version') lines.push(key + ' = ' + JSON.stringify(value));
  }
  write(root, '.autoria/agentes/' + profile.agent_id + '.toml', lines.join('\n') + '\n');
}

export function actor(root, id, client) {
  const all = profiles(root);
  let profile;
  if (id) {
    profile = all.find(item => item.agent_id === id);
  } else if (client) {
    profile = all.find(item => item.client === client);
  } else if (all.length === 1 && !all[0].client) {
    profile = all[0];
  }
  if (id && client && profile && profile.client !== client) {
    throw new UsageError('binding', client);
  }
  if (!profile && client && !id) throw new UsageError('clientProfile', client);
  if (!profile) throw new UsageError('profile', all.map(item => item.display_name + ' (' + item.agent_id + ')').join(', '));
  return { ...profile, personality: { ...defaultPersonality, ...profile.personality } };
}

function changeActor(root, recordedId, choice) {
  const profile = actor(root, recordedId);
  if (choice.client || choice.agent || profile.client) {
    const selected = actor(root, choice.agent, choice.client);
    if (selected.agent_id !== recordedId) throw new UsageError('profile');
  }
  return profile;
}

function attribution(profile, responsibility) {
  return { agent_id: profile.agent_id, agent_name: profile.display_name,
    client: profile.client || null, responsibility: responsibility || null };
}


function ledger(root) {
  return (read(root, '.autoria/eventos.jsonl') || '').split('\n').filter(Boolean).map(line => JSON.parse(line));
}

function append(root, rows) {
  fs.appendFileSync(safePath(root, '.autoria/eventos.jsonl', true),
    rows.map(row => JSON.stringify(row)).join('\n') + '\n', { flush: true });
}

function lastVersion(events, file) {
  return events.findLast(event => event.path === file && event.action !== 'review') || null;
}

function event(fields) {
  return { schema_version: 1, event_id: randomUUID(), timestamp: new Date().toISOString(), ...fields };
}

export function begin(root, file, choice) {
  return locked(root, () => {
    const profile = actor(root, choice.agent, choice.client);
    const version = fileVersion(root, file);
    const pending = readJson(root, '.autoria/pending.json', {});
    if (Object.values(pending).some(change => change.path === version.path)) throw new UsageError('pending', version.path);
    const change = { id: randomUUID(), ...attribution(profile, choice.responsibility),
      path: version.path, started_at: new Date().toISOString(), before_sha256: version.sha256,
      before_git: gitVersion(root, version.path, version.sha256) };
    pending[change.id] = change;
    writeJson(root, '.autoria/pending.json', pending);
    return change;
  });
}

export function record(root, id, choice, coauthors, note) {
  return locked(root, () => {
    const events = ledger(root);
    const pending = readJson(root, '.autoria/pending.json', {});
    const change = Object.hasOwn(pending, id) ? pending[id] : null;
    const previous = events.find(item => item.change_id === id && id);
    if (previous) {
      changeActor(root, previous.agent_id, choice);
      delete pending[id];
      writeJson(root, '.autoria/pending.json', pending);
      return previous;
    }
    if (!change) throw new UsageError('change');
    const profile = changeActor(root, change.agent_id, choice);
    const version = fileVersion(root, change.path);
    if (!version.sha256) throw new UsageError('missing', change.path);
    if (version.sha256 === change.before_sha256) throw new UsageError('unchanged');
    const coauthorIds = [...new Set(coauthors)].filter(id => id !== profile.agent_id);
    for (const id of coauthorIds) actor(root, id);

    const tracked = lastVersion(events, change.path);
    const fileId = tracked?.file_id || randomUUID();
    const rows = [];
    if (change.before_sha256 !== (tracked?.after_sha256 || null)) {
      rows.push(event({ file_id: fileId, path: change.path, action: 'observed', agent_id: null,
        before_sha256: tracked?.after_sha256 || null, after_sha256: change.before_sha256 }));
    }
    const receipt = event({
      file_id: fileId, path: change.path, action: change.before_sha256 ? 'edit' : 'create',
      ...attribution(profile, choice.responsibility || change.responsibility),
      change_id: change.id, coauthor_ids: coauthorIds, started_at: change.started_at || null,
      before_sha256: change.before_sha256, after_sha256: version.sha256,
      before_git: change.before_git || null, note: note || '',
    });
    append(root, [...rows, receipt]);
    delete pending[id];
    writeJson(root, '.autoria/pending.json', pending);
    return receipt;
  });
}

export function review(root, file, choice, sha256, verdict, note) {
  return locked(root, () => {
    const profile = actor(root, choice.agent, choice.client);
    const version = fileVersion(root, file);
    const last = lastVersion(ledger(root), version.path);
    if (!sha256 || !last || last.after_sha256 !== sha256 || version.sha256 !== sha256) {
      throw new UsageError('hash', version.path);
    }
    if (!['approved', 'changes-requested', 'commented'].includes(verdict)) throw new UsageError('verdict');
    const receipt = event({ file_id: last.file_id, path: version.path, action: 'review',
      ...attribution(profile, choice.responsibility), reviewed_sha256: sha256, verdict, note: note || '' });
    append(root, [receipt]);
    return receipt;
  });
}

export function history(root, file) {
  const rows = ledger(root);
  if (!file) return rows;
  const version = fileVersion(root, file);
  return rows.filter(row => row.path === version.path);
}

export function timeline(root, file) {
  const names = new Map(profiles(root).map(profile => [profile.agent_id, profile]));
  return history(root, file).map(row => ({
    ...row,
    agent_name: row.agent_name || names.get(row.agent_id)?.display_name || null,
    client: row.client ?? null,
    responsibility: row.responsibility ?? null,
    before_git: row.before_git ?? null,
  }));
}

export function recover(root, id, output) {
  const row = ledger(root).find(item => item.event_id === id);
  if (!row) throw new UsageError('event');
  safePath(root, row.path, false);
  const bytes = gitBytes(root, row.path, row.before_git, row.before_sha256);
  if (!bytes) throw new UsageError('recovery', id);
  const exactOutput = safePath(root, output, false);
  if (exactOutput === path.resolve(root, row.path)) throw new UsageError('conflict', output);
  try {
    fs.writeFileSync(exactOutput, bytes, { flag: 'wx', flush: true });
  } catch (error) {
    if (error.code === 'EEXIST') throw new UsageError('conflict', output);
    throw error;
  }
  return { path: path.relative(root, exactOutput), sha256: row.before_sha256, git: row.before_git };
}

export function cancel(root, id, choice) {
  return locked(root, () => {
    const pending = readJson(root, '.autoria/pending.json', {});
    const change = Object.hasOwn(pending, id) ? pending[id] : null;
    if (!change) throw new UsageError('change');
    changeActor(root, change.agent_id, choice);
    if (fileVersion(root, change.path).sha256 !== change.before_sha256) {
      throw new UsageError('conflict', change.path);
    }
    delete pending[id];
    writeJson(root, '.autoria/pending.json', pending);
    return { cancelled: id };
  });
}

export function index(root) {
  const files = new Map();
  for (const event of ledger(root)) {
    if (!files.has(event.file_id)) {
      files.set(event.file_id, { file_id: event.file_id, path: event.path, original_author_id: null,
        contributor_ids: new Set(), review_events: [], current_sha256: null });
    }
    const item = files.get(event.file_id);
    if (event.action === 'review') {
      item.review_events.push({
        event_id: event.event_id, agent_id: event.agent_id, reviewed_sha256: event.reviewed_sha256,
        verdict: event.verdict,
      });
      continue;
    }
    if (event.action === 'create' && !item.original_author_id) item.original_author_id = event.agent_id;
    for (const contributor of [event.agent_id, ...(event.coauthor_ids || [])]) {
      if (contributor) item.contributor_ids.add(contributor);
    }
    item.current_sha256 = event.after_sha256;
  }
  return [...files.values()].map(item => ({ ...item, contributor_ids: [...item.contributor_ids] }));
}

export function drift(root) {
  return index(root).flatMap(item => {
    const observed = fileVersion(root, item.path).sha256;
    return observed === item.current_sha256 ? [] :
      [{ path: item.path, recorded_sha256: item.current_sha256, observed_sha256: observed }];
  });
}
