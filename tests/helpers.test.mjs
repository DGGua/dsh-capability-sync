import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const window = {};
let loaded;
window.__ModuleLoader__ = { load(mod) { loaded = mod; } };
const requireStub = () => ({ createElement: () => ({}) });
const source = readFileSync(fileURLToPath(new URL('../client.js', import.meta.url)), 'utf8');
new Function('window', 'require', source)(window, requireStub);
const H = loaded.factory(requireStub).helpers;

const DEV = {
  xai: { models: { 'grok-4.7': { name: 'Grok 4.7', reasoning: true, modalities: { input: ['text', 'image', 'pdf'] }, reasoning_options: [{ type: 'effort', values: ['low', 'medium', 'high', 'xhigh'] }] } } },
  anthropic: { models: { 'claude-opus-5-5': { name: 'Claude Opus 5.5', reasoning: true, modalities: { input: ['text', 'image'] }, reasoning_options: [{ type: 'effort', values: ['low', 'medium', 'high', 'xhigh', 'max'] }] } } },
  'imageless-model': { models: { 'legacy-text': { name: 'Legacy', reasoning: false, modalities: { input: ['text'] } } } },
  zhipuai: { models: { 'glm-5.3': { name: 'GLM-5.3', reasoning: true, modalities: { input: ['text'] }, reasoning_options: [{ type: 'effort', values: ['low', 'high', 'max'] }] } } },
};
const INDEX = H.buildDevIndex(DEV);

test('buildDevIndex filters modalities to text/image and builds the dash-normalized index', () => {
  const entry = INDEX.byProvider.xai.models['grok-4.7'];
  assert.deepEqual(entry.input, ['text', 'image']);
  assert.equal(INDEX.byProvider.xai.byNorm['grok-4-7'], 'grok-4.7');
});

test('idCandidates strips @suffixes, dates, :free, latest and slash prefixes', () => {
  assert.deepEqual(H.idCandidates('cursor/grok-4.7@1m'), ['cursor/grok-4.7', 'cursor/grok-4-7', 'grok-4.7', 'grok-4-7']);
  assert.ok(H.idCandidates('model-20251101').includes('model'));
  assert.ok(H.idCandidates('model:free').includes('model'));
  assert.ok(H.idCandidates('model-latest').includes('model'));
});

test('matchDevModel resolves gateway ids via dash normalization and family hints', () => {
  assert.equal(H.matchDevModel('cursor', 'grok-4-7@256k', INDEX).providerId, 'xai');
  assert.equal(H.matchDevModel('anywhere', 'claude-opus-5-5@300k', INDEX).providerId, 'anthropic');
});

test('matchDevModel returns null for unknown ids', () => {
  assert.equal(H.matchDevModel('cursor', 'totally-unknown@1m', INDEX), null);
});

test('suggestEfforts produces legal reasoningEfforts declarations', () => {
  const entry = INDEX.byProvider.xai.models['grok-4.7'];
  const suggestion = H.suggestEfforts(entry);
  assert.equal(suggestion.value.off, null);
  assert.deepEqual(suggestion.levels, ['low', 'medium', 'high', 'xhigh']);
  for (const [level, wire] of Object.entries(suggestion.value)) {
    if (level === 'off') continue;
    assert.equal(typeof wire, 'string');
    assert.ok(wire.length > 0);
  }
  const nonReasoning = H.suggestEfforts(INDEX.byProvider['imageless-model'].models['legacy-text']);
  assert.equal(nonReasoning.value, false);
});

test('locateDeclared prefers the models list and marks declared routes without the id', () => {
  const profile = { models: [{ id: 'cursor/grok-4.7@256k', input: [] }] };
  const hit = H.locateDeclared(profile, 'cursor/grok-4.7@256k');
  assert.equal(hit.kind, 'models');
  assert.deepEqual(hit.entry.input, []);
  assert.equal(H.locateDeclared(profile, 'other/model').kind, 'declared');
  const overrides = H.locateDeclared({ modelOverrides: { 'a/b': {} } }, 'a/b');
  assert.equal(overrides.kind, 'override');
  assert.equal(H.locateDeclared({}, 'a/b').kind, 'inherit');
});

test('rowStateOf compares declared values order-insensitively', () => {
  const suggestion = { value: { off: null, low: 'low', high: 'high' }, levels: ['low', 'high'] };
  const reordered = { high: 'high', off: null, low: 'low' };
  assert.equal(H.rowStateOf({ kind: 'override', value: reordered }, { providerId: 'xai' }, suggestion, { reasoning: true }), 'matched');
  assert.equal(H.rowStateOf({ kind: 'override', value: { off: null, low: 'low' } }, { providerId: 'xai' }, suggestion, { reasoning: true }), 'differs');
});

test('buildOps writes the models list entry with reasoningEfforts and input, keeping other fields', () => {
  const profile = { models: [{ id: 'a', models: 1 }, { id: 'cursor/grok-4.7@256k', input: [], baseURL: 'http://x' }] };
  const loc = H.locateDeclared(profile, 'cursor/grok-4.7@256k');
  const ops = H.buildOps(profile, ['providers', 'magpie'], 'cursor/grok-4.7@256k', loc, { value: { off: null, low: 'low' } }, ['text', 'image']);
  assert.equal(ops.length, 1);
  assert.deepEqual(ops[0].path, ['providers', 'magpie', 'models']);
  const entry = ops[0].value.find((m) => m.id === 'cursor/grok-4.7@256k');
  assert.deepEqual(entry.input, ['text', 'image']);
  assert.deepEqual(entry.reasoningEfforts, { off: null, low: 'low' });
  assert.equal(entry.baseURL, 'http://x');
  assert.equal(ops[0].value.length, 2);
});

test('buildOps never emits modelOverrides beside a declared models list', () => {
  const profile = { models: [{ id: 'a' }] };
  assert.equal(H.buildOps(profile, ['providers', 'p'], 'b', { kind: 'inherit' }, { value: false }, null), null);
  assert.equal(H.buildOps(profile, ['providers', 'p'], 'b', { kind: 'override' }, { value: false }, null), null);
});

test('buildOps emits split override ops for catalog routes', () => {
  const ops = H.buildOps({}, ['providers', 'p'], 'm', { kind: 'inherit' }, { value: false }, ['text', 'image']);
  assert.deepEqual(ops.map((op) => op.path.join('.')), [
    'providers.p.modelOverrides.m.reasoningEfforts',
    'providers.p.modelOverrides.m.input',
  ]);
});

test('buildRows marks vision gaps as matchable and keeps already-aligned rows matched', () => {
  const catalog = { groups: [{ id: 'magpie', models: [
    { id: 'cursor/grok-4.7@256k' },
    { id: 'zhipu/glm-5.3', reasoning: { efforts: [{ id: 'low' }, { id: 'high' }, { id: 'max' }] } },
  ] }], failures: [] };
  const profile = { models: [
    { id: 'cursor/grok-4.7@256k', input: [] },
    { id: 'zhipu/glm-5.3', input: ['text', 'image'], reasoningEfforts: { off: null, low: 'low', high: 'high', max: 'max' } },
  ] };
  const routes = H.buildRows(catalog, () => ({ profile, allowed: null, unsupported: null }), INDEX, 'note');
  const rows = routes[0].models;
  assert.equal(rows[0].state, 'differs');
  assert.deepEqual(rows[0].inputSuggestion, ['text', 'image']);
  assert.equal(rows[1].state, 'matched');
  assert.equal(rows[1].inputSuggestion, null);
});
