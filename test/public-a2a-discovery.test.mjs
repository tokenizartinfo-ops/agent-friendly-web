import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { diagnosticAgentCard } from '../lib/public-a2a-card.mjs';
import { GET } from '../app/api-catalog/route.ts';

test('API catalog links the actual public A2A Agent Card without offering private delegation', async () => {
  const response = await GET();
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^application\/linkset\+json/);
  const catalog = await response.json();
  const origin = 'https://agentfriendlyweb.dev';
  assert.equal(catalog.linkset[0].anchor, origin);
  const items = catalog.linkset[0].item;
  const a2a = items.filter(item => item.href === origin + '/.well-known/agent-card.json');
  assert.equal(a2a.length, 1, 'the deployed A2A Agent Card must be discoverable exactly once');
  assert.equal(a2a[0].type, 'application/json');
  assert.match(a2a[0].title, /A2A public read-only diagnostic/);
  assert.doesNotMatch(a2a[0].title, /private|payment|autonomous|supervision/i);
  assert.ok(items.some(item => item.href === origin + '/.well-known/mcp/server-card.json'));
  assert.ok(items.some(item => item.href === origin + '/.well-known/agent-friendly-cli.json'));
});

const manifest = async path => JSON.parse(await readFile('public/' + path, 'utf8'));

test('both discovery indexes and LLM guides point to the separate read-only A2A diagnostic', async () => {
  const card = diagnosticAgentCard();
  const path = '/.well-known/agent-card.json';
  const url = card.provider.url + path;
  const { capabilities } = await manifest('.well-known/agent-readiness.json');
  assert.equal(capabilities.a2a.status, 'deployed');
  assert.equal(capabilities.a2a.access, 'public-read-only');
  assert.ok(capabilities.a2a.resources.includes(path));
  assert.ok(capabilities.a2a.resources.includes(card.supportedInterfaces[0].url));
  for (const alias of ['ard', 'ai-catalog']) {
    const { entries } = await manifest('.well-known/' + alias + '.json');
    const links = entries.filter(entry => entry.url === url);
    assert.equal(links.length, 1);
    assert.equal(links[0].type, 'application/json');
    assert.match(links[0].description, /read-only/i);
  }
  for (const guide of ['llms.txt', 'llms-full.txt']) {
    const doc = await readFile('public/' + guide, 'utf8');
    assert.ok(doc.includes(url), guide);
    assert.match(doc, /A2A public read-only diagnostic/i);
    assert.doesNotMatch(doc, /A2A remains planned|A2A, WebMCP and x402 are not production|No OAuth resource, A2A service/i);
  }
});

test('the audit skill gives matching MCP and HTTPS examples with an exact content digest', async () => {
  const { skills } = await manifest('.well-known/agent-skills/index.json');
  const entry = skills.find(skill => skill.name === 'agent-friendly-web-audit');
  const mcp = await manifest('.well-known/mcp/server-card.json');
  const api = await manifest('openapi.json');
  const origin = api.servers[0].url;
  const path = '/skills/agent-friendly-web-audit/SKILL.md';
  assert.equal(entry.location, origin + path);
  const skill = (await readFile('public' + path, 'utf8')).replaceAll('\r\n', '\n');
  assert.equal(createHash('sha256').update(skill).digest('hex').toUpperCase(), entry.sha256);
  assert.ok(skill.includes(mcp.endpoint.url));
  assert.ok(skill.includes('POST ' + origin + '/api/scan'));
  const examples = [...skill.matchAll(/```json\n([\s\S]+?)\n```/g)].map(match => JSON.parse(match[1]));
  assert.equal(examples.length, 2);
  const [call, body] = examples;
  assert.equal(call.method, 'tools/call');
  assert.equal(call.params.name, 'audit_public_site');
  assert.ok(mcp.tools.some(tool => tool.name === call.params.name && tool.read_only === true));
  assert.deepEqual(call.params.arguments, body);
  const schema = api.paths['/api/scan'].post.requestBody.content['application/json'].schema;
  assert.deepEqual(Object.keys(body), schema.required);
  assert.equal(body.url, 'https://example.org');
});
