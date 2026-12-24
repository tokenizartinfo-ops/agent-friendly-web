import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { calculateReadiness, methodologyCategories } from '../lib/methodology.mjs';
import { runPublicAudit, sanitizeObservation } from '../lib/public-audit.mjs';
import { executePublicMcpTool, readPublicMcpResource } from '../lib/public-mcp.mjs';
import { PUBLIC_SCORE_SCOPE, coverageLabel, paymentContext } from '../lib/public-score-scope.mjs';

const languages = ['es', 'en', 'pt'];
const names = Object.values(methodologyCategories).flatMap(({ checks }) => Object.keys(checks));
function reportWithout(...absent) {
  const evidence = Object.fromEntries(names.map(key => [key, !absent.includes(key)]));
  return {
    target: 'https://example.org', checkedAt: '2026-12-24T00:00:00.000Z',
    evidence, readiness: calculateReadiness(evidence), probes: [{ id: 'home', status: 200, bytes: 120, contentType: 'text/html; charset=utf-8' }],
    scoreScope: { verifiedActions: ['payments'] },
  };
}

test('legacy bands survive, but no combination of signals verifies actions', () => {
  for (const [absent, score, label] of [
    [['payments'], 95, 'AF-5 transaccional'],
    [['ownership', 'sources'], 90, 'AF-5 transaccional'],
    [['openapi', 'mcp', 'skills', 'webmcp', 'payments'], 65, 'AF-3 herramientas'],
    [[], 100, 'AF-5 transaccional'],
    [names, 0, 'AF-0 invisible'],
  ]) {
    const report = sanitizeObservation(reportWithout(...absent));
    assert.equal(report.readiness.score, score);
    assert.equal(report.readiness.level, label);
    assert.deepEqual(report.scoreScope.verifiedActions, []);
    assert.deepEqual(report.scoreScope.notTested, ['tool_execution', 'delegation', 'payments']);
    assert.equal(report.scoreScope.basis, 'public_signals');
    for (const locale of languages) {
      const heading = coverageLabel(label, locale);
      assert.ok(heading.startsWith(label.split(' ')[0] + ' · '));
      assert.doesNotMatch(heading, /transaccional|herramientas|invisible/i);
    }
  }
});

test('each language distinguishes a payment hint, a missing signal and an unreadable homepage', () => {
  for (const [locale, wording] of [['es', /pagos/], ['en', /payment/], ['pt', /pagamento/]]) {
    const missing = reportWithout('payments');
    const positive = reportWithout();
    const unknown = { ...positive, probes: [{ id: 'home', status: 403, bytes: 54 }] };
    const messages = [missing, positive, unknown].map(item => paymentContext(item, locale));
    assert.equal(new Set(messages).size, 3);
    assert.ok(messages.every(Boolean));
    assert.equal(paymentContext({ ...missing, probes: [] }, locale), messages[2]);
    assert.equal(paymentContext({ ...missing, probes: [{ id: 'home', status: 200, bytes: 0 }] }, locale), messages[2]);
    assert.equal(paymentContext({ ...missing, probes: [{ id: 'home', status: 200, bytes: 120, contentType: 'text/plain' }] }, locale), messages[2]);
    assert.match(PUBLIC_SCORE_SCOPE.summary[locale], wording);
    assert.doesNotMatch(coverageLabel('AF-50 anything', locale), /AF-|anything/);
  }
});

test('the actual audit reports scope even when the page mentions a payment and MCP', async t => {
  t.mock.method(globalThis, 'fetch', async url => {
    if (String(url).startsWith('https://cloudflare-dns.com/')) {
      return Response.json({ Answer: [{ type: 1, data: '104.16.132.229' }] });
    }
    return new Response('<p>MCP server and payment request</p>', { headers: { 'content-type': 'text/html' } });
  });
  const report = await runPublicAudit('https://example.org');
  assert.equal(report.evidence.payments, true);
  assert.equal(report.evidence.mcp, true);
  assert.deepEqual(report.scoreScope, PUBLIC_SCORE_SCOPE);
  assert.deepEqual(sanitizeObservation(report).scoreScope, PUBLIC_SCORE_SCOPE);
  const schema = JSON.parse(await readFile('public/openapi.json', 'utf8'))
    .paths['/api/scan'].post.responses['200'].content['application/json'].schema;
  assert.ok(!schema.required.includes('scoreScope'));
  assert.equal(schema.properties.scoreScope.properties.verifiedActions.maxItems, 0);
});

test('the MCP methodology, read-only resource and sanitized audit agree on the scope', async () => {
  const audit = await executePublicMcpTool('audit_public_site', { url: 'https://example.org' }, {
    runPublicAudit: async () => reportWithout('payments'),
  });
  assert.deepEqual(audit.result.report.scoreScope, PUBLIC_SCORE_SCOPE);
  assert.equal(audit.result.report.readiness.categories.tools.status, 'verified');
  const resource = await readPublicMcpResource('afw://methodology/v1');
  assert.deepEqual(resource.data.scoreScope, PUBLIC_SCORE_SCOPE);
  for (const section of ['overview', 'levels', 'limits', 'categories', 'roadmap']) {
    const result = await executePublicMcpTool('get_afw_methodology', { section });
    assert.deepEqual(result.result.scoreScope, PUBLIC_SCORE_SCOPE);
    if (section === 'levels') assert.equal(result.result.levels[5].label, 'transaccional');
  }
});
