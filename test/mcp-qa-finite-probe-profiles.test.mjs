import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {compactProbeFields,closedReaderProjections} from '../scripts/build-finite-native-package.mjs';
import {exchangedRead272,exchangedRead265,exchangedRead262,revokedRead247} from '../lib/mcp-qa-finite-independent-history.mjs';
import {finitePublicProfileTemplate,finitePublicStaticExpectation} from '../lib/mcp-qa-finite-profile.mjs';

test('probe pooling preserves actual fields, import syntax and nested shadowing',async()=>{
 const fields=Array(8).fill('"sourceRevision","otherField","quota"').join(',');
 const source=[
  'import {strict as eq} from "node:assert";',
  'export const record={"sourceRevision":"sourceRevision",list:['+fields+']};',
  'export function nested($q0){return [$q0,['+fields+'],eq.equal===eq.equal];}',
  'export const marker=/sourceRevision/.source;'
 ].join('\n');
 const compact=compactProbeFields(source);
 assert(compact.length<source.length);
 assert.equal(compact,compactProbeFields(source));
 assert(compact.includes('import {strict as eq} from "node:assert"'));
 assert(compact.includes('"sourceRevision":"sourceRevision"'));
 const read=text=>import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'));
 const a=await read(source),b=await read(compact);
 assert.deepEqual(b.record,a.record);
 assert.deepEqual(b.nested('shadow'),a.nested('shadow'));
 assert.equal(a.marker,b.marker);
 assert.equal(compactProbeFields('export const values=["once"];'),'export const values=["once"];');
 assert.throws(()=>compactProbeFields('export const values=['));
});

test('closed build keeps the exact checked values without importing all historical profiles',async()=>{
 const cwd=process.cwd();
 const result=await build({stdin:{contents:`
  export {archivedExchange265Anchor,archivedExchangeAnchor,exchangedRevocationAnchor,revocationAnchor} from './lib/mcp-qa-finite-probe-anchor.mjs';
  export {bootstrapShape,connectionShape} from './lib/mcp-qa-finite-probe-profiles.mjs';`,resolveDir:cwd},
  bundle:true,platform:'neutral',format:'esm',write:false,metafile:true,plugins:[closedReaderProjections(cwd)]});
 const graph=Object.keys(result.metafile.inputs);
 assert.equal(graph.length,3);
 assert(!graph.some(p=>p.endsWith('independent-history.mjs')||p.endsWith('finite-profile.mjs')));
 const mod=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
 assert.deepEqual(mod.bootstrapShape(),{exports:finitePublicProfileTemplate('qaLive').exports,
  publicStatic:finitePublicStaticExpectation('qaLive')});
 assert.deepEqual(mod.connectionShape(),finitePublicProfileTemplate('canaryLive'));
 const allowed=['commandId','sourceRevision','qaVersionId','I0','entryHash','initialInstanceId',
  'capsuleHash','reservedAt','alarmAt','consumedAt','revokedAt','recoveredAt','fencedAt','restoredId','planHash','stateHash'];
 assert.deepEqual(mod.revocationAnchor(),Object.fromEntries(allowed.map(k=>[k,revokedRead247[k]])));
 const restored=[...allowed.filter(k=>k!=='stateHash'),'exchangedAt','receiptHash','observedAt'];
 assert.deepEqual(mod.exchangedRevocationAnchor(),Object.fromEntries(restored.map(k=>[k,exchangedRead272[k]])));
 assert.deepEqual(mod.archivedExchange265Anchor(),Object.fromEntries(restored.map(k=>[k,exchangedRead265[k]])));
 assert.notEqual(mod.archivedExchange265Anchor().receiptHash,mod.exchangedRevocationAnchor().receiptHash);
 assert.deepEqual(mod.archivedExchangeAnchor(),Object.fromEntries(restored.map(k=>[k,exchangedRead262[k]])));
 assert.notEqual(mod.archivedExchangeAnchor().receiptHash,mod.exchangedRevocationAnchor().receiptHash);
 // Each call must yield the same committed values even if a caller mutates a copy.
 mod.connectionShape().bindings.pop();
 assert.deepEqual(mod.connectionShape(),finitePublicProfileTemplate('canaryLive'));
});
