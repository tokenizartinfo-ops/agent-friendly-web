import test from 'node:test';
import assert from 'node:assert/strict';
import {initialEntryHarness} from './fixtures/finite-initial-entry-world.mjs';
for(const fault of ['missing','alarm','source'])test('normal native QA admission blocks '+fault+' closure before activation and never recollects',async()=>{
 const f=await initialEntryHarness('armed-closure-'+fault);
 try{
  await f.stub.configure('normal');
  const r=await f.stub.invoke(f.refs);assert.equal(r.status,'admin_pending');
  const rows=await f.stub.snapshot();
  assert.equal(rows.filter(([key])=>key==='afw.finite-initial-preparation.v1:entry').length,1);
  assert.equal(rows.filter(([key])=>key==='afw.finite-initial-preparation.v1:once').length,1);
  assert.equal(f.uploads.length,1);assert.equal(f.activations.length,0);
  assert.equal(rows.some(([key])=>key==='afw.finite-initial-cleanup.v1:activation-send'),false);
  assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(f.uploads.length,1);
  assert.deepEqual(await f.stub.snapshot(),rows);
 }finally{await f.stub.restoreMethods();await f.mf.dispose();await f.cleanup();}
});

for(const fault of ['historical-v1','missing-claim','wrong-candidate-run'])test('normal native entry rejects '+fault+' bootstrap before upload',async()=>{
 const f=await initialEntryHarness();
 try{
  if(fault==='historical-v1'){
   const r=f.w.record;r.purpose='afw.finite-qa-bootstrap.v1';
   for(const k of ['commandVersion','releaseZipSha256','draftRunId','custodyRunId','candidateEvidence'])delete r[k];
   f.w.comment.body='/afw-qa-finite-bootstrap v1 '+r.sourceRevision;f.w.refresh();
  }
  if(fault==='missing-claim')for(const key of f.w.map.keys())if(key.startsWith('/git/ref/tags/afw-finite-bootstrap-claim/'))f.w.map.delete(key);
  if(fault==='wrong-candidate-run')f.w.map.get('/actions/runs/301').head_sha='f'.repeat(40);
  await f.stub.configure('normal');assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');
  assert.equal(f.uploads.length,0);assert.equal(f.activations.length,0);
 }finally{await f.stub.restoreMethods();await f.mf.dispose();await f.cleanup();}
});
