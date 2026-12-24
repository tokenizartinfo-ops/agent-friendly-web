import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { MATURITY_STAGES } from '../lib/maturity-copy.mjs';
import { SITE_DESIGN_COPY } from '../lib/site-design-copy.mjs';
import {
  SITE_DESIGN_ANCHOR, SITE_DESIGN_TEMPLATES, clearSiteDesignHandoff, normalizeSiteDesign,
  readSiteDesignHandoff, saveSiteDesignHandoff,
} from '../lib/site-design.mjs';
import { localizedPath } from '../lib/site-i18n.mjs';

test('the same-tab handoff carries only enum choices, expires and can be consumed', () => {
  const data = new Map();
  const storage = {
    getItem: key => data.get(key),
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  };
  const design = { template: 'catalog', palette: 'clay', type: 'serif' };
  const now = 2000;
  assert.equal(saveSiteDesignHandoff(storage, { ...design, name: 'Not part of the handoff' }, now), false);
  assert.equal(data.size, 0);
  assert.equal(saveSiteDesignHandoff(storage, design, now), true);
  assert.deepEqual(JSON.parse([...data.values()][0]), { design, createdAt: now });
  assert.deepEqual(readSiteDesignHandoff(storage, now + 1000), design);
  assert.equal(readSiteDesignHandoff(storage, now - 1), null);
  assert.equal(readSiteDesignHandoff(storage, now + 30 * 60_000 + 1), null);
  assert.deepEqual(readSiteDesignHandoff(storage, now), design);
  clearSiteDesignHandoff(storage);
  assert.equal(readSiteDesignHandoff(storage, now), null);
});

test('every template has artwork, localized preview copy and a path from the assistant', async () => {
  for (const [name, template] of Object.entries(SITE_DESIGN_TEMPLATES)) {
    assert.deepEqual(normalizeSiteDesign(template), template);
    const svg = await readFile(new URL('../public/images/site-design/' + name + '.svg', import.meta.url), 'utf8');
    assert.match(svg, /width="440" height="280" viewBox="0 0 440 280"/);
    assert.doesNotMatch(svg, /\b(?:href|src)=|<script\b/);
  }

  for (const [locale, copy] of Object.entries(SITE_DESIGN_COPY)) {
    assert.deepEqual(Object.keys(copy.templates), Object.keys(SITE_DESIGN_TEMPLATES));
    assert.equal(copy.layers.length, MATURITY_STAGES[locale].length - 1);
  }
  assert.deepEqual(['es', 'en', 'pt'].map(locale => localizedPath('assistant', locale, { hash: SITE_DESIGN_ANCHOR })), [
    '/asistente#disenar-sitio', '/en/assistant#disenar-sitio', '/pt/assistente#disenar-sitio',
  ]);
});
