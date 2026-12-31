import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialEntryHarness} from './fixtures/finite-initial-entry-world.mjs';
import {preFormVersion,requirePreFormCommitment} from '../lib/mcp-qa-finite-before-form.mjs';

const root='afw.finite-initial-preparation.v1:',cleanup='afw.finite-initial-cleanup.v1:';
const iso=t=>new Date(t).toISOString();
const row=(id,version_id,at,msg)=>({id,created_on:iso(at),strategy:'percentage',
 versions:[{version_id,percentage:100}],annotations:{'workers/message':msg}});
function transaction(data){
 return {
  get:async key=>Array.isArray(key)?new Map(key.filter(k=>data.has(k)).map(k=>[k,data.get(k)])):data.get(key),
  list:async({prefix,limit})=>new Map([...data].filter(([k])=>k.startsWith(prefix)).slice(0,limit)),
  put:async(k,v)=>data.set(k,v),delete:async k=>data.delete(k),getAlarm:async()=>null
 };
}
test('a version read cannot be redirected by a different middle row or a partial rollout',()=>{
 const a='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',b='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
 const pin={id:a,deploymentId:b},rows=[row(b,a,300),row(a,b,200),row('cccccccc-cccc-4ccc-8ccc-cccccccccccc',a,100)];
 assert.equal(preFormVersion(rows,pin),b);
 for(const change of [r=>r.reverse(),r=>r.pop(),r=>r[1].versions[0].percentage=99,
  r=>r[1].versions[0].version_id='../other',r=>r[1].versions[0].version_id=a,
  r=>r[1].id=r[2].id,r=>r[0].versions.push({version_id:b,percentage:0})]){
  const r=structuredClone(rows);change(r);assert.throws(()=>preFormVersion(r,pin));
 }
});

test('restoration before any form requires the original SQLite alarm and an empty owner inventory',async()=>{
 const f=await initialEntryHarness('archive-restored-preparation');
 try{
  await f.stub.configure('normal');f.compactDeployment='both';
  // The Worker RPC proxy itself is not structured-cloneable. Project the
  // same scalar fields Cloudflare serializes for the Workflow readback.
  const result=await f.stub.invoke(f.refs);
  const output=Object.fromEntries(['status','entryHash','materialHash','sourceRevision','qaVersionId',
   'originalAlarmAt','authorizesEffects','operationalReadiness','completePackage'].map(k=>[k,result[k]]));
  assert.equal(output.status,'material_recorded');
  const plan=JSON.parse(new Map(await f.stub.snapshot()).get(cleanup+'plan'));
  assert.equal((await f.alarmAt(plan.C0+1)).status,'restored');
  const original=new Map(await f.stub.snapshot()),previousEntry=original.get(root+'entry');
  const entry=JSON.parse(previousEntry),capsule=JSON.parse(original.get(root+'capsule'));
  const {reader}=await f.loadSynJournalReader();
  const prior=await reader.inspectPriorFinitePreparation({storage:{transaction:fn=>fn(transaction(original))},check(){}});
  assert.equal(prior.formKeys,'empty');assert.equal(prior.alarmAt,null);
  const {deploymentId,planHash}=prior.restoration;
  const pin={id:plan.baselineVersionId,deploymentId};
  const rows=[
   row(deploymentId,pin.id,plan.C0,'afw-finite-initial-restore-'+planHash),
   row(capsule.activatedDeploymentId,plan.candidateVersionId,entry.createdAt+2,'afw-finite-initial-activate-'+planHash),
   row(plan.baselineDeploymentId,pin.id,entry.I0-1,'AFW closed baseline 267 with closed emergency 269')
  ];
  const candidate={id:plan.candidateVersionId,number:270,urls:[],created_on:iso(entry.createdAt+1)};
  const run={status:'complete',success:true,step_count:1,steps:[{success:true}],queued:iso(entry.createdAt),
   end:iso(entry.createdAt+3),output};
  const facts={entry,prior,rows,pin,candidate,run,before:plan.C1+1};
  const unbound=await f.loadSynBeforeForm({}),proof=unbound.preFormEvidence(facts);
  assert.throws(()=>requirePreFormCommitment(proof));
  assert.throws(()=>unbound.requirePreFormCommitment(proof));
  const bound=await f.loadSynBeforeForm(proof);
  const qualify=a=>bound.requirePreFormCommitment(bound.preFormEvidence(a));
  assert.deepEqual(qualify(facts),proof);
  for(const change of [a=>a.before--,a=>a.run.success=false,a=>a.run.step_count++,
   a=>a.run.output.authorizesEffects=true,a=>a.run.output.entryHash='f'.repeat(64),
   a=>a.run.queued=a.run.end,a=>a.prior.trialHeadPresent=true,a=>a.prior.alarmAt=1,
   a=>a.prior.formKeys='linked',a=>a.prior.readJournal='send',a=>a.prior.readUpload='ack',
   a=>a.prior.materialAcknowledged=false,a=>a.prior.restoration.receiptHash='f'.repeat(64),
   a=>a.candidate.number++,a=>a.candidate.urls.push('unexpected'),a=>a.rows[2].created_on=iso(0),
   a=>a.rows[2].annotations['workers/message']='prior alarm',a=>a.rows.reverse()]){
   const copy=structuredClone(facts);change(copy);assert.throws(()=>qualify(copy));
  }
  const successor={commandId:entry.commandId+1,initialInstanceId:'afw-finite-initial-'+'a'.repeat(64),I0:plan.C1+1};
  const archive='afw.finite-initial-history.v1:'+entry.entryHash+':';
  const apply=(data,changes={})=>bound.archiveRestoredInitialEntry({
   tx:transaction(data),check(){},previousEntry,successor,proof,...changes});
  for(const key of ['owner-ticket:x','owner-project-ref:x','connection-approval:x','connection-preparation:x',
   'afw.finite-policy-effect.v1:x','afw.finite-owner-cleanup.v1:x','afw.qa-finite-trial.v1:head',
   'afw.finite-preparation-issuer.v1:x',archive+'entry',cleanup+'receipt']){
   const data=new Map(original);data.set(key,'foreign');const before=new Map(data);
   await assert.rejects(apply(data));assert.deepEqual(data,before);
  }
  await assert.rejects(apply(new Map(original),{proof:Object.freeze({...proof,observedAt:proof.observedAt+1})}));
  const saved=new Map(original);await apply(saved);
  for(const [k,v] of original){
   if(k.startsWith(root)||k.startsWith(cleanup)){
    const suffix=k.startsWith(root)?k.slice(root.length):'cleanup-'+k.slice(cleanup.length);
    assert.equal(saved.get(archive+suffix),v);
    if(k!==root+'entry')assert.equal(saved.has(k),false);
   }else assert.equal(saved.get(k),v);
  }
  assert.deepEqual(JSON.parse(saved.get(archive+'restored-before-form')),{entryHash:entry.entryHash,
   receiptHash:proof.receiptHash,outcome:'restored_before_form',authorizesEffects:false});
  const preserved=new Map(saved);await assert.rejects(apply(saved));assert.deepEqual(saved,preserved);
  assert.equal(f.activations.length,1);assert.equal(f.restores.length,1);
 }finally{await f.stub.restoreMethods();await f.mf.dispose();await f.cleanup();}
});
