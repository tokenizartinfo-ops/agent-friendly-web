import {hashFinitePolicyEffectIdentity as observationIdentity} from '../lib/mcp-qa-finite-preparation-records.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {initialEntryHarness} from './fixtures/finite-initial-entry-world.mjs';
import {hashFinitePreparationRecord as ownerHash,encodeFinitePreparationRecord as ownerBytes} from '../lib/mcp-qa-finite-preparation-records.mjs';
import {encodeFiniteInitialCleanupRecord as encodeCleanup,sealFiniteInitialCleanupRecord as sealCleanup} from '../lib/mcp-qa-finite-initial-cleanup-records.mjs';
const P='afw.finite-initial-cleanup.v1:';
async function using(fn,mode='normal'){const f=await initialEntryHarness(mode);try{await f.stub.configure('normal');await fn(f);}finally{await f.stub.restoreMethods();await f.mf.dispose();await f.cleanup();}}
test('B2b actual native initial winner owns immutable cleanup and native alarm before safe return',()=>using(async f=>{
 const r=await f.workflow(f.refs);assert.equal(r.result.status,'material_recorded');
 const rows=await f.stub.snapshot(),read=k=>JSON.parse(rows.find(([key])=>key===P+k)?.[1]??'null'),plan=read('plan'),state=read('state'),ack=read('arm-ack');
 assert.ok(plan,'actual native winner must persist cleanup plan after actual inactive receipt');
 assert.ok(state);assert.ok(ack);assert.equal(plan.C0,plan.I0+900000);assert.equal(plan.C1,plan.C0+180000);assert.equal(state.deliveries,0);assert.equal(await f.stub.alarmInfo(),plan.C0);
 assert.equal(ack.planHash,plan.recordHash);assert.equal(plan.candidateVersionId,'55555555-5555-4555-8555-555555555555');
 assert.equal(JSON.stringify(r).includes(plan.recordHash),false);assert.equal(JSON.stringify(r).includes('synthetic-native'),false);
 const before=JSON.stringify(rows);assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(JSON.stringify(await f.stub.snapshot()),before);
}));
test('B2b native surviving upload cannot arm over preexisting native alarm',()=>using(async f=>{
 const at=Date.now()+3600000;await f.stub.installAlarm(at);
 assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(await f.stub.alarmInfo(),at);
 assert.equal((await f.stub.snapshot()).some(([k])=>k===P+'plan'),false);
}));
test('B2b finite alarm refuses orphan ownership fragment instead of nominal fallback',()=>using(async f=>{
 await f.stub.seed([[P+'state','{}']]);const result=await f.stub.initialAlarm();assert.equal(result.status,'admin_pending');
}));

const record=(rows,key)=>JSON.parse(rows.find(([k])=>k===P+key)?.[1]??'null');
async function prepared(f){await f.stub.restoreMethods();await f.stub.configure('late-initial-journal');assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');await f.stub.restoreMethods();await f.stub.configure('normal');return record(await f.stub.snapshot(),'plan');}
for(const fault of ['missing-get-alarm','missing-list'])test('B2b predictable '+fault+' fails before permanent Entry',()=>using(async f=>{
 await f.stub.restoreMethods();await f.stub.configure(fault);assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');
 await f.stub.restoreMethods();assert.equal((await f.stub.snapshot()).some(([k])=>k==='afw.finite-initial-preparation.v1:entry'),false);assert.equal(f.uploads.length,0);
}));
for(const fault of ['cleanup-missing-tx-alarm','cleanup-never-commit','cleanup-callback-retry','cleanup-final-return-lost','cleanup-reject-sync','cleanup-alarm-ack-lost','cleanup-publisher-drift','cleanup-nominal-conflict'])test('B2b native '+fault+' never produces positive arm or permits replay',()=>using(async f=>{
 await f.stub.restoreMethods();await f.stub.configure(fault);assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');
 let rows=await f.stub.snapshot();assert.equal(record(rows,'arm-ack'),null);assert.equal(f.uploads.length,1);
 await f.stub.restoreMethods();await f.stub.configure('normal');assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.deepEqual(await f.stub.snapshot(),rows);assert.equal(f.uploads.length,1);
}));
test('B2b held native arm sync consumes child5s; late settlement cannot ACK',()=>using(async f=>{
 await f.stub.restoreMethods();await f.stub.configure('cleanup-hold-sync');const operation=f.stub.invoke(f.refs),start=Date.now();
 let held=false;for(let i=0;i<150;i++){if((await f.stub.stats()).held){held=true;break;}await new Promise(r=>setTimeout(r,20));}assert.ok(held);
 const rows=await f.stub.snapshot();assert.ok(record(rows,'plan'));assert.equal(record(rows,'arm-ack'),null);
 assert.equal((await operation).status,'admin_pending');assert.ok(Date.now()-start>=4900);await f.stub.release();await new Promise(r=>setTimeout(r,30));assert.equal(record(await f.stub.snapshot(),'arm-ack'),null);
}));
test('B2b cleanup custody must cover original C1 before arming',()=>using(async f=>{
 assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(f.uploads.length,1);assert.equal(record(await f.stub.snapshot(),'plan'),null);
},'short-cleanup-custody'));
test('B2b persisted native restart owns initial alarm; manual SYN delivery observes never activated',()=>using(async f=>{
 const plan=await prepared(f),before=await f.stub.snapshot();assert.equal(await f.stub.alarmInfo(),plan.C0);
 await f.restart();assert.deepEqual(await f.stub.snapshot(),before);assert.equal(await f.stub.alarmInfo(),plan.C0);
 await f.stub.configure('normal');const r=await f.alarmAt(plan.C0+1);
 assert.equal(r.status,'never_activated');assert.equal(record(await f.stub.snapshot(),'state').status,'complete');assert.equal(f.restores.length,0);assert.equal(await f.stub.alarmInfo(),null);
},'restart'));
test('B2b only actual finite alarm with no initial records delegates nominal unchanged',()=>using(async f=>{
 const result=await f.stub.nominalAlarmData();assert.equal(await result.state,'unavailable');assert.equal(f.requests.length,0);
}));
test('B2b complete future SYN activation evidence permits exactly one fixed native restore wire',()=>using(async f=>{
 const plan=await prepared(f);await f.future();const r=await f.alarmAt(plan.C0+1);assert.equal(r.status,'restored');
 assert.equal(f.restores.length,1);assert.deepEqual(f.restores[0].data,{strategy:'percentage',versions:[{version_id:f.x.pin.id,percentage:100}],annotations:{'workers/message':'afw-finite-initial-restore-'+plan.recordHash}});
 const rows=await f.stub.snapshot();assert.ok(record(rows,'restore-send'));assert.ok(record(rows,'restore-ack'));assert.equal(record(rows,'receipt').outcome,'restored');
 assert.equal((await f.alarmAt(plan.C0+60001)).status,'restored');assert.equal(f.restores.length,1);
}));
for(const journal of ['send','ack'])test('B2b future SYN '+journal+' without settled completion never restores even if baseline later observed',()=>using(async f=>{
 const plan=await prepared(f);await f.future(journal);f.pointerMode='baseline';
 assert.equal((await f.alarmAt(plan.C0+1)).status,'admin_pending');assert.equal(f.restores.length,0);assert.equal(record(await f.stub.snapshot(),'receipt'),null);
}));
for(const fault of ['active-workflow','active-container','schedule','ineligible','custody-drift','candidate-module','candidate-resource','candidate-secret'])test('B2b actual native alarm rejects '+fault+' before restore SEND',()=>using(async f=>{
 const plan=await prepared(f);await f.future();const before=f.requests.length;f.alarmMode=fault;assert.equal((await f.alarmAt(plan.C0+1)).status,'admin_pending');assert.equal(f.restores.length,0);assert.equal(record(await f.stub.snapshot(),'restore-send'),null);
 const target=fault==='custody-drift'?'/tokens/verify':fault==='active-workflow'?'/instances?':fault==='active-container'?'/instances-v2?':fault==='schedule'?'/schedules':fault==='ineligible'?'/versions?deployable=true':'/versions/'+plan.candidateVersionId+'?include=modules';assert.ok(f.requests.slice(before).some(url=>url.includes(target)),fault+' reached its intended boundary');
}));
test('B2b foreign primary pointer stops without blind overwrite',()=>using(async f=>{
 const plan=await prepared(f);await f.future();f.pointerMode='foreign';assert.equal((await f.alarmAt(plan.C0+1)).status,'admin_pending');assert.equal(f.restores.length,0);
}));
test('B2b unknown issued restore remains reconcile-only through remaining deliveries and restart',()=>using(async f=>{
 const plan=await prepared(f);await f.future();f.alarmMode='restore-ack-lost';assert.equal((await f.alarmAt(plan.C0+1)).status,'admin_pending');assert.equal(f.restores.length,1);assert.ok(record(await f.stub.snapshot(),'restore-send'));assert.equal(record(await f.stub.snapshot(),'restore-ack'),null);
 await f.restart();await f.stub.configure('normal');f.alarmMode='normal';assert.equal((await f.alarmAt(plan.C0+60001)).status,'admin_pending');assert.equal((await f.alarmAt(plan.C0+120001)).status,'admin_pending');assert.equal(record(await f.stub.snapshot(),'state').deliveries,3);assert.equal(await f.stub.alarmInfo(),null);
 assert.equal((await f.alarmAt(plan.C1+1)).status,'admin_pending');assert.equal(f.restores.length,1);assert.equal(record(await f.stub.snapshot(),'receipt'),null);
},'restart'));
test('B2b nominal collision after arm preserves owner and nominal records and native alarm',()=>using(async f=>{
 const plan=await prepared(f);await f.stub.seed([['afw.qa-finite-trial.v1:head',{intentId:'SYN nominal'}]]);
 const rows=await f.stub.snapshot();assert.equal((await f.alarmAt(plan.C0+1)).status,'admin_pending');assert.deepEqual(await f.stub.snapshot(),rows);assert.equal(await f.stub.alarmInfo(),plan.C0);assert.equal(f.restores.length,0);
}));
test('B2b corrupt backup chunk blocks fixed restore',()=>using(async f=>{
 const plan=await prepared(f);await f.future();const rows=await f.stub.snapshot(),pair=rows.find(([k])=>k.includes(':chunk:'));await f.stub.seed([[pair[0],pair[1]+' ']]);
 assert.equal((await f.alarmAt(plan.C0+1)).status,'admin_pending');assert.equal(f.restores.length,0);
}));
test('B2b exhausted original C1 never renews or dispatches',()=>using(async f=>{
 const plan=await prepared(f);await f.future();const before=await f.stub.snapshot();assert.equal((await f.alarmAt(plan.C1)).status,'admin_pending');assert.deepEqual(await f.stub.snapshot(),before);assert.equal(f.restores.length,0);
}));

test('B2b completed never_activated rejects later unsettled activation SEND without effects',()=>using(async f=>{
 const plan=await prepared(f);assert.equal((await f.alarmAt(plan.C0+1)).status,'never_activated');await f.future('send');const rows=await f.stub.snapshot(),before=f.requests.length;
 assert.equal((await f.alarmAt(plan.C0+60001)).status,'admin_pending');assert.deepEqual(await f.stub.snapshot(),rows);assert.equal(f.requests.length,before);assert.equal(f.restores.length,0);
}));
for(const mode of ['delete','contradict'])test('B2b completed restored rejects '+mode+' restore ACK without effects',()=>using(async f=>{
 const plan=await prepared(f);await f.future();assert.equal((await f.alarmAt(plan.C0+1)).status,'restored');await f.stub.mutateCleanup('restore-ack',mode);const rows=await f.stub.snapshot(),before=f.requests.length;
 assert.equal((await f.alarmAt(plan.C0+60001)).status,'admin_pending');assert.deepEqual(await f.stub.snapshot(),rows);assert.equal(f.requests.length,before);assert.equal(f.restores.length,1);
}));
test('B2b pre-arm activation SEND cannot authorize restore',()=>using(async f=>{
 const plan=await prepared(f);await f.future('pre-arm');const rows=await f.stub.snapshot(),arm=record(rows,'arm-ack'),send=record(rows,'activation-send');assert.ok(send.issuedAt<arm.acknowledgedAt);assert.equal((await f.alarmAt(plan.C0+1)).status,'admin_pending');assert.equal(f.restores.length,0);assert.equal(record(await f.stub.snapshot(),'restore-send'),null);
}));

for(const [key,mode] of [['activation-send','delete'],['activation-ack','delete'],['activation-completion','delete'],['activation-completion','contradict'],['restore-send','delete'],['receipt','contradict']])test('B2b completed restored rejects '+mode+' '+key+' chain without effects',()=>using(async f=>{
 const plan=await prepared(f);await f.future();assert.equal((await f.alarmAt(plan.C0+1)).status,'restored');await f.stub.mutateCleanup(key,mode);const rows=await f.stub.snapshot(),before=f.requests.length;
 assert.equal((await f.alarmAt(plan.C0+60001)).status,'admin_pending');assert.deepEqual(await f.stub.snapshot(),rows);assert.equal(f.requests.length,before);assert.equal(f.restores.length,1);
}));


test('initial winner durably records actual activation after one fixed POST',()=>using(async f=>{
 const r=await f.stub.invoke(f.refs);
 try{
 const rows=await f.stub.snapshot();
 assert.ok(record(rows,'activation-send'),'live winner must persist SEND');
 assert.ok(record(rows,'activation-ack'),'actual provider response must yield ACK');
 assert.ok(record(rows,'activation-completion'),'primary readback must yield Completion');
 const capsuleRow=rows.find(([k])=>k==='afw.finite-initial-preparation.v1:capsule');assert.ok(capsuleRow,'completed activation must persist immutable capsule');
 const capsule=JSON.parse(capsuleRow[1]),plan=record(rows,'plan'),completion=record(rows,'activation-completion');
 const material=JSON.parse(rows.find(([k])=>k.startsWith('afw.finite-initial-preparation.v1:material:'))[1]);
 assert.equal(capsule.activationCompletionHash,completion.recordHash);assert.equal(capsule.activatedVersionId,plan.candidateVersionId);assert.equal(capsule.activatedDeploymentId,completion.deploymentId);assert.equal(capsule.preconnectionId,material.preconnectionId);assert.equal(capsule.qaDeploymentId,material.qaBootstrap.currentPointer.deploymentId);
 assert.equal(rows.some(([k])=>k==='afw.qa-finite-trial.v1:head'),false);
 assert.equal(f.activations.length,1);assert.equal(f.restores.length,0);
 assert.equal(r.status,'material_recorded');
 const replay=await f.stub.invoke(f.refs);try{assert.equal(replay.status,'admin_pending');}finally{replay[Symbol.dispose]?.();}assert.equal(f.activations.length,1);
 }finally{r[Symbol.dispose]?.();}
}));
test('compact deployment ACK requires matching independent readback for activation and restore',()=>using(async f=>{
 f.compactDeployment='both';
 assert.equal((await f.stub.invoke(f.refs)).status,'material_recorded');
 const rows=await f.stub.snapshot(),plan=record(rows,'plan');
 assert.equal(record(rows,'activation-ack').deploymentId,'66666666-6666-4666-8666-666666666666');
 assert.equal(f.activationPointerReads,3);
 assert.equal((await f.alarmAt(plan.C0+1)).status,'restored');
 assert.equal(record(await f.stub.snapshot(),'restore-ack').deploymentId,'77777777-7777-4777-8777-777777777777');
 assert.equal(f.activations.length,1);assert.equal(f.restores.length,1);
}));
for(const mode of ['foreign','restore-ack-lost'])test('closed custody distinguishes exhausted alarm '+mode+' from a restore',()=>using(async f=>{
 assert.equal((await f.stub.invoke(f.refs)).status,'material_recorded');
 const plan=record(await f.stub.snapshot(),'plan');
 if(mode==='foreign')f.pointerMode=mode;else f.alarmMode=mode;
 for(const offset of [1,60001,120001])assert.equal((await f.alarmAt(plan.C0+offset)).status,'admin_pending');
 const original=await f.stub.snapshot(),db=new Map(original);
 assert.equal(await f.stub.alarmInfo(),null);
 const {reader}=await f.loadSynJournalReader();
 const inspect=()=>reader.inspectPriorFinitePreparation({storage:{transaction:fn=>fn({
  get:async k=>Array.isArray(k)?new Map(k.filter(x=>db.has(x)).map(x=>[x,db.get(x)])):db.get(k),
  list:async({prefix,limit})=>new Map([...db].filter(([k])=>k.startsWith(prefix)).slice(0,limit)),
  getAlarm:async()=>null
 })},check:()=>{}});
 const r=await inspect();
 assert.equal(r.restoration,null);
 assert.equal(r.interrupted.stage,mode==='foreign'?'no_send_record':'send_without_ack');
 assert.equal(r.interrupted.planHash,plan.recordHash);
 assert.equal(r.interrupted.stateHash,record(original,'state').recordHash);
 assert.deepEqual([...db],original);
 assert.equal(f.restores.length,mode==='foreign'?0:1);
 const state=record(original,'state');
 db.set(P+'state',encodeCleanup('State',sealCleanup('State',{planHash:'1'.repeat(64),status:state.status,
  previousHash:state.previousHash,nextAt:null,deliveries:3})));
 await assert.rejects(inspect);
 assert.deepEqual(await f.stub.snapshot(),original);
}));

test('closed observation links the recorded restoration to the same capsule without consuming it',()=>using(async f=>{
 f.compactDeployment='both';
 assert.equal((await f.stub.invoke(f.refs)).status,'material_recorded');
 const plan=record(await f.stub.snapshot(),'plan');
 assert.equal((await f.alarmAt(plan.C0+1)).status,'restored');
 const original=await f.stub.snapshot(),db=new Map(original);
 const {reader}=await f.loadSynJournalReader();
 const inspect=()=>reader.inspectPriorFinitePreparation({storage:{transaction:fn=>fn({
  get:async k=>Array.isArray(k)?new Map(k.filter(x=>db.has(x)).map(x=>[x,db.get(x)])):db.get(k),
  list:async({prefix,limit})=>new Map([...db].filter(([k])=>k.startsWith(prefix)).slice(0,limit)),
  getAlarm:async()=>null
 })},check:()=>{}});
 const result=await inspect();
 assert.equal(result.restoration.planHash,plan.recordHash);
 assert.equal(result.restoration.receiptHash,record(original,'receipt').recordHash);
 assert.equal(result.restoration.deploymentId,'77777777-7777-4777-8777-777777777777');
 assert.equal(result.trialHeadPresent,false);
 assert.equal(result.alarmAt,null);
 assert.equal(JSON.stringify(result).includes('preconnectionId'),false);
 assert.deepEqual([...db],original);
 assert.equal(result.readJournal,'absent');
 const {preconnectionId,sourceRevision}=JSON.parse(db.get('afw.finite-initial-preparation.v1:capsule'));
 const key='afw.finite-policy-effect.v1:'+observationIdentity({kind:'connection',preconnectionId,sourceRevision,stage:'connection',effect:'activation'})+':';
 const uploadKey='afw.finite-policy-effect.v1:'+observationIdentity({kind:'connection',preconnectionId,sourceRevision,stage:'connection',effect:'upload'})+':';
 assert.equal(result.readUpload,'absent');
 db.set(uploadKey+'ack','private-fixture');
 await assert.rejects(inspect);
 db.delete(uploadKey+'ack');
 db.set(uploadKey+'send','private-fixture');
 assert.equal((await inspect()).readUpload,'send');
 db.set(key+'send','private-fixture');
 await assert.rejects(inspect);
 db.delete(key+'send');
 db.set(uploadKey+'ack','private-fixture');
 assert.equal((await inspect()).readUpload,'ack');
 db.set(uploadKey+'receipt','private-fixture');
 await assert.rejects(inspect);
 db.delete(uploadKey+'receipt');
 db.set(key+'ack','private-fixture');
 await assert.rejects(inspect);
 db.delete(key+'ack');
 for(const name of ['send','ack','receipt']){
  db.set(key+name,'private-fixture');
  const observed=await inspect();
  assert.equal(observed.readJournal,name);
  assert.equal(observed.readUpload,'ack');
  assert.equal(JSON.stringify(observed).includes('private-fixture'),false);
  assert.deepEqual(observed.restoration,result.restoration);
 }
 // Closing the issuer can insert its own fence. It cannot advance the GET.
 const sdk='afw.finite-owner-issuer-provenance.v1:'+preconnectionId+':';
 const issuer='afw.finite-preparation-issuer.v1:'+preconnectionId+':';
 const opening=[sdk+'root',sdk+'sdk_begin:send',sdk+'sdk_begin:observed',issuer+'reservation',
  issuer+'open_fence:send',issuer+'open_fence:ack',issuer+'authorization:send',issuer+'authorization:ack'];
 const closing=[issuer+'freeze',issuer+'close_fence:send',issuer+'close_fence:ack'];
 const other=issuer.replace(preconnectionId,(preconnectionId[0]==='f'?'e':'f').repeat(64))+'reservation';
 db.set(other,'foreign-private-fixture');
 assert.deepEqual((await inspect()).oauthJournalKeys,'absent/absent/absent');
 for(const k of opening.slice(0,4))db.set(k,'private-fixture');
 for(const k of closing)db.set(k,'private-fixture');
 const current=await inspect();
 assert.deepEqual(current.oauthJournalKeys,'reservation/close_ack/absent');
 assert(!JSON.stringify(current).includes('private-fixture'));
 assert(!JSON.stringify(current).includes(preconnectionId));
 db.delete(closing[1]);await assert.rejects(inspect);db.set(closing[1],'private-fixture');
 db.delete(opening[3]);await assert.rejects(inspect);db.set(opening[3],'private-fixture');
 db.set(opening[5],'private-fixture');await assert.rejects(inspect);db.delete(opening[5]);
 for(const [n,forward] of ['open_send','open_ack','authorization_send','authorization_ack'].entries()){
  db.set(opening[4+n],'private-fixture');
  const before=[...db];
  assert.deepEqual((await inspect()).oauthJournalKeys,forward+'/close_ack/absent');
  assert.deepEqual([...db],before);
 }
 for(const k of [...opening,...closing,other])db.delete(k);
 for(const name of ['send','ack','receipt'])db.delete(key+name);
 for(const name of ['send','ack'])db.delete(uploadKey+name);
 assert.deepEqual([...db],original);
 const done=record(original,'receipt');
 const rest={planHash:done.planHash,outcome:done.outcome,deploymentId:done.deploymentId,observedAt:done.observedAt};
 db.set(P+'receipt',encodeCleanup('Receipt',sealCleanup('Receipt',{...rest,restoreAckHash:'0'.repeat(64)})));
 await assert.rejects(inspect);
 db.delete(P+'receipt');
 assert.equal((await inspect()).restoration,null);
 const priorState=db.get(P+'state');
 db.set(P+'state',encodeCleanup('State',sealCleanup('State',{planHash:plan.recordHash,status:'admin_pending',
  previousHash:record(original,'state').previousHash,nextAt:null,deliveries:3})));
 const incomplete=await inspect();
 assert.equal(incomplete.interrupted.stage,'ack_without_receipt');
 assert.equal(incomplete.restoration,null);
 assert.equal('oauthJournalKeys' in incomplete,false);
 for(const k of [uploadKey+'send',uploadKey+'ack',key+'send',key+'ack',key+'receipt',
   ...opening.slice(0,4),...closing])db.set(k,'private-fixture');
 const owner='afw.finite-owner-cleanup.v1:'+preconnectionId+':';
 db.set(owner+'receipt','private-fixture');
 await assert.rejects(inspect);
 db.delete(owner+'receipt');
 for(const phase of ['absent','identity','receipt']){
  if(phase!=='absent')db.set(owner+phase,'private-fixture');
  const before=[...db],observation=await inspect();
  assert.deepEqual(observation.interrupted,incomplete.interrupted);
  assert.equal(observation.restoration,null);
  assert.deepEqual(observation.oauthJournalKeys,'reservation/close_ack/'+phase);
  assert(!JSON.stringify(observation).includes('private-fixture'));
  assert.deepEqual([...db],before);
 }
 for(const k of [uploadKey+'send',uploadKey+'ack',key+'send',key+'ack',key+'receipt',
   ...opening.slice(0,4),...closing,owner+'identity',owner+'receipt'])db.delete(k);
 db.delete(P+'restore-send');
 await assert.rejects(inspect);
 db.set(P+'restore-send',new Map(original).get(P+'restore-send'));
 db.set(P+'state',priorState);
 db.set(P+'receipt',new Map(original).get(P+'receipt'));
 db.delete(P+'restore-ack');
 await assert.rejects(inspect);
 assert.deepEqual(await f.stub.snapshot(),original);
 assert.equal(f.restores.length,1);
}));
for(const mode of ['drift','partial'])test('compact deployment ACK rejects '+mode+' without replay',()=>using(async f=>{
 f.compactDeployment=mode;
 assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');
 const rows=await f.stub.snapshot();
 assert.equal(record(rows,'activation-ack'),null);assert.equal(record(rows,'activation-completion'),null);
 assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(f.activations.length,1);
}));
test('compact deployment ACK never adopts another restoration',()=>using(async f=>{
 const plan=await prepared(f);await f.future();f.compactDeployment='restore-drift';
 assert.equal((await f.alarmAt(plan.C0+1)).status,'admin_pending');
 assert.equal(record(await f.stub.snapshot(),'restore-ack'),null);assert.equal(f.restores.length,1);
}));
test('lost activation acknowledgement remains uncertain and never reposts',()=>using(async f=>{
 f.alarmMode='activation-ack-lost';assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');
 const rows=await f.stub.snapshot();assert.ok(record(rows,'activation-send'));assert.equal(record(rows,'activation-ack'),null);assert.equal(f.activations.length,1);
 assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.deepEqual(await f.stub.snapshot(),rows);assert.equal(f.activations.length,1);
}));

for(const fault of ['activation-pointer-drift','activation-completion-module','activation-second-pointer-drift'])test('post-ACK '+fault+' prevents durable Completion without replay',()=>using(async f=>{
 f.alarmMode=fault;assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');const rows=await f.stub.snapshot();
 assert.ok(record(rows,'activation-send'));assert.ok(record(rows,'activation-ack'));assert.equal(record(rows,'activation-completion'),null);assert.equal(f.activations.length,1);
 await f.restart();await f.stub.configure('normal');assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(f.activations.length,1);assert.deepEqual(await f.stub.snapshot(),rows);
},'restart'));
test('malformed actual activation ACK remains an uncertain issued effect',()=>using(async f=>{
 f.alarmMode='activation-ack-bad';assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');const rows=await f.stub.snapshot();
 assert.ok(record(rows,'activation-send'));assert.equal(record(rows,'activation-ack'),null);assert.equal(f.activations.length,1);
}));

test('preexisting activation SEND blocks before any activation POST',()=>using(async f=>{
 await f.stub.restoreMethods();await f.stub.configure('preexisting-send');
 assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');const rows=await f.stub.snapshot();
 assert.equal(rows.find(([k])=>k===P+'activation-send')?.[1],'SYN conflict');assert.equal(f.activations.length,0);
}));

test('timed out actual activation POST remains retained and cannot write a late ACK',()=>using(async f=>{
 f.alarmMode='activation-held';const operation=f.stub.invoke(f.refs);let held=false;
 for(let n=0;n<150&&!held;n++){held=f.held==='activation';if(!held)await new Promise(resolve=>setTimeout(resolve,20));}assert.equal(held,true);
 assert.equal((await operation).status,'admin_pending');const rows=await f.stub.snapshot();assert.ok(record(rows,'activation-send'));assert.equal(record(rows,'activation-ack'),null);
 assert.equal((await f.stub.probeStageAvailability()).available,false);f.release();
 let available=false;for(let n=0;n<150&&!available;n++){available=(await f.stub.probeStageAvailability()).available;if(!available)await new Promise(resolve=>setTimeout(resolve,20));}
 assert.equal(available,true);assert.deepEqual(await f.stub.snapshot(),rows);assert.equal(f.activations.length,1);
}));

for(const mode of ['activation-storage-return-lost','activation-storage-sync-lost'])test(mode+' keeps SEND uncertain without a POST',()=>using(async f=>{
 await f.stub.restoreMethods();await f.stub.configure(mode);assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');
 const rows=await f.stub.snapshot();assert.ok(record(rows,'activation-send'));assert.equal(record(rows,'activation-ack'),null);assert.equal(f.activations.length,0);
 await f.stub.restoreMethods();await f.stub.configure('normal');assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.deepEqual(await f.stub.snapshot(),rows);assert.equal(f.activations.length,0);
}));


test('late activation headers retain body cancellation until it settles',()=>using(async f=>{
 await f.stub.restoreMethods();await f.stub.configure('late-activation-cancel');f.alarmMode='activation-held';const operation=f.stub.invoke(f.refs);let held=false;
 for(let n=0;n<150&&!held;n++){held=f.held==='activation';if(!held)await new Promise(resolve=>setTimeout(resolve,20));}assert.equal(held,true);
 assert.equal((await operation).status,'admin_pending');const rows=await f.stub.snapshot();assert.ok(record(rows,'activation-send'));assert.equal(record(rows,'activation-ack'),null);
 f.release();let cancelling=false;
 try{
  for(let n=0;n<150&&!cancelling;n++){cancelling=(await f.stub.stats()).cancelHeld;if(!cancelling)await new Promise(resolve=>setTimeout(resolve,20));}assert.equal(cancelling,true,'native response cancellation started');
  assert.equal((await f.stub.probeStageAvailability()).available,false,'late body cancellation remains retained');
 }finally{await f.stub.releaseBodyCancel();}
 let available=false;for(let n=0;n<150&&!available;n++){available=(await f.stub.probeStageAvailability()).available;if(!available)await new Promise(resolve=>setTimeout(resolve,20));}
 assert.equal(available,true);assert.deepEqual(await f.stub.snapshot(),rows);assert.equal(f.activations.length,1);
 assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(f.activations.length,1);
}));


test('late activation body read retains cancellation until it settles',()=>using(async f=>{
 await f.stub.restoreMethods();await f.stub.configure('late-activation-read');const operation=f.stub.invoke(f.refs);let reading=false;
 for(let n=0;n<150&&!reading;n++){reading=(await f.stub.stats()).readHeld;if(!reading)await new Promise(resolve=>setTimeout(resolve,20));}assert.equal(reading,true);
 assert.equal((await operation).status,'admin_pending');const rows=await f.stub.snapshot();assert.ok(record(rows,'activation-send'));assert.equal(record(rows,'activation-ack'),null);
 assert.equal((await f.stub.probeStageAvailability()).available,false);await f.stub.releaseBodyRead();let cancelling=false;
 try{
  for(let n=0;n<150&&!cancelling;n++){cancelling=(await f.stub.stats()).cancelHeld;if(!cancelling)await new Promise(resolve=>setTimeout(resolve,20));}assert.equal(cancelling,true,'native reader cancellation started');
  assert.equal((await f.stub.probeStageAvailability()).available,false,'late reader cancellation remains retained');
 }finally{await f.stub.releaseBodyCancel();}
 let available=false;for(let n=0;n<150&&!available;n++){available=(await f.stub.probeStageAvailability()).available;if(!available)await new Promise(resolve=>setTimeout(resolve,20));}
 assert.equal(available,true);assert.deepEqual(await f.stub.snapshot(),rows);assert.equal(f.activations.length,1);
}));

test('Unit2a unresolved issuer prefix refuses initial alarm without inventing authority',()=>using(async f=>{
 await f.stub.seed([['afw.finite-preparation-issuer.v1:'+'a'.repeat(64)+':reservation','{}']]);
 const before=await f.stub.snapshot();assert.equal((await f.stub.initialAlarm()).status,'admin_pending');assert.deepEqual(await f.stub.snapshot(),before);assert.equal(f.uploads.length,0);
}));

test('restored preparation archives only the verified expired capsule and preserves the upload',()=>using(async f=>{
 f.compactDeployment='both';
 assert.equal((await f.stub.invoke(f.refs)).status,'material_recorded');
 const prepared=await f.stub.snapshot(),plan=record(prepared,'plan'),root='afw.finite-initial-preparation.v1:';
 const previousEntry=new Map(prepared).get(root+'entry'),capsule=JSON.parse(new Map(prepared).get(root+'capsule'));
 assert.equal((await f.alarmAt(plan.C0+1)).status,'restored');
 // Simulate the GET that displayed a closed-ui choice but never acquired a POST approval.
 const material=JSON.parse(new Map(prepared).get(root+'material:'+plan.materialHash)),p=material.ownerSelection;
 const {preconnectionId,sourceRevision,qaVersionId,activatedVersionId:versionId,activatedDeploymentId:deploymentId}=capsule;
 const ticketHash='8'.repeat(64),projectRef='7'.repeat(64),subjectHash='6'.repeat(64),expiresAt=plan.C0;
 const source={sourceRevision,qaVersionId,actorId:'4'.repeat(64),qaNamespaceId:'5'.repeat(32),
  origin:'https://delegated-canary.agentfriendlyweb.dev',phase:'closed_ui',access:p.access,clientId:p.clientId,
  resource:p.resource,project:p.project,goal:p.goal,programContext:{programHash:'d'.repeat(64),sourceRevision,originalContextHash:'a'.repeat(64)},
  initialBaseline:{versionId,deploymentId,moduleHash:capsule.moduleHash,configurationHash:capsule.configurationHash,bindingsHash:capsule.bindingsHash},
  currentPublication:{stage:null,versionId,deploymentId,receiptHash:null},window:{startedAt:capsule.I0,expiresAt}};
 const snapshot={preconnectionId,initialTicketHash:ticketHash,source};
 snapshot.sourceHash=ownerHash('OwnerSourceSnapshot',snapshot);
 const ticket={purpose:'afw.finite-owner-ticket.v1',ticketHash,subjectHash,sourceRevision,projectRef,
  connectionRef:null,preconnectionId,action:'connection',createdAt:capsule.recordedAt+1,expiresAt};
 const project={projectRef,preconnectionId,subjectHash,sourceRevision,projectId:p.project.projectId,
  revision:p.project.revision,issuedAt:ticket.createdAt,expiresAt};
 await f.stub.seed([['connection-preparation:'+preconnectionId+':source',ownerBytes('OwnerSourceSnapshot',snapshot)],
  ['owner-ticket:'+ticketHash,ownerBytes('Ticket',ticket)],['owner-project-ref:'+projectRef,ownerBytes('ProjectRef',project)]]);
 const original=await f.stub.snapshot(),prior=new Map(original),receipt=record(original,'receipt');
 const proof={commandId:plan.commandId,entryHash:plan.entryHash,materialHash:plan.materialHash,
  capsuleHash:capsule.capsuleHash,planHash:plan.recordHash,receiptHash:receipt.recordHash,
  activationId:capsule.activatedDeploymentId,versionId:plan.candidateVersionId,restoredId:receipt.deploymentId};
 const successor={commandId:plan.commandId+1,initialInstanceId:'afw-finite-initial-'+'a'.repeat(64),I0:plan.C1+1};
 const input={previousEntry,proof,successor};
 const archive='afw.finite-initial-history.v1:'+plan.entryHash+':';
 for(const delta of [{successor:{...successor,I0:plan.C1}},{successor:{...successor,commandId:plan.commandId}},
  ...Object.keys(proof).map(k=>({proof:{...proof,[k]:'different'}}))]){
  assert.equal(await f.stub.archiveRestored({...input,...delta}),false);
  assert.deepEqual(new Map(await f.stub.snapshot()),prior);
 }
 for(const key of ['afw.qa-finite-trial.v1:head','afw.finite-owner-cleanup.v1:pending','source-selection:x',
  'connection-preparation:'+capsule.preconnectionId+':connection:approval',archive+'entry',P+'unknown',root+'new','owner-ticket:'+ticketHash+':use']){
  await f.stub.seed([[key,'unexpected']]);
  assert.equal(await f.stub.archiveRestored(input),false);
  assert.equal(new Map(await f.stub.snapshot()).has(archive+'once'),false);
  await f.stub.dropTestKey(key);
 }
 // The next owner phase scans both prefixes globally. A foreign row
 // must stop admission instead of being hidden or moved with the expired form.
 for(const key of ['owner-ticket:'+'f'.repeat(64),'owner-project-ref:'+'e'.repeat(64),
  'connection-approval:x','preparation:x','afw.finite-owner-selection.v1:x']){
  await f.stub.seed([[key,'foreign']]);
  assert.equal(await f.stub.archiveRestored(input),false,key);
  assert.deepEqual(new Map(await f.stub.snapshot()),new Map([...prior,[key,'foreign']]));
  await f.stub.dropTestKey(key);
 }
 assert.equal(await f.stub.archiveRestored(input,true),false);
 assert.deepEqual(new Map(await f.stub.snapshot()),prior);
 assert.equal(await f.stub.archiveRestored(input),true);
 const after=new Map(await f.stub.snapshot());
 const form=new Map([['connection-preparation:'+preconnectionId+':source','source'],
  ['owner-ticket:'+ticketHash,'ticket'],['owner-project-ref:'+projectRef,'project']]);
 for(const [key,value] of prior){
  if(form.has(key)){
   assert.equal(after.get(archive+'expired-form-'+form.get(key)),value);
   assert.equal(after.has(key),false);
  }else if(key.startsWith(P)||key.startsWith(root)){
   const suffix=key.startsWith(P)?'cleanup-'+key.slice(P.length):key.slice(root.length);
   assert.equal(after.get(archive+suffix),value);
   if(key!==root+'entry')assert.equal(after.has(key),false);
  }else assert.deepEqual(after.get(key),value);
 }
 assert.deepEqual([...after.keys()].filter(k=>k.startsWith('owner-ticket:')||k.startsWith('owner-project-ref:')),[]);
 // Reconstruct the previous release's layout. Derive the exact three moves
 // from the closed journal. No call below may mutate storage or grant access.
 const legacy=new Map(after);
 for(const [key,label] of form){
  legacy.delete(archive+'expired-form-'+label);
  legacy.set(key,prior.get(key));
 }
 const {reader}=await f.loadSynJournalReader();
 const recover=(data,opts={})=>reader.readArchivedExpiredForm({proof,before:successor.I0,
  read:async k=>data.get(k),
  scan:async(prefix,limit)=>new Map([...data].filter(([k])=>k.startsWith(prefix)).slice(0,limit)),
  ...opts});
 assert.deepEqual(await recover(legacy),[...form].map(([key,label])=>[key,archive+'expired-form-'+label,prior.get(key)]));
 await assert.rejects(recover(legacy,{before:plan.C1}));
 for(const k of Object.keys(proof))await assert.rejects(recover(legacy,{proof:{...proof,[k]:'other'}}));
 for(const k of [archive+'cleanup-receipt',archive+'capsule',...form.keys()]){
  const missing=new Map(legacy);
  missing.delete(k);
  await assert.rejects(recover(missing));
 }
 for(const key of ['owner-ticket:'+ticketHash+':use',archive+'expired-form-source',
  'connection-preparation:'+preconnectionId+':record']){
  await assert.rejects(recover(new Map([...legacy,[key,'unexpected']])));
 }

 assert.equal(await f.stub.archiveRestored(input),false);
 assert.deepEqual(new Map(await f.stub.snapshot()),after);
 assert.equal(f.activations.length,1);assert.equal(f.restores.length,1);
},'archive-restored-preparation'));
for(const sent of [false,true,'recovered'])test(sent==='recovered'
 ?'expired applied deployment without ACK preserves the original send after independent recovery'
 :sent
 ?'expired unacknowledged activation preserves its exact send and closed arm'
 :'expired unissued activation archives the original arm and leaves the upload receipt intact',()=>using(async f=>{
 if(sent==='recovered')f.alarmMode='activation-ack-lost';
 else if(sent)f.alarmMode='activation-http-rejected';
 else f.gateMode='operator-pointer';
 assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');
 const armed=new Map(await f.stub.snapshot());
 if(sent==='recovered'){
  assert.equal(f.activations.length,1);assert.equal(f.pointerMode,'candidate');
  assert.equal(armed.has(P+'activation-ack'),false);f.pointerMode='baseline';
 }
 const plan=JSON.parse(armed.get(P+'plan'));
 f.alarmMode='schedule';
 for(const at of [plan.C0+1,plan.C0+60001,plan.C0+120001]){
  assert.equal((await f.alarmAt(at)).status,'admin_pending');
 }
 assert.equal(await f.stub.alarmInfo(),null);
 const prior=new Map(await f.stub.snapshot()),initial='afw.finite-initial-preparation.v1:';
 const previousEntry=prior.get(initial+'entry'),claim=JSON.parse(prior.get(initial+'once'));
 const upload='afw.finite-initial-upload.v1:'+plan.entryHash+':';
 const closedArm={
  planHash:plan.recordHash,stateHash:JSON.parse(prior.get(P+'state')).recordHash,
  armHash:JSON.parse(prior.get(P+'arm-ack')).recordHash,
  ...sent?{activationSendHash:JSON.parse(prior.get(P+'activation-send')).recordHash}:{}
 };
 const acceptedUpload={
  versionId:plan.candidateVersionId,materialHash:plan.materialHash,backupHash:plan.manifestHash,
  sendHash:JSON.parse(prior.get(upload+'send')).recordHash,ackHash:JSON.parse(prior.get(upload+'ack')).recordHash,
  receiptHash:JSON.parse(prior.get(upload+'receipt')).recordHash,closedArm
 };
 const fingerprint=createHash('sha256').update(['afw.finite-interrupted-records.v1',plan.entryHash,claim.claimHash].join('\n')).digest('hex');
 const input={previousEntry,acceptedUpload,fingerprint,
  successor:{commandId:plan.commandId+1,initialInstanceId:'afw-finite-initial-'+'a'.repeat(64),I0:plan.C1+1}};
 assert.equal(await f.stub.archiveInactiveUpload({...input,acceptedUpload:{...acceptedUpload,closedArm:{...closedArm,stateHash:'0'.repeat(64)}}}),false);
 assert.deepEqual(new Map(await f.stub.snapshot()),prior);
 assert.equal(await f.stub.archiveInactiveUpload({...input,acceptedUpload:{
  materialHash:plan.materialHash,versionId:plan.candidateVersionId,requireNeverActivated:true}}),false);
 const db=prior;
 const {reader}=await f.loadSynJournalReader();
 const inspectArm=at=>reader.inspectPriorFinitePreparation({storage:{transaction:fn=>fn({
  get:async k=>Array.isArray(k)?new Map(k.filter(x=>db.has(x)).map(x=>[x,db.get(x)])):db.get(k),
  list:async({prefix,limit})=>new Map([...db].filter(([k])=>k.startsWith(prefix)).slice(0,limit)),
  getAlarm:async()=>null
 })},check:()=>at});
 const spent=await inspectArm(plan.C1+1);
 assert.equal('neverActivatedHash' in spent,false);
 assert.equal('pendingUpload' in spent,false);
 if(sent)assert.equal('inactiveArm' in spent,false);
 else{
  const {materialHash,closedArm:anchors,...uploadPins}=acceptedUpload;
  assert.equal(materialHash,spent.materialHash);
  assert.deepEqual(spent.inactiveArm,{...anchors,...uploadPins});
  await assert.rejects(inspectArm(plan.C1));
  const copy=new Map(db);
  db.set(P+'other','unexpected');
  await assert.rejects(inspectArm(plan.C1+1));
  db.delete(P+'other');
  db.set(P+'activation-send','uncertain');
  assert.equal('inactiveArm' in await inspectArm(plan.C1+1),false);
  db.delete(P+'activation-send');
  db.delete(upload+'ack');
  await assert.rejects(inspectArm(plan.C1+1));
  db.set(upload+'ack',copy.get(upload+'ack'));
  assert.deepEqual(db,copy);
 }
 if(sent){
  const uncertain={...closedArm};
  delete uncertain.activationSendHash;
  assert.equal(await f.stub.archiveInactiveUpload({...input,acceptedUpload:{...acceptedUpload,closedArm:uncertain}}),false);
  assert.equal(await f.stub.archiveInactiveUpload({...input,acceptedUpload:{...acceptedUpload,closedArm:{...closedArm,activationSendHash:'0'.repeat(64)}}}),false);
  await f.stub.seed([[P+'activation-ack','unexpected later ACK']]);
  assert.equal(await f.stub.archiveInactiveUpload(input),false);
  await f.stub.mutateCleanup('activation-ack','delete');
 }else{
  await f.stub.seed([[P+'activation-send','an unresolved send']]);
  assert.equal(await f.stub.archiveInactiveUpload(input),false);
  await f.stub.mutateCleanup('activation-send','delete');
 }
 assert.deepEqual(new Map(await f.stub.snapshot()),prior);
 assert.equal(await f.stub.archiveInactiveUpload(input),true,'only the exact expired journal qualifies');
 const archived=new Map(await f.stub.snapshot()),history='afw.finite-initial-history.v1:'+plan.entryHash+':';
 for(const key of ['plan','state','arm-ack',...sent?['activation-send']:[]]){
  assert.equal(archived.get(history+'cleanup-'+key),prior.get(P+key));
  assert.equal(archived.has(P+key),false);
 }
 assert.equal(archived.get(history+'entry'),previousEntry);
 assert.equal(archived.get(upload+'receipt'),prior.get(upload+'receipt'));
 assert.equal(f.activations.length,sent==='recovered'?1:0);
 assert.equal(f.restores.length,0);
},'archive-unissued-activation'));

test('sealed never-activated alarm releases only the exact inactive upload after C1',()=>using(async f=>{
 const plan=await prepared(f);
 assert.equal((await f.alarmAt(plan.C0+1)).status,'never_activated');
 const db=new Map(await f.stub.snapshot()),initial='afw.finite-initial-preparation.v1:';
 const {reader}=await f.loadSynJournalReader();
 const inspect=()=>reader.inspectPriorFinitePreparation({storage:{transaction:fn=>fn({
  get:async k=>Array.isArray(k)?new Map(k.filter(x=>db.has(x)).map(x=>[x,db.get(x)])):db.get(k),
  list:async({prefix,limit})=>new Map([...db].filter(([k])=>k.startsWith(prefix)).slice(0,limit)),
  getAlarm:async()=>null
 })},check:()=>{}});
 const seen=await inspect();
 assert.equal(seen.neverActivatedHash,JSON.parse(db.get(P+'receipt')).recordHash);
 const claim=JSON.parse(db.get(initial+'once'));
 const fingerprint=createHash('sha256').update(['afw.finite-interrupted-records.v1',plan.entryHash,claim.claimHash].join('\n')).digest('hex');
 const acceptedUpload={versionId:plan.candidateVersionId,materialHash:plan.materialHash,requireNeverActivated:true};
 const opts={previousEntry:db.get(initial+'entry'),acceptedUpload,fingerprint,
  successor:{I0:plan.C1+1,commandId:plan.commandId+1,initialInstanceId:'afw-finite-initial-'+'a'.repeat(64)}};
 for(const patch of [{fingerprint:'0'.repeat(64)},{successor:{...opts.successor,I0:plan.C1}},
    {acceptedUpload:{...acceptedUpload,versionId:plan.baselineVersionId}},
    {acceptedUpload:{...acceptedUpload,materialHash:'0'.repeat(64)}}])
  assert.equal(await f.stub.archiveInactiveUpload({...opts,...patch}),false);
 await f.stub.seed([[P+'activation-send','unexpected']]);
 assert.equal(await f.stub.archiveInactiveUpload(opts),false);
 await f.stub.mutateCleanup('activation-send','delete');
 const state=JSON.parse(db.get(P+'state'));
 const damaged=sealCleanup('State',{planHash:state.planHash,status:'complete',deliveries:state.deliveries,nextAt:null,previousHash:'0'.repeat(64)});
 await f.stub.seed([[P+'state',encodeCleanup('State',damaged)]]);
 assert.equal(await f.stub.archiveInactiveUpload(opts),false);
 await f.stub.seed([[P+'state',db.get(P+'state')]]);
 assert.deepEqual(new Map(await f.stub.snapshot()),db);
 assert.equal(await f.stub.archiveInactiveUpload(opts),true);
 const after=new Map(await f.stub.snapshot()),history='afw.finite-initial-history.v1:'+plan.entryHash+':';
 for(const k of ['plan','state','arm-ack','receipt']){
  assert.equal(after.get(history+'cleanup-'+k),db.get(P+k));
  assert.equal(after.has(P+k),false);
 }
 assert.equal(await f.stub.archiveInactiveUpload(opts),false);
 assert.equal(f.activations.length,0);
 assert.equal(f.restores.length,0);
},'archive-unissued-activation'));
