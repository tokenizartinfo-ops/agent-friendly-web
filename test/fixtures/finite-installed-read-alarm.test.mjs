import test from 'node:test';
import assert from 'node:assert/strict';
import {initialEntryHarness} from './finite-initial-entry-world.mjs';
import {plain,approveFirstConnection} from './finite-first-connection-publication.mjs';
async function firstSettled(f){
 const end=performance.now()+5000;
 while(performance.now()<end){const probe=await plain(f.stub.firstConnectionAvailability());if(probe.available){assert.equal(probe.live,true);return;}await new Promise(r=>setTimeout(r,10));}
 assert.fail('actual retained work did not settle');
}

test('original alarm closes an installed read without OAuth under sustained provider latency',{timeout:120000},async t=>{
 const f=await initialEntryHarness('first-connection-publication',{ownerCleanup:true,cleanupCheckpoint:true});
 t.after(async()=>{
  try{await f.stub.firstConnectionRestore();await f.stub.restoreMethods();}
  finally{await f.mf.dispose();await f.cleanup();}
 });
 await f.stub.configure('normal');
 assert.equal((await plain(f.stub.invoke(f.refs))).status,'material_recorded');
 const response=await approveFirstConnection(f);
 assert.equal(response.status,200);await response.body?.cancel();await firstSettled(f);
 const prefix='afw.finite-initial-cleanup.v1:';
 const row=(rows,suffix)=>JSON.parse(rows.find(([k])=>k===prefix+suffix)?.[1]??'null');
 const before=await plain(f.stub.snapshot()),plan=row(before,'plan');
 assert.equal(f.activations.length,2);
 assert.equal(await f.stub.alarmInfo(),plan.C0);
 assert.equal(row(before,'restore-send'),null);
 // The original closed version predates the fixture's two uploads. As in
 // checkpoint recovery, seed the provider from the original cold metadata.
 assert.equal(f.x.metadata.id,plan.baselineVersionId);
 f.providerRegistry.versions[plan.baselineVersionId]=structuredClone(f.x.metadata);
 f.cleanupRestorePlan=plan;
 // Every provider GET (including all inventory pages) has network latency.
 // Do not replace the clock, native transport or the original alarm lease.
 f.ioDelay=380;
 const start=f.providerRegistry.requests.length;
 const result=await plain(f.alarmAt(plan.C0+1));
 const rows=await plain(f.stub.snapshot()),requests=f.providerRegistry.requests.slice(start);
 const state=row(rows,'state'),receipt=row(rows,'receipt'),ack=row(rows,'restore-ack');
 if(result.status!=='restored'){
  const facts=await plain(f.stub.ownerCleanupFacts());
  const paths=requests.slice(-8).map(r=>r.method+' '+new URL(r.url).pathname.split('/').slice(-2).join('/'));
  assert.fail(JSON.stringify({state:state.status,reads:requests.length,restores:f.restores.length,
   paths,failures:facts.failures.slice(-3),aborts:facts.children.filter(c=>c.aborted).length}));
 }
 assert.equal(state.status,'complete');assert.equal(state.deliveries,1);
 assert.equal(f.restores.length,1);assert.equal(requests.filter(r=>r.method==='POST').length,1);
 assert.equal(f.providerRegistry.pointer.versions[0].version_id,plan.baselineVersionId);
 assert.equal(receipt.deploymentId,ack.deploymentId);assert.equal(receipt.restoreAckHash,ack.recordHash);
 assert.equal(receipt.planHash,plan.recordHash);assert(receipt.observedAt<plan.C0+60000);
 assert.equal(await f.stub.alarmInfo(),null);
 const owner=rows.filter(([k])=>k.startsWith('afw.finite-owner-cleanup.v1:')&&k.endsWith(':receipt'));
 assert.equal(owner.length,1);assert.equal(JSON.parse(owner[0][1]).businessAccessClosed,true);
});
