import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {custodyArtifact} from '../scripts/qa-custody-artifact.mjs';

const r={purpose:'qa',status:'verified',failure:null,observedAt:'2026-01-01T00:00:00Z',
  sourceRevision:'a'.repeat(40),commentId:'71',runId:'182',tokenStatus:'active',
  tokenId:'c'.repeat(32),expiresAt:'2026-01-02T00:00:00Z',notBefore:null,extra:'not-for-output'};
test('closed identity artifact omits permission data and binds one observation',()=>{
  const out=custodyArtifact(r);
  assert.match(out.proof,/^[a-f0-9]{64}$/);
  assert.equal(out.operationalReadiness,false);
  assert.equal(out.mayRetry,false);
  assert.deepEqual(Object.keys(out),['purpose','status','failure','observedAt','sourceRevision','commentId','runId','proof','readOnly','scopeVerified','workflowCreateVerified','operationalReadiness','mayRetry']);
  for(const field of [r.tokenId,r.expiresAt,r.extra])assert.ok(!JSON.stringify(out).includes(field));
  for(const changed of [{sourceRevision:'b'.repeat(40)},{commentId:'72'},{runId:'183'},{tokenId:'d'.repeat(32)},
    {observedAt:'2026-01-01T00:00:01Z'},{expiresAt:'2026-01-02T00:00:01Z'}]){
    assert.notEqual(custodyArtifact({...r,...changed}).proof,out.proof);
  }
});
test('invalid or blocked identities never yield proof',()=>{
  for(const d of [{tokenStatus:'expired'},{tokenStatus:'disabled'},{expiresAt:r.observedAt},
    {notBefore:r.observedAt},{runId:null},{tokenId:null},{expiresAt:null},{status:'unknown'}]){
    assert.throws(()=>custodyArtifact({...r,...d}));
  }
  const blocked=custodyArtifact({...r,status:'blocked',failure:'entry_denied'});
  assert.equal(blocked.proof,undefined);
  assert.ok(!JSON.stringify(blocked).includes(r.tokenId));
});
test('only the allowlisted projection can be written to disk',()=>{
  const cli=readFileSync(new URL('../scripts/qa-bootstrap-custody-inspection.mjs',import.meta.url),'utf8');
  assert.equal(cli.match(/JSON\.stringify\(custodyArtifact\(result\)\)/g)?.length,2);
  assert.ok(!cli.includes('JSON.stringify(result)'));
});
