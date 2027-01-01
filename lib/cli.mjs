#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { parseArgs } from 'node:util';
import { clients, inferClient } from './client.mjs';
import { locales } from './locales.mjs';
import {
  UsageError, actor, begin, cancel, defaultPersonality, drift, hash, history, index, locked, profiles,
  read, readJson, record, recover, review, saveProfile, settings, timeline, workspace, write, writeJson,
} from './store.mjs';

const markerStart = '<!-- BEGIN AGENTIC AUTHOR -->';
const markerEnd = '<!-- END AGENTIC AUTHOR -->';
const installPath = '.autoria/install.json';
const skillPath = '.agents/skills/autoria-agentica/SKILL.md';
const runtimeFiles = ['cli.mjs', 'client.mjs', 'git.mjs', 'store.mjs', 'locales.mjs', 'skills/en.md', 'skills/es.md'];
let language = locales.en;

function wire(content, selected, remove = false) {
  const newline = content.includes('\r\n') ? '\r\n' : '\n';
  const start = content.indexOf(markerStart);
  const end = content.indexOf(markerEnd);
  if ((start < 0) !== (end < 0) || end < start ||
      content.lastIndexOf(markerStart) !== start || content.lastIndexOf(markerEnd) !== end) {
    throw new UsageError('block');
  }
  const block = [markerStart, ...selected.rule, markerEnd].join(newline);
  if (start < 0) {
    if (remove) return content;
    return content + (content ? (content.endsWith(newline) ? newline : newline + newline) : '') + block + newline;
  }
  const after = end + markerEnd.length;
  return content.slice(0, start) + (remove ? '' : block) + content.slice(after);
}

function install(root, locale, prior) {
  const desired = new Map(runtimeFiles.map(name => ['.autoria/runtime/' + name,
    fs.readFileSync(path.join(import.meta.dirname, name), 'utf8')]));
  desired.set(skillPath, fs.readFileSync(path.join(import.meta.dirname, 'skills', locale + '.md'), 'utf8'));
  const rules = wire(read(root, 'AGENTS.md') || '', locales[locale]);
  const hashes = {};
  for (const [file, content] of desired) {
    const current = read(root, file);
    const expected = hash(content);
    if (current !== null && hash(current) !== expected && hash(current) !== prior?.files?.[file]) {
      throw new UsageError('conflict', file);
    }
    hashes[file] = expected;
  }
  for (const [file, content] of desired) {
    if (read(root, file) !== content) write(root, file, content);
  }
  write(root, 'AGENTS.md', rules);
  writeJson(root, installPath, { schema_version: 1, language: locale, files: hashes });
}

async function questionnaire(reader) {
  const values = {};
  const reference = [];
  for (const [index, [key, choices]] of settings.entries()) {
    const answer = (await reader.question(language.questions[index] + ' [1]: ')).trim() || '1';
    if (!/^[1-3]$/.test(answer) || !choices[Number(answer) - 1]) throw new UsageError('select');
    values[key] = choices[Number(answer) - 1];
    if (index >= 2) reference.push(['IE', 'NS', 'TF', 'JP'][index - 2][Number(answer) - 1]);
  }
  const example = values.workflow === 'exploratorio' ? language.explore : language.example;
  if ((await reader.question(example)).trim().toLowerCase() !== language.yes) return null;
  const suggestion = reference.join('');
  const answer = await reader.question(language.reference + ' ' + suggestion + ' [' + language.yes + '/N]: ');
  if (answer.trim().toLowerCase() === language.yes) values.style_reference = suggestion;
  return values;
}

function initProfile(all, agent, client, name) {
  const bound = all.find(item => client && item.client === client);
  const profile = agent ? all.find(item => item.agent_id === agent) :
    client ? bound : all.find(item => !item.client && name && item.display_name === name);
  if (agent && !profile) throw new UsageError('profile', agent);
  if (profile?.client && client && profile.client !== client ||
      profile && bound && profile.agent_id !== bound.agent_id) throw new UsageError('binding', client);
  return profile;
}

function localDate() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((value, index) => String(value).padStart(index ? 2 : 4, '0'))
    .join('-');
}

function suggestedName(root, client) {
  return [path.basename(root), client === 'antigravity' ? 'agy' : client].filter(Boolean).join('-');
}

function newProfile(all, name, birth, client) {
  if (!name || !birth) throw new UsageError('identity', client || '');
  if (all.some(item => item.display_name === name)) throw new UsageError('conflict', name);
  const date = new Date(birth);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birth) || Number.isNaN(date.valueOf()) ||
      date.toISOString().slice(0, 10) !== birth) throw new UsageError('birth');
  return { agent_id: randomUUID(), display_name: name, birth_date: birth,
    registered_at: new Date().toISOString(), ...(client ? { client } : {}), personality: defaultPersonality };
}

function profileCommand(root, action, options, choice) {
  const { agent, client } = choice;
  if (!action) {
    try {
      return actor(root, agent, client);
    } catch (error) {
      if (error.key !== 'clientProfile') throw error;
      throw new UsageError('clientProfile', language.suggestions(client, suggestedName(root, client), localDate()));
    }
  }
  if (action !== 'register' || !client || options.agent) throw new UsageError('profileRegister');
  const name = options.name?.trim();
  const birth = options['birth-date'];
  if (!name || !birth) throw new UsageError('identity', client);
  return locked(root, () => {
    const all = profiles(root);
    const existing = all.find(item => item.client === client);
    if (existing) {
      if (existing.display_name !== name || existing.birth_date !== birth) {
        throw new UsageError('conflict', existing.agent_id);
      }
      return actor(root, existing.agent_id);
    }
    const profile = newProfile(all, name, birth, client);
    saveProfile(root, profile);
    return actor(root, profile.agent_id);
  });
}

async function init(root, options, locale, prior, choice) {
  const all = profiles(root);
  let { agent, client } = choice;
  let name = options.name?.trim();
  let birth = options['birth-date'];
  let personality = null;
  let profile = initProfile(all, agent, client, name);
  const interactive = process.stdin.isTTY && process.stdout.isTTY;
  if (options.questionnaire && !interactive) throw new UsageError('tty');
  if (interactive && (options.questionnaire || !client && !agent || !profile && (!name || !birth))) {
    const reader = createInterface({ input: process.stdin, output: process.stdout });
    try {
      if (!client && !agent) {
        const answer = (await reader.question(language.clientPrompt)).trim();
        client = clients[Number(answer) - 1];
        if (!/^[12]$/.test(answer)) throw new UsageError('select');
        profile = initProfile(all, agent, client, name);
      }
      if (!profile) {
        const suggestion = suggestedName(root, client);
        if (!name) name = (await reader.question(language.name(suggestion))).trim() || suggestion;
        if (!birth) {
          const today = localDate();
          birth = (await reader.question(language.birth(today))).trim() || today;
        }
      }
      if (options.questionnaire) {
        personality = await questionnaire(reader);
        if (!personality) return;
      }
    } finally {
      reader.close();
    }
  }
  if (!profile && (client || name || !all.length)) {
    profile = newProfile(all, name, birth);
  }
  if (profile && ((birth && birth !== profile.birth_date) || (name && name !== profile.display_name))) {
    throw new UsageError('conflict', profile.agent_id);
  }
  const bindClient = Boolean(profile && client && !profile.client);
  if (bindClient) profile = { ...profile, client };
  return locked(root, () => {
    const current = readJson(root, installPath);
    if (JSON.stringify(current) !== JSON.stringify(prior) ||
        JSON.stringify(profiles(root)) !== JSON.stringify(all)) {
      throw new UsageError('conflict', installPath);
    }
    install(root, locale, current);
    if (profile && (bindClient || personality || !all.some(item => item.agent_id === profile.agent_id))) {
      if (personality) profile.personality = personality;
      saveProfile(root, profile);
    }
    const active = profile ? { agent_id: profile.agent_id, display_name: profile.display_name, client: profile.client || null } : null;
    return { language: locale, skill: skillPath, agents: profiles(root).map(item => item.agent_id), active_agent: active };
  });
}

function doctor(root, state) {
  const errors = [];
  const installed = Object.entries(state.files || {});
  for (const [file, expected] of installed) {
    const current = read(root, file);
    if (current === null || hash(current) !== expected) errors.push(file);
  }
  const rules = read(root, 'AGENTS.md') || '';
  if (wire(rules, locales[state.language]) !== rules) errors.push('AGENTS.md');
  const pending = Object.values(readJson(root, '.autoria/pending.json', {}));
  const unrecorded = drift(root);
  return { ok: !errors.length && !pending.length && !unrecorded.length,
    language: state.language, errors, pending, unrecorded };
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' },
      project: { type: 'string' },
      lang: { type: 'string' },
      name: { type: 'string' },
      'birth-date': { type: 'string' },
      agent: { type: 'string' },
      client: { type: 'string' },
      responsibility: { type: 'string' },
      event: { type: 'string' },
      out: { type: 'string' },
      questionnaire: { type: 'boolean' },
      file: { type: 'string' },
      change: { type: 'string' },
      coauthor: { type: 'string', multiple: true, default: [] },
      note: { type: 'string' },
      verdict: { type: 'string' },
      sha256: { type: 'string' },
    },
  });
  const [command, action] = positionals;
  if (values.lang && !Object.hasOwn(locales, values.lang)) throw new UsageError('language');
  if (values.lang) language = locales[values.lang];
  if ((!command || values.help) && !values.project) {
    try {
      const current = workspace(process.cwd(), null, false);
      if (!values.lang) language = locales[readJson(current, installPath)?.language] || language;
    } catch (error) {
      if (error.key !== 'initialized') throw error;
    }
    console.log(language.usage);
    return;
  }
  const root = workspace(process.cwd(), values.project, command === 'init');
  const state = readJson(root, installPath);
  const locale = values.lang || state?.language || 'en';
  if (!Object.hasOwn(locales, locale)) throw new UsageError('language');
  language = locales[locale];
  if (values.help) {
    console.log(language.usage);
    return;
  }
  if (command !== 'init' && !state) throw new UsageError('initialized');

  const agent = values.agent || process.env.AGENTIC_AUTHOR_AGENT;
  const explicitClient = values.client || process.env.AGENTIC_AUTHOR_CLIENT;
  const client = explicitClient || (agent ? undefined : inferClient());
  if (client && !clients.includes(client)) throw new UsageError('client', client);
  const choice = { agent, client, responsibility: values.responsibility };
  let result;
  switch (command) {
    case 'init': result = await init(root, values, locale, state, choice); break;
    case 'profile': result = profileCommand(root, action, values, choice); break;
    case 'begin': result = begin(root, values.file, choice); break;
    case 'record': result = record(root, values.change, choice, values.coauthor, values.note); break;
    case 'review': result = review(root, values.file, choice, values.sha256, values.verdict, values.note); break;
    case 'history': result = history(root, values.file); break;
    case 'timeline': result = timeline(root, values.file); break;
    case 'recover': result = recover(root, values.event, values.out, values.file); break;
    case 'index': result = index(root); break;
    case 'cancel': result = cancel(root, values.change, choice); break;
    case 'doctor':
      result = doctor(root, state);
      if (!result.ok) process.exitCode = 1;
      break;
    case 'unwire':
      result = locked(root, () => {
        const content = read(root, 'AGENTS.md');
        if (content !== null) write(root, 'AGENTS.md', wire(content, language, true));
        return { wired: false };
      });
      break;
    default:
      console.error(language.usage);
      process.exitCode = 2;
  }
  if (result !== undefined) console.log(JSON.stringify(result, null, 2));
}

main().catch(error => {
  console.error(error instanceof UsageError ?
    [language.errors[error.key], error.message].filter(Boolean).join(' ') : error.message);
  process.exitCode = 1;
});
