import { copilotCue } from '../lib/copilot-field-guidance.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { planCopilotNextTurn as plan } from '../lib/copilot-next-turn.mjs';
import { emptyCopilotSession, reviewCopilotSession, visibleSessionResult } from '../lib/copilot-session.mjs';
import { validateCopilotWorkingDraft } from '../lib/copilot-working-draft.mjs';

const draft = Object.freeze({ goals: ['content'], organization: 'Taller Norte', languages: ['es', 'pt'] });
const result = (...suggestions) => ({ blocked: false, suggestions });
const cited = (field, value) => ({ field, value, sourceExcerpt: 'Taller Sur' });

test('deferring an owner conflict survives save and resume without accepting or discarding the proposal', () => {
  const state = { ...emptyCopilotSession(), basedOnRevision: 6, deferred: ['organization'],
    pending: { suggestions: [cited('organization', 'Taller Sur')], goalGuidance: null } };
  const input = { session: state, text: 'Nuestro proyecto se llama Taller Sur.', revision: 1,
    locale: 'es', mutationKey: '8b6296d4-ff88-4d34-830e-90757b4f0e33' };
  const saved = validateCopilotWorkingDraft(input);
  assert.equal(saved.ok, true);
  const restored = reviewCopilotSession(JSON.parse(JSON.stringify(saved.session)), saved.text);
  const pending = visibleSessionResult(restored, draft);
  assert.equal(plan(draft, pending, restored.deferred).field, 'website');
  const resumed = plan(draft, pending, [], { revision: 7 });
  assert.deepEqual([resumed.kind, resumed.field, resumed.basedOnRevision], ['clarify','organization',7]);
  assert.equal(draft.organization, 'Taller Norte');
  assert.deepEqual(restored.decisions, []);
  const discarded = { ...restored, decisions: [{ field: 'organization', choice: 'discarded' }] };
  assert.equal(visibleSessionResult(discarded, draft), null);
});

test('deferred evidence stays pending across new suggestions and can be resumed', () => {
  const proposal = result(cited('website', 'https://example.org'));
  assert.equal(plan(draft, proposal, ['website']).field, 'audience');
  assert.equal(plan(draft, proposal, []).kind, 'review');
  assert.equal(plan(draft, proposal, [], { recovery: 'save' }).kind, 'recover');
});

test('a reordered set of languages or blank evidence does not create an artificial conflict', () => {
  for (const proposal of [cited('languages', ['pt','es']), cited('languages', ['es','pt','pt']),
    cited('languages', [' ']), cited('organization', '  '), cited('organization', undefined)]) {
    assert.equal(plan(draft, result(proposal)).field, 'website');
  }
  assert.equal(plan(draft, result(cited('languages', ['es']))).kind, 'clarify');
});

test('social-only intake can finish its orientation with unknown responsibility without inventing a domain', () => {
  const social = { ...draft, audience: 'Vecinos', contentSources: ['services'], control: 'unknown' };
  assert.equal(plan(social, null, ['website']).field, 'control');
  assert.equal(plan(social, null, ['website','control']).actionId, 'review_scope');
  assert.equal(plan(social).field, 'website');
  assert.equal(social.website, undefined);
});

test('one localized explanation per field and one scoped recommendation without private input', () => {
  for (const field of ['goals','organization','website','audience','languages','cms','hosting','contentSources','control']) {
    const cues = ['es','en','pt'].map(locale => copilotCue('ask', field, [], locale));
    assert.equal(new Set(cues).size, 3);
    assert.ok(cues.every(text => text.length > 15 && text.length <= 180));
  }
  for (const locale of ['es','en','pt']) {
    const goals = ['discovery','content','tools','actions','payments'];
    const cues = goals.map(goal => copilotCue('summary', '', [goal], locale));
    assert.equal(new Set(cues).size, 5);
    assert.equal(copilotCue('summary', '', goals, locale), cues.at(-1));
    assert.equal(copilotCue('summary', '', goals.reverse(), locale), cues[4]);
    assert.equal(copilotCue('summary', '', ['PRIVATE_DATA'], locale), copilotCue('summary', '', [], locale));
    for (const kind of ['review','clarify','recover']) assert.equal(copilotCue(kind, 'website', goals, locale), '');
    assert.equal(copilotCue('ask', 'constructor', [], locale), '');
  }
  assert.match(copilotCue('summary', '', ['payments'], 'es'), /no autoriza pagos/);
});

test('new site with a later transactional goal does not need a fictitious host to review the scope', () => {
  const project = { ...draft, audience: 'Vecinos', goals: ['payments'], contentSources: ['services'], control: 'provider' };
  assert.equal(plan(project, null, ['website']).actionId, 'review_scope');
  assert.equal(plan({ ...project, website: 'https://example.org' }, null, ['website']).field, 'cms');
});

test('the actual defer handler keeps the quote and drops previews and old selections before resume', async () => {
  const { readFile } = await import('node:fs/promises');
  const ts = (await import('typescript')).default;
  const vm = await import('node:vm');
  const code = await readFile('app/components/intake-intelligent-copilot.tsx', 'utf8');
  const source = ts.createSourceFile('copilot.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let handler;
  function visit(node) {
    if (ts.isFunctionDeclaration(node) && node.name?.text === 'deferTurn') handler = node;
    ts.forEachChild(node, visit);
  }
  visit(source);
  assert.ok(handler);
  assert.match(code, /onClick=\{deferTurn\}/);
  const pending = { suggestions: [cited('organization','Taller Sur')], goalGuidance: null };
  let current = { ...emptyCopilotSession(), pending };
  let changes = ['old'], selection = ['organization'];
  const callback = vm.runInNewContext('(' + handler.getText(source) + ')', {
    nextTurnField: 'organization',
    setSession: update => { current = update(current); },
    setChanges: value => { changes = value; },
    setSelected: value => { selection = value; },
  });
  callback();
  callback();
  assert.equal(changes, null);
  assert.equal(selection.length, 0);
  assert.equal(current.pending, pending);
  assert.deepEqual([...current.deferred], ['organization']);
  assert.deepEqual(current.decisions, []);
});
