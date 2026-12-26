import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {closedReaderProjections} from '../scripts/build-finite-native-package.mjs';
import {revokedRead247} from '../lib/mcp-qa-finite-independent-history.mjs';
import {finitePublicProfileTemplate,finitePublicStaticExpectation} from '../lib/mcp-qa-finite-profile.mjs';

test('closed build keeps the exact checked values without importing all historical profiles',async()=>{
 const cwd=process.cwd();
 const result=await build({stdin:{contents:`
  export {revocationAnchor} from './lib/mcp-qa-finite-probe-anchor.mjs';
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
 // Each call must yield the same committed values even if a caller mutates a copy.
 mod.connectionShape().bindings.pop();
 assert.deepEqual(mod.connectionShape(),finitePublicProfileTemplate('canaryLive'));
});
