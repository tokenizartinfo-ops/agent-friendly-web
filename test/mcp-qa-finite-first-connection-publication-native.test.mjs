import {sealFiniteInitialCleanupRecord as sealState,encodeFiniteInitialCleanupRecord as encodeState} from '../lib/mcp-qa-finite-initial-cleanup-records.mjs';
import {recoveredPreparation,verifyIndependentChain} from '../lib/mcp-qa-finite-independent-history.mjs';

test('independent recovery pins the entire deployed chain and the exact expiry',()=>{
 const p=recoveredPreparation;
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt],
  [p.connectionId,p.connectionVersionId,'2026-12-13T00:57:21.682496Z'],
  [p.activationId,p.versionId,'2026-12-13T00:56:22.480248Z'],
  [p.baselineDeploymentId,p.baselineVersionId,'2026-12-12T21:56:33.425625Z']
 ].map(([id,version_id,created_on])=>({id,created_on,strategy:'percentage',versions:[{version_id,percentage:100}]}));
 rows[0].annotations={'workers/message':'AFW independent safety restore 7663201222 a42c6ce'};
 const v={id:p.connectionVersionId,created_on:p.connectionCreatedOn,urls:[]},before=Date.parse(p.recoveredAt)+1;
 assert.deepEqual(verifyIndependentChain(rows,v,before),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 for(const change of [r=>r.reverse(),r=>r.pop(),r=>r.push(r[1]),r=>delete r[0].annotations,
  r=>r[1].versions[0].percentage=99,r=>r[2].versions[0].version_id=p.baselineVersionId,
  r=>r[0].id=p.baselineDeploymentId,r=>r[3].created_on=p.recoveredAt]){
  const copy=structuredClone(rows);change(copy);assert.throws(()=>verifyIndependentChain(copy,v,before));
 }
 assert.throws(()=>verifyIndependentChain(rows,v,before-1));
 assert.throws(()=>verifyIndependentChain(rows,{...v,urls:['preview']},before));
});

test('independent recovery preserves the installed choice and rejects partial history',{timeout:120000},async t=>{
 const f=await fixture(t);
 await f.stub.firstConnectionConfigure('normal');
 const response=await approveFirstConnection(f);
 assert.equal(response.status,200);
 await response.body?.cancel();
 const probe=await readFirstConnectionProbe(f);
 assert.equal(receipts(probe).length,1);
 await checkIndependentArchive(f,probe,JSON.parse(receipts(probe)[0][1]));
 await checkAlarmArchive(f,probe,JSON.parse(receipts(probe)[0][1]));
});

async function checkIndependentArchive(f,probe,receipt){
 const all=new Map(probe.rows),root='afw.finite-initial-preparation.v1:',cleanup='afw.finite-initial-cleanup.v1:';
 const read=k=>JSON.parse(all.get(k));
 const capsule=read(root+'capsule'),plan=read(cleanup+'plan'),entry=read(root+'entry');
 const state=sealState('State',{planHash:plan.recordHash,deliveries:3,status:'admin_pending',nextAt:null,
  previousHash:read(cleanup+'state').recordHash});
 all.set(cleanup+'state',encodeState('State',state));
 const actorId=read('connection-preparation:'+capsule.preconnectionId+':source').source.actorId;
 const pin={entryHash:entry.entryHash,commandId:entry.commandId,sourceRevision:entry.sourceRevision,I0:entry.I0,
  materialHash:capsule.materialHash,claimHash:read(root+'once').claimHash,planHash:plan.recordHash,
  capsuleHash:capsule.capsuleHash,stateHash:state.recordHash,versionId:capsule.activatedVersionId,
  activationId:capsule.activatedDeploymentId,baselineVersionId:plan.baselineVersionId,baselineDeploymentId:plan.baselineDeploymentId,
  connectionId:receipt.deploymentId,connectionVersionId:receipt.versionId,recoveredAt:new Date(capsule.C1+1).toISOString()};
 const {archiveRestoredInitialEntry:archive,recoveredPreparation:proof}=await f.loadSynIndependentArchive(pin);
 assert.deepEqual(proof,pin);
 async function attempt(mutate=()=>{},alarm=null){
  const rows=new Map(all);mutate(rows);
  let writes=0;
  const tx={get:k=>rows.get(k),getAlarm:()=>alarm,list:({prefix,limit})=>new Map([...rows].filter(([k])=>k.startsWith(prefix)).slice(0,limit)),
   put(k,v){writes++;rows.set(k,v);},delete(k){writes++;return rows.delete(k);}};
  try{
   await archive({tx,check(){},previousEntry:all.get(root+'entry'),proof,actorId,
    successor:{commandId:entry.commandId+1,initialInstanceId:'next',I0:capsule.C1+100}});
  }catch(e){if(writes)assert.fail('unexpected partial archive');throw e;}
  return rows;
 }
 const dest='afw.finite-initial-history.v1:'+pin.entryHash+':',rows=await attempt();
 const outcome=JSON.parse(rows.get(dest+'independent-recovery'));
 assert.equal(outcome.alarmReceipt,null);assert.equal(outcome.authorizesEffects,false);
 assert.equal(rows.get(dest+'cleanup-state'),all.get(cleanup+'state'));
 assert(!rows.has(dest+'cleanup-receipt'));
 for(const [k,v] of all)if(k.startsWith('afw.finite-policy-effect.v1:')){
  assert(!rows.has(k));assert([...rows].some(([key,raw])=>key.startsWith(dest+'spent-')&&raw===v));
  await assert.rejects(attempt(m=>m.delete(k)));
  await assert.rejects(attempt(m=>m.set(k,'malformed')));
 }
 for(const key of ['afw.qa-finite-trial.v1:head','afw.finite-preparation-issuer.v1:grant','afw.finite-owner-cleanup.v1:unexpected',
  cleanup+'restore-send',cleanup+'receipt',dest+'entry','afw.finite-preparation-notice.v1:unexpected']){
  await assert.rejects(attempt(m=>m.set(key,'present')));
 }
 await assert.rejects(attempt(undefined,entry.I0+900000));
 await assert.rejects(attempt(m=>m.set(cleanup+'state',new Map(probe.rows).get(cleanup+'state'))));
}
import {createHash} from 'node:crypto';
import {Client,StreamableHTTPClientTransport} from '@modelcontextprotocol/client';
import test from 'node:test';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {mkdir,writeFile} from 'node:fs/promises';
import {initialHash} from '../lib/mcp-qa-finite-initial-material-records.mjs';
import {hashFinitePreparationRecord,hashFinitePolicyEffectIdentity} from '../lib/mcp-qa-finite-preparation-records.mjs';
import {inspectClosedForm} from '../lib/mcp-qa-finite-closed-form.mjs';
import {initialEntryHarness} from './fixtures/finite-initial-entry-world.mjs';
import {plain,approveFirstConnection,prepareNoticesStage,adoptNoticesStage,readFirstConnectionProbe,setFirstConnectionFault} from './fixtures/finite-first-connection-publication.mjs';
const O='https://delegated-canary.agentfriendlyweb.dev';
async function fixture(t,options){
 const f=await initialEntryHarness('first-connection-publication',options);
 t.after(async()=>{console.info('T2 native stage','teardown-start');try{if(!f.mountFailed){await f.stub.firstConnectionRestore();await f.stub.restoreMethods();}console.info('T2 native stage','teardown-restored');}finally{await f.mf.dispose();console.info('T2 native stage','teardown-disposed');await f.cleanup();console.info('T2 native stage','teardown-done');}});
 await f.stub.configure('normal');
 console.info('T2 native stage','upstream-start');const initial=await plain(f.stub.invoke(f.refs));console.info('T2 native stage','upstream-done:'+initial.status);if(initial.status!=='material_recorded'){const seen=await plain(f.stub.snapshot());console.info('T2 upstream DATA inspection',JSON.stringify({requests:f.providerRegistry.requests.map(({url,method})=>({method,path:new URL(url).pathname})),responses:f.providerRegistry.responses,rows:seen.map(([key])=>key),stats:await plain(f.stub.stats()),M:{sha256:f.firstConnectionBuild.M.sha256,bytes:f.firstConnectionBuild.M.bytes},QA:{sha256:f.firstConnectionBuild.QA.sha256,bytes:f.firstConnectionBuild.QA.bytes}}));}assert.equal(initial.status,'material_recorded',JSON.stringify(initial));await f.stub.restoreMethods();await f.mountFirstConnection();
 const rows=await plain(f.stub.snapshot()),capsule=JSON.parse(rows.find(([key])=>key.endsWith(':capsule'))[1]);
 assert.equal(f.uploads.length,1);assert.equal(f.activations.length,1);assert.equal(f.phaseCurrent,undefined);
 assert.equal(capsule.moduleHash,f.firstConnectionBuild.residency.module.sha256);
 assert.equal(f.uploaded.modules[0].content_base64,gunzipSync(Buffer.from(f.resident.content,'base64')).toString('base64'));
 return f;
}
test('T2 finite dispatch never falls through ordinary',{timeout:120000},async t=>{
 const f=await fixture(t),spy=f.negative;
 const cases=[
  [O+'/connections/finite-prepare?x=1',{}],[O+'/connections/finite-prepare#bad',{}],
  ['https://other.invalid/connections/finite-prepare',{}],[O+'/connections/finite-prepare',{method:'DELETE'}],
  [O+'/connections',{}],[O+'/connections/revoke',{method:'POST'}],[O+'/monitoring/revoke',{method:'POST'}],
  [O+'/authorize?bad=1',{method:'DELETE'}],[O+'/monitoring?x=1',{}],[O+'/monitoring/grant',{method:'GET'}]
 ];
 for(const [url,options]of cases){const r=await spy.fetch(url,options);assert.notEqual(r.status,200,url);await r.body?.cancel();}
 for(const fault of ['qa-absent','version','actor','version-drift']){
  await setFirstConnectionFault(f,fault);const r=await spy.fetch(O+'/connections/finite-prepare');assert.notEqual(r.status,200,fault);await r.body?.cancel();
 }
 await setFirstConnectionFault(f,'oauth-open');
 for(const path of ['/authorize?bad=1','/monitoring','/monitoring/grant']){const r=await spy.fetch(O+path,path.endsWith('grant')?{method:'POST',headers:{Origin:O,'Content-Type':'application/x-www-form-urlencoded'},body:'handle='+'a'.repeat(43)}:{});assert.notEqual(r.status,200,path);await r.body?.cancel();}
 const oauthOnly=await readFirstConnectionProbe(f);
 assert(!oauthOnly.native.calls.some(c=>c.url==='https://afw-private.invalid/_finite-owner/monitoring'),'OAuth alone keeps monitoring closed');
 await setFirstConnectionFault(f,'notices-open');
 const notices=await spy.fetch(O+'/monitoring');assert.notEqual(notices.status,200);await notices.body?.cancel();
 const probe=await readFirstConnectionProbe(f);assert.equal(probe.negative.ordinary,0,'finite paths never enter ordinary handler before SQL');assert.equal(probe.negative.sql,0,'zero ordinary SQL');assert.equal(probe.effects,0);assert.equal(probe.uploads,1);assert.equal(probe.activations,1);
 assert(probe.native.calls.some(c=>c.url==='https://afw-private.invalid/_finite-owner/monitoring'),'Both finite notice flags reach QA without bypassing the native gate');
 const target='https://afw-private.invalid/_finite-owner/';
 for(const url of [target+'unknown',target+'choice?x=1',target+'monitoring/revoke']){const r=await f.stub.fetch(url,{method:'POST'});assert.notEqual(r.status,200);await r.body?.cancel();}
 console.info('T2 negative bundle',JSON.stringify({spyHash:f.firstConnectionBuild.spyHash,probe:{...probe,rows:undefined,providerRequests:undefined,native:{...probe.native,business:undefined}}}));
});
test('T2 closed mounted conduits cannot authorize business',{timeout:120000},async t=>{
 const f=await fixture(t);
 const response=await f.call('/connections/finite-prepare');assert.notEqual(response.status,200,'unsigned choice cannot approve');await response.body?.cancel();
 const before=await readFirstConnectionProbe(f);assert.equal(before.native.calls.filter(c=>c.url.endsWith('/choice')).length,1,'actual closed M dispatches to actual QA receiver');
 for(const path of ['/authorize','/monitoring','/monitoring/grant']){const r=await f.call(path,path.endsWith('/grant')?{method:'POST'}:{});assert.notEqual(r.status,200);await r.body?.cancel();}
 const p=await readFirstConnectionProbe(f);assert.equal(p.native.calls.length,before.native.calls.length,'closed OAuth/notice denied before QA');assert.equal(p.effects,0);assert.deepEqual(p.native.business,[]);assert.equal(p.uploads,1);assert.equal(p.activations,1);
 const rows=p.rows,capsule=JSON.parse(rows.find(([k])=>k.endsWith(':capsule'))[1]);assert.equal(p.native.alarm,capsule.C0);assert.equal(capsule.C0,capsule.I0+900000);assert.equal(capsule.C1,capsule.C0+180000);
 const plan=JSON.parse(rows.find(([k])=>k==='afw.finite-initial-cleanup.v1:plan')[1]);assert.equal(plan.configuration.bindings.find(b=>b.name==='AFW_DELEGATED_OAUTH_ENABLED').text,'false');
 assert.equal(f.phaseCurrent,undefined);assert.equal(f.firstConnectionBuild.M.sha256,f.resident.module.sha256);
 assert(f.firstConnectionBuild.M.inputs.includes('worker/mcp-own/finite.mjs'));assert(!f.firstConnectionBuild.M.inputs.includes('lib/mcp-qa-finite-candidate-residency.mjs'));
 assert(f.firstConnectionBuild.QA.inputs.includes('lib/mcp-qa-finite-candidate-residency.mjs'));
 console.info('T2 initial native build',JSON.stringify({...f.firstConnectionBuild,residency:{...f.resident,content:undefined},M:{...f.firstConnectionBuild.M,inputs:f.firstConnectionBuild.M.inputs.length},QA:{...f.firstConnectionBuild.QA,inputs:f.firstConnectionBuild.QA.inputs.length},requests:p.providerRequests.length}));
});


/** Node assertion over passive actual native observations; never product authority. */
function assertNativePublicationOrder(trace,rows,requests){
 const sha=value=>createHash('sha256').update(value).digest('hex'),prefix='native publication order: ';
 const indexed=trace.map((event,index)=>({...event,index}));
 const one=(values,label)=>{assert.equal(values.length,1,prefix+label+' must be unique');return values[0];};
 const response=one(indexed.filter(e=>e.kind==='native-response-return'&&e.originalMethod==='POST'&&e.status===200),'actual successful QA response');
 assert.equal(typeof response.requestId,'string');assert(response.requestId.length>0,prefix+'original request ID');
 const events=indexed.filter(e=>e.requestId===response.requestId);
 const records=rows.filter(([key])=>key.startsWith('afw.finite-policy-effect.v1:'));
 const readRow=key=>{const row=one(records.filter(([k])=>k===key),key);return {key,raw:row[1],value:JSON.parse(row[1]),valueHash:sha(row[1])};};
 const sendFor=effect=>{const row=one(records.filter(([key,raw])=>key.endsWith(':send')&&JSON.parse(raw).effect===effect),effect+' own SEND');return readRow(row[0]);};
 const uploadSend=sendFor('upload'),activationSend=sendFor('activation');
 const receipt=readRow(activationSend.key.slice(0,-4)+'receipt');
 const durability=(record,label,before)=>{
  const matches=kind=>events.filter(e=>e.kind===kind&&e.key===record.key&&e.valueHash===record.valueHash);
  const put=one(matches('put-settled'),label+' actual native put'),commit=one(matches('transaction-settled'),label+' actual native commit');
  assert(put.index<commit.index&&commit.index<before,prefix+label+' put/commit before next boundary');
  const sync=matches('sync-settled').find(e=>e.index>commit.index&&e.index<before);assert(sync,prefix+label+' settled sync before next boundary');
  const direct=matches('get-settled').find(e=>e.scope==='storage'&&e.index>sync.index&&e.index<before),transaction=matches('readback-transaction-settled').find(e=>e.index>sync.index&&e.index<before&&matches('get-settled').some(g=>g.scope==='transaction'&&g.transactionId===e.transactionId&&g.index>sync.index&&g.index<e.index)),read=direct??transaction;assert(read,prefix+label+' exact completed native readback after sync before next boundary');
  return {key:record.key,valueHash:record.valueHash,put:put.index,commit:commit.index,sync:sync.index,read:read.index,readApi:direct?'storage.get':'read-only storage.transaction',readTransactionId:direct?null:transaction.transactionId};
 };
 const flows=[];
 for(const [effect,send]of [['upload',uploadSend],['activation',activationSend]]){
  const ack=readRow(send.key.slice(0,-4)+'ack'),identity={kind:'connection',preconnectionId:send.value.preconnectionId,sourceRevision:send.value.sourceRevision,stage:'connection',effect};
  assert.equal(send.key,'afw.finite-policy-effect.v1:'+hashFinitePolicyEffectIdentity(identity)+':send',prefix+effect+' original journal identity');
  assert.equal(ack.value.sendHash,hashFinitePreparationRecord('ConnectionSend',send.value),prefix+effect+' ACK links actual own SEND');
  const invocation=one(events.filter(e=>e.kind==='native-invocation'&&e.effect===effect),effect+' actual fetch invocation');
  const wire=one(requests.filter(r=>r.method==='POST'&&r.url===invocation.url),effect+' actual provider request');
  assert.equal(invocation.method,wire.method,prefix+effect+' actual method');assert.equal(invocation.bodyHash,sha(wire.body),prefix+effect+' actual body hash');
  assert.equal(send.value.requestHash,initialHash('afw.finite-policy-request.v1',{method:wire.method,path:wire.url,body:JSON.parse(wire.body),baselineVersionId:send.value.baselineVersionId,baselineDeploymentId:send.value.baselineDeploymentId}),prefix+effect+' SEND binds actual wire');
  const headers=one(events.filter(e=>e.kind==='native-result-enter'&&e.effect===effect),effect+' captured native response');
  const result=one(events.filter(e=>e.kind==='native-operation-settled'&&e.effect===effect),effect+' fulfilled original operation');
  assert(invocation.index<headers.index&&headers.index<result.index,prefix+effect+' invocation then response then body/cancel/result settlement');
  assert.equal(result.resourceId,ack.value.resourceId,prefix+effect+' ACK resource from actual normal result');
  const next=effect==='upload'?one(events.filter(e=>e.kind==='transaction-settled'&&e.key===activationSend.key&&e.valueHash===activationSend.valueHash),'activation SEND commit').index:one(events.filter(e=>e.kind==='transaction-settled'&&e.key===receipt.key&&e.valueHash===receipt.valueHash),'receipt commit').index;
  const sendOrder=durability(send,effect+' SEND',invocation.index),ackOrder=durability(ack,effect+' ACK',next);
  assert(result.index<ackOrder.put,prefix+effect+' actual result before ACK put');
  flows.push({effect,sendHash:hashFinitePreparationRecord('ConnectionSend',send.value),send:sendOrder,invocation:invocation.index,headers:headers.index,result:result.index,resourceId:result.resourceId,ack:ackOrder});
 }
 assert(flows[0].ack.read<flows[1].send.put,prefix+'upload ACK durability before activation SEND');
 assert.equal(receipt.value.versionId,flows[0].resourceId,prefix+'receipt upload ID');assert.equal(receipt.value.deploymentId,flows[1].resourceId,prefix+'receipt deployment ID');
 assert.equal(receipt.value.baselineVersionId,uploadSend.value.baselineVersionId,prefix+'receipt original baseline');assert.equal(receipt.value.baselineDeploymentId,activationSend.value.baselineDeploymentId,prefix+'receipt original deployment');
 const receiptOrder=durability(receipt,'receipt',response.index);
 assert(flows[1].ack.read<receiptOrder.put,prefix+'activation ACK durability before receipt put');
 return {requestId:response.requestId,flows,receipt:receiptOrder,success:response.index,status:response.status};
}
function assertPublicationOrderDataSensitivity(trace,rows,requests,actual){
 const checked=[],reject=(name,copy)=>{assert.throws(()=>assertNativePublicationOrder(copy,rows,requests),/native publication order:/,name+' must fail the Node order predicate');checked.push(name);};
 const upload=actual.flows[0],activation=actual.flows[1];
 reject('missing upload SEND sync',trace.filter(e=>!(e.kind==='sync-settled'&&e.key===upload.send.key)));
 const moved=trace.slice(),[invoke]=moved.splice(activation.invocation,1);moved.splice(activation.send.read,0,invoke);reject('activation invocation before SEND readback',moved);
 reject('missing activation ACK sync',trace.filter(e=>!(e.kind==='sync-settled'&&e.key===activation.ack.key)));
 reject('incomplete upload SEND transaction get',trace.filter(e=>!(e.kind==='readback-transaction-settled'&&e.key===upload.send.key)));
 const late=trace.filter(e=>!(['get-settled','readback-transaction-settled'].includes(e.kind)&&e.key===actual.receipt.key));late.push(trace[actual.receipt.read]);reject('receipt readback only after success',late);
 return {kind:'assertion discrimination on DATA copies only',nativeFailureInjected:false,checked};
}

test('initial read form checks immutable versions twice but observes both live deployments throughout',{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('normal');
 const source=(await plain(f.stub.capsuleFacts())).material.ownerSelection;
 const token=await f.enrollmentToken(source),start=f.providerRegistry.requests.length;
 const form=await actualChoice(f,token);
 const trace=f.providerRegistry.requests.slice(start);
 const count=part=>trace.filter(r=>r.method==='GET'&&new URL(r.url).pathname.includes(part)).length;
 const qa='/agent-friendly-web-independent-closure-qa/',canary='/agent-friendly-web-delegated-canary/';
 const checks=count(qa+'deployments');
 assert.equal(count(qa+'versions/'),2);
 assert.equal(count(canary+'versions/'),2);
 assert.equal(checks,10,'two opening reads and two pairs around each of the limiter and ticket operations');
 assert.equal(count(canary+'deployments'),checks);
 assert.equal(count('/tokens/verify'),2*checks);
 assert(!trace.some(r=>r.method==='POST'));
 const state=await readFirstConnectionProbe(f);
 assert.equal(ticketUses(state).length,0);
 assert.equal(effectRows(state).length,0);
 assert.equal(f.activations.length,1);
 // The real rows of this synthetic GET are inspected on copies only, as of
 // the original alarm. The fixture clock and its storage stay untouched.
 const prior=new Map(state.rows),capsule=JSON.parse(prior.get('afw.finite-initial-preparation.v1:capsule'));
 const inspect=(rows=prior,at=capsule.C0+1,check=()=>{})=>inspectClosedForm({
  list:async({prefix,limit})=>{
   assert.equal(limit,2);
   return new Map([...rows].filter(([key])=>key.startsWith(prefix)).slice(0,limit));
  }
 },capsule,at,check);
 assert.equal(await inspect(),'linked');
 assert.equal(await inspect(new Map()),'empty');
 for(const prefix of ['owner-ticket:','owner-project-ref:','connection-preparation:']){
  const key=[...prior.keys()].find(k=>k.startsWith(prefix));
  assert(key);
  const broken=new Map(prior);
  broken.delete(key);
  assert.equal(await inspect(broken),'other');
  broken.set(key,'invalid');
  assert.equal(await inspect(broken),'other');
  assert.equal(await inspect(new Map([...prior,[key+':use','occupied']])),'other');
 }
 const project=[...prior.keys()].find(key=>key.startsWith('owner-project-ref:'));
 const unrelated=new Map(prior);
 unrelated.set(project,JSON.stringify({...JSON.parse(prior.get(project)),preconnectionId:'wrong'}));
 assert.equal(await inspect(unrelated),'other');
 assert.equal(await inspect(new Map([...prior,['connection-approval:conflict','occupied']])),'other');
 await assert.rejects(inspect(prior,capsule.C0-1));
 await assert.rejects(inspect(prior,capsule.C1));
 await assert.rejects(inspect(prior,capsule.C0+1,()=>{throw Error('clock');}),/clock/);
 assert.deepEqual([...prior],state.rows);
 // A lost response cannot mint a second ticket, replace the original or grant access.
 const lost=await f.call('/connections/finite-prepare',{headers:{'Cf-Access-Jwt-Assertion':token}});
 assert.equal(lost.status,503);assert.equal(lost.headers.get('set-cookie'),null);
 await lost.body?.cancel();
 assert.deepEqual((await readFirstConnectionProbe(f)).rows,state.rows);
 // Even the same user cannot get the prepared form from an earlier request's proof.
 f.ownerFault='qa-module';
 const changed=await f.call('/connections/finite-prepare',{headers:{'Cf-Access-Jwt-Assertion':token,Cookie:form.cookie}});
 assert.equal(changed.status,503);await changed.body?.cancel();
 assert.deepEqual((await readFirstConnectionProbe(f)).rows,state.rows);
});

test('initial form rejects QA deployment drift on the first live check after the opening pair',{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('normal');
 const source=(await plain(f.stub.capsuleFacts())).material.ownerSelection;
 // The existing fixture changes the deployment when its counter reaches two.
 f.phaseQaObservation=-1;f.phaseDrift='qa-pointer';
 const res=await f.call('/connections/finite-prepare',{headers:{'Cf-Access-Jwt-Assertion':await f.enrollmentToken(source)}});
 assert.equal(res.status,503);assert.equal(res.headers.get('set-cookie'),null);
 await res.body?.cancel();
 assert.equal(f.phaseQaObservation,2);
 const state=await readFirstConnectionProbe(f);
 assert(!state.rows.some(([key])=>key.startsWith('owner-ticket:')));
 assert.equal(effectRows(state).length,0);
 assert.equal(f.activations.length,1);
});

test('compact provider receipt at owner connection matches the active deployment',{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('normal');
 f.compactDeployment='both';
 // Real Workers API reads are not instantaneous. Preserve all authorization
 // and pointer checks while avoiding repeated multi-megabyte module reads.
 const before=f.providerRegistry.requests.length;
 f.ioDelay=90;
 f.inactiveFrom=before;
 f.inactiveModuleDelay=1150;
 f.activeModuleDelay=1600;
 const owner=(await plain(f.stub.capsuleFacts())).material.ownerSelection;
 const token=await f.firstConnectionToken(owner,{expiresAt:Math.floor((Date.now()+120000)/1000)});
 const response=await approveFirstConnection(f,{token});
 try{
  assert.equal(response.status,200);
  assert.equal(f.activations.length,2);
  const reads=f.providerRegistry.requests.slice(before).filter(r=>r.method==='GET');
  const count=part=>reads.filter(r=>new URL(r.url).pathname.includes(part)).length;
  const qa='/agent-friendly-web-independent-closure-qa/';
  const modules=count(qa+'versions/'),pointers=count(qa+'deployments');
  assert(modules>=4&&pointers>modules*2,'fresh proofs on GET and POST, live pointers throughout');
  assert(count('/tokens/verify')>=2*pointers,'reader and publisher still verified');
  assert(f.ioWaits.length>0);
  // Owner and provider each inspect the new active bytes independently.
  // The timeline still reads the live pointer on both sides of the fence.
  const trace=f.providerRegistry.requests.slice(before);
  const split=trace.findIndex(r=>r.method==='POST'&&new URL(r.url).pathname.endsWith('/deployments'));
  assert(split>0);
  const after=trace.slice(split+1).filter(r=>r.method==='GET').map(r=>new URL(r.url).pathname);
  const live='/agent-friendly-web-delegated-canary/';
  assert.equal(after.filter(p=>p.endsWith(live+'versions/'+f.uploaded.id)).length,2);
  assert(after.filter(p=>p.endsWith(live+'deployments')).length>=5);
  assert.equal(f.activeReads,2);
  // Both live QA observations must start before the second slow module
  // returns. Its bytes remain mandatory before any receipt can be written.
  assert.equal(f.qaReadsDuringActivation,2,'both live snapshots overlap the owner module read');
  assert(f.inactiveReads>=3,'two independent reads and the provider verification ran before activation');
  const writes=f.providerRegistry.requests.slice(before).filter(r=>r.method==='POST').map(r=>new URL(r.url).pathname.split('/').at(-1));
  assert.deepEqual(writes,['versions','deployments']);
  console.info('AFW choice regression',JSON.stringify({modules,pointers,readCount:reads.length}));
 }
 finally{await response.body?.cancel();}
});

for(const variant of ['ok','issuer','notice','project','malformed-issuer','malformed-notice'])test('pre-upload owner checks join distinct primary sessions after enrollment: '+variant,{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('enrollment-join-'+variant);
 const r=await approveFirstConnection(f);
 try{
  const seen=await plain(f.stub.firstConnectionState()),probe=await readFirstConnectionProbe(f);
  assert.equal(seen.sendJoined,true,'all three independent reads started before any one could finish');
  for(const part of ['issuer','notice','project'])assert(seen.sendsObserved[part]>=1,part);
  if(variant==='ok'){
   const {issuer,notice,project}=seen.sendsObserved;
   assert(project>=2,'both owner observations reached the primary');
   assert.equal(issuer,project,'one issuer schema per primary');
   assert.equal(notice,project,'one notice schema per primary');
  }
  if(variant.startsWith('malformed-'))assert.equal(seen.badSchema,variant.slice('malformed-'.length));
  assert.equal(r.status,variant==='ok'?200:503);
  assert.equal(f.uploads.length,variant==='ok'?2:1);
  assert.equal(f.activations.length,variant==='ok'?2:1);
  assert.equal(receipts(probe).length,variant==='ok'?1:0);
  if(variant!=='ok')assert.equal(effectRows(probe).length,0,'no upload or activation SEND after failed read');
 }finally{await r.body?.cancel();}
});

for(const variant of ['ok','pointer','project'])test('post-upload pointer and project are both required before activation: '+variant,{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('project-pointer-'+variant);
 const r=await approveFirstConnection(f);
 try{
  const state=await plain(f.stub.firstConnectionState());
  assert.equal(state.pointerJoined,true);assert.equal(state.projectJoined,true);
  assert.equal(r.status,variant==='ok'?200:503);
  assert.equal(f.activations.length,variant==='ok'?2:1);
  assert.equal(receipts(await readFirstConnectionProbe(f)).length,variant==='ok'?1:0);
 }finally{await r.body?.cancel();}
});

for(const variant of ['ok','credential1','credential2','qa','canary'])test('same POST joins live credential and deployment checks after upload: '+variant,{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('live-read-'+variant);
 const r=await approveFirstConnection(f);
 try{
  const seen=await plain(f.stub.firstConnectionState());
  assert.equal(seen.liveJoined,true);
  assert.equal(r.status,variant==='ok'?200:503);
  assert.equal(f.activations.length,variant==='ok'?2:1);
  assert.equal(receipts(await readFirstConnectionProbe(f)).length,variant==='ok'?1:0);
 }finally{await r.body?.cancel();}
});

for(const variant of ['ok','issuer','notice'])test('pre-reservation schema pair joins independently after activation: '+variant,{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('schema-pair-'+variant);
 const r=await approveFirstConnection(f);
 try{
  const seen=await plain(f.stub.firstConnectionState());
  assert.equal(seen.independentSessions,true);
  assert.equal(seen.issuerJoined,true);assert.equal(seen.noticeJoined,true);
  assert.equal(r.status,variant==='ok'?200:503);
  assert.equal(f.activations.length,2);
  assert.equal(receipts(await readFirstConnectionProbe(f)).length,variant==='ok'?1:0);
 }finally{await r.body?.cancel();}
});

test('a changed final backup chunk after activation blocks the receipt',{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('changed-late-backup');
 const r=await approveFirstConnection(f);
 try{
  assert.equal((await plain(f.stub.firstConnectionState())).changedBackup,true);
  assert.equal(r.status,503);assert.equal(f.activations.length,2);
  assert.equal(receipts(await readFirstConnectionProbe(f)).length,0);
 }finally{await r.body?.cancel();}
});

test('a changed second active module read cannot produce the connection receipt',{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('normal');
 f.compactDeployment='both';f.ioDelay=1;f.activeModuleDelay=1;
 f.inactiveFrom=f.providerRegistry.requests.length;f.corruptOwnerRead=true;
 const r=await approveFirstConnection(f);
 try{
  assert.equal(f.activeMismatchInjected,true);
  assert.equal(r.status,503);assert.equal(f.activations.length,2);
  assert.equal(receipts(await readFirstConnectionProbe(f)).length,0);
 }finally{await r.body?.cancel();}
});

test('T3 same initial bytes produce connection and downstream',{timeout:120000},async t=>{
 const f=await fixture(t),before=await readFirstConnectionProbe(f);assert.equal(f.firstConnectionBuild.negativeMutation,null,'positive principal is unmutated');assert.equal(f.firstConnectionBuild.M.sha256,f.resident.module.sha256,'positive initial M matches the exact current compiler input');assert.equal(f.firstConnectionBuild.M.bytes,f.resident.module.bytes);assert(f.firstConnectionBuild.M.bytes<=2097152);await f.stub.firstConnectionConfigure('normal');
 const owner=(await plain(f.stub.capsuleFacts())).material.ownerSelection,originalToken=await f.firstConnectionToken(owner,{expiresAt:Math.floor((Date.now()+120000)/1000)}),choiceHeaders={'Cf-Access-Jwt-Assertion':originalToken};
 const foreignUrl='https://foreign.invalid/connections/finite-prepare',foreign=await f.mf.dispatchFetch(foreignUrl,{headers:choiceHeaders});assert.notEqual(foreign.status,200);await foreign.body?.cancel();
 const foreignSpy=await f.negative.fetch(foreignUrl,{headers:choiceHeaders});assert.notEqual(foreignSpy.status,200);await foreignSpy.body?.cancel();
 const originProbe=await readFirstConnectionProbe(f);assert.equal(originProbe.native.calls.length,0,'valid signed foreign URL never reaches QA');assert.equal(originProbe.negative.forwarded,0);assert.equal(originProbe.negative.ordinary,0);assert.equal(originProbe.negative.sql,0);assert.equal(effectRows(originProbe).length,0);
 const response=await approveFirstConnection(f,{token:originalToken});
 if(response.status!==200)console.info('T3 failed continuation observation',JSON.stringify(await plain(f.stub.firstConnectionProbe())));
 assert.equal(response.status,200,'original signed choice must complete native ConnectionReceipt before success');
 const confirmedPage=await response.text();
 assert(confirmedPage.includes('<title>AFW · Configuración de lectura preparada</title>'));
 assert(confirmedPage.includes('<h1>Configuración de lectura preparada</h1>'));
 assert(confirmedPage.includes('elegí Reconectar'));
 assert(confirmedPage.includes('AFW · QA principal'));
 assert(confirmedPage.includes('sin marcar las observaciones'));
 assert.deepEqual([...confirmedPage.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['/connections/finite-prepare']);
 assert(!confirmedPage.includes('chatgpt.com/'));
 const cutoffMarkup='<time datetime="'+new Date(before.native.alarm-510000).toISOString()+'">';
 assert(confirmedPage.includes(cutoffMarkup));
 assert.doesNotMatch(confirmedPage,/<form|<button|<script|name="handle"/i);
 const p=await readFirstConnectionProbe(f);
 assert.equal(p.uploads,before.uploads+1,'new native upload');
 assert.equal(p.activations,before.activations+1,'new native activation');
 const receiptRows=p.rows.filter(([k])=>k.startsWith('afw.finite-policy-effect.v1:')&&k.endsWith(':receipt'));
 assert.equal(receiptRows.length,1,'durable own connection receipt');
 assert.equal(JSON.parse(receiptRows[0][1]).moduleHash,f.firstConnectionBuild.M.sha256);
 assert.equal(f.phaseCurrent,undefined,'no seeded publication authority');
 const connectionTelemetry=await plain(f.stub.firstConnectionState());assert(connectionTelemetry.counts?.get>0);assert(connectionTelemetry.http.length>0);assert(connectionTelemetry.http.every(io=>io.settled&&io.cancelCalls===io.cancelSettled),'success retains every actual native body/cancel settlement');const orderRequests=p.providerRequests.slice(before.providerRequests.length),orderBuild={testRevision:process.env.GITHUB_SHA,negativeMutation:f.firstConnectionBuild.negativeMutation,M:{sha256:f.firstConnectionBuild.M.sha256,bytes:f.firstConnectionBuild.M.bytes},QA:{sha256:f.firstConnectionBuild.QA.sha256,bytes:f.firstConnectionBuild.QA.bytes}};await mkdir('output/task3',{recursive:true});await writeFile('output/task3/native-publication-order.json',JSON.stringify({...orderBuild,stage:'captured before assertions',passiveTrace:connectionTelemetry.trace},null,2));const nativeOrder=assertNativePublicationOrder(connectionTelemetry.trace,p.rows,orderRequests),orderSensitivity=assertPublicationOrderDataSensitivity(connectionTelemetry.trace,p.rows,orderRequests,nativeOrder);console.info('T3 native publication chronology',JSON.stringify(nativeOrder));console.info('T3 chronology DATA sensitivity',JSON.stringify(orderSensitivity));console.info('T3 principal build provenance',JSON.stringify(orderBuild));await writeFile('output/task3/native-publication-order.json',JSON.stringify({...orderBuild,order:nativeOrder,assertionDiscrimination:orderSensitivity,passiveTrace:connectionTelemetry.trace},null,2));const receipt=JSON.parse(receiptRows[0][1]),originalRows=before.rows.filter(([k])=>!k.startsWith('owner-ticket:')&&!k.startsWith('owner-project-ref:')&&!k.startsWith('connection-preparation:'));
 for(const row of originalRows)assert.deepEqual(p.rows.find(([k])=>k===row[0]),row);
 const closedVersion=f.providerRegistry.versions[receipt.baselineVersionId],connectionVersion=f.providerRegistry.versions[receipt.versionId];
 assert.equal(connectionVersion.modules[0].content_base64,closedVersion.modules[0].content_base64);
 const configOnly=structuredClone(closedVersion);configOnly.id=receipt.versionId;configOnly.bindings.find(b=>b.name==='AFW_DELEGATED_OAUTH_ENABLED').text='true';assert.deepEqual(connectionVersion,configOnly);
 // Adoption follows actual POST completion/body settlement and uses only the
 // provider registry's real upload/pointer. QA script and physical references stay.
 await f.adoptConnectionConfiguration();assert.equal(f.transportNormalized,false);
 const postAdoptionBefore=await readFirstConnectionProbe(f),postAdoptionForeign=await f.mf.dispatchFetch(foreignUrl,{headers:choiceHeaders});assert.notEqual(postAdoptionForeign.status,200);await postAdoptionForeign.body?.cancel();assert.equal((await readFirstConnectionProbe(f)).native.calls.length,postAdoptionBefore.native.calls.length);
 await f.adoptConnectionConfiguration({upstream:true});assert.equal(f.transportNormalized,true);
 const normalBefore=await readFirstConnectionProbe(f),foreignOrigin=await f.negative.fetch(O+'/connections/finite-prepare',{headers:{...choiceHeaders,Origin:'https://foreign.invalid'}});assert.notEqual(foreignOrigin.status,200);await foreignOrigin.body?.cancel();const normalAfter=await readFirstConnectionProbe(f);assert.equal(normalAfter.native.calls.length,normalBefore.native.calls.length,'foreign Origin remains denied before QA under native upstream');assert.equal(normalAfter.negative.forwarded,normalBefore.negative.forwarded);assert.equal(normalAfter.negative.ordinary,0);assert.equal(normalAfter.negative.sql,0);
 const actualPrep=p.rows.find(([key])=>key==='connection-preparation:'+receipt.preconnectionId+':record');assert(actualPrep);const narrowed=JSON.parse(actualPrep[1]);assert(narrowed.owner.accessExpiresAt<narrowed.expiresAt+1);assert(narrowed.expiresAt<JSON.parse(before.rows.find(([key])=>key.endsWith(':capsule'))[1]).C0,'valid shorter signed identity narrows original approval');
 f.providerPhase='verification context after connection';const current=await plain(f.stub.firstConnectionContext());assert.equal(current.source?.phase,'read_consent',JSON.stringify(current));f.source=current.source;
 const kv=await f.mf.getKVNamespace('OAUTH_KV','canary-first-connection');
 await kv.put('client:'+f.source.clientId,JSON.stringify({clientId:f.source.clientId,redirectUris:['https://client.example/cb'],clientName:'SYN native client',grantTypes:['authorization_code'],responseTypes:['code'],tokenEndpointAuthMethod:'none',authMethodExplicit:true,registrationDate:Math.floor(Date.now()/1000)}));
 const verifier='v'.repeat(64),challenge=createHash('sha256').update(verifier).digest('base64url'),headers={'Cf-Access-Jwt-Assertion':await f.enrollmentToken(f.source),Cookie:f.choice.cookie};
 const authorization=await f.call('/authorize?'+new URLSearchParams({client_id:f.source.clientId,redirect_uri:'https://client.example/cb',response_type:'code',resource:f.source.resource,scope:'afw:project:read',state:'SYN-state',code_challenge:challenge,code_challenge_method:'S256'}),{redirect:'manual',headers});
 assert.equal(authorization.status,200);const authHtml=await authorization.text(),handle=/name="handle" value="([^"]+)"/.exec(authHtml)?.[1],sdkCookie=authorization.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ');assert(handle&&sdkCookie);
 assert(authHtml.includes(cutoffMarkup));assert(authHtml.includes('<title>AFW · Permitir lectura</title>'));
 assert(authHtml.includes('Expediente de prueba de AFW'));assert(!authHtml.includes('Compartir observaciones'));
 const issued=await f.call('/authorize',{method:'POST',redirect:'manual',headers:{...headers,Origin:O,'Content-Type':'application/x-www-form-urlencoded',Cookie:f.choice.cookie+'; '+sdkCookie},body:new URLSearchParams({handle,decision:'approve',scope:'afw:project:read'})});
 assert.equal(issued.status,302);const code=new URL(issued.headers.get('Location')).searchParams.get('code');assert(code);await issued.body?.cancel();
 const beforeExchange=await plain(f.stub.snapshot()),grantAck=beforeExchange.find(([k])=>k.startsWith('afw.finite-preparation-issuer.v1:')&&k.endsWith(':grant:ack'));
 assert(grantAck);
 const tokenResponse=await f.call('/oauth/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'authorization_code',client_id:f.source.clientId,redirect_uri:'https://client.example/cb',resource:f.source.resource,code,code_verifier:verifier})});
 assert.equal(tokenResponse.status,200);const token=await tokenResponse.json();assert.equal(typeof token.access_token,'string');
 const client=new Client({name:'SYN-native-T3',version:'1.0.0'},{versionNegotiation:{mode:'legacy'}});
 try{await client.connect(new StreamableHTTPClientTransport(new URL(f.source.resource),{requestInit:{headers:{Authorization:'Bearer '+token.access_token,Host:new URL(O).host}},fetch:(url,options)=>{f.providerPhase='MCP';return f.mf.dispatchFetch(String(url),options);}}));const tools=await client.listTools();assert.deepEqual(tools.tools.map(t=>t.name).sort(),['read_project_summary','read_saved_evidence']);const summary=await client.callTool({name:'read_project_summary',arguments:{}});assert.equal(summary.isError,undefined);assert.equal(summary.structuredContent.data.id,f.source.project.projectId);}finally{await client.close();}
 const originalActivation=effectRows(p).filter(([key])=>key.endsWith(':send')).map(([,raw])=>JSON.parse(raw)).find(send=>send.effect==='activation');assert(Date.now()>=originalActivation.deadline,'completed history is observed beyond its original effect window');
 f.providerPhase='verification context after exchange';const actualCurrent=await plain(f.stub.firstConnectionContext());assert.equal(actualCurrent.source?.phase,'read_consent');const afterExchange=await plain(f.stub.snapshot());assert.deepEqual(afterExchange.find(([k])=>k===grantAck[0]),grantAck,'immutable original grant ACK');
 const grant=(await f.db.prepare("SELECT exchanged_at FROM delegated_access_grants WHERE id=?").bind(JSON.parse(beforeExchange.find(([k])=>k.startsWith('afw.finite-preparation-issuer.v1:')&&k.endsWith(':reservation'))[1]).identity.grantId).first());assert.notEqual(grant.exchanged_at,'','real native exchange timestamp');
 const closedNotice=await f.call('/monitoring',{headers});assert.equal(closedNotice.status,503);await closedNotice.body?.cancel();
 const noticeHeaders=await prepareNoticesStage(f,headers),noticeContext=await adoptNoticesStage(f);
 const noticeGet=await f.call('/monitoring',{headers:noticeHeaders});assert.equal(noticeGet.status,200);const noticeHtml=await noticeGet.text(),noticeHandle=/name="handle" value="([^"]+)"/.exec(noticeHtml)?.[1],noticeCookie=noticeGet.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ');assert(noticeHandle&&noticeCookie);
 const noticePost=await f.call('/monitoring/grant',{method:'POST',headers:{...noticeHeaders,Origin:O,'Content-Type':'application/x-www-form-urlencoded',Cookie:noticeHeaders.Cookie+'; '+noticeCookie},body:new URLSearchParams({handle:noticeHandle})});assert.equal(noticePost.status,200);const recorded=await noticePost.text();
 assert(recorded.includes(cutoffMarkup));
 assert.deepEqual([...recorded.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['/connections/finite-prepare','https://agentfriendlyweb.dev/expediente']);
 assert.doesNotMatch(recorded,/<form|<button|<script|name="handle"|http-equiv/i);
 assert(!recorded.includes(noticeHandle));
 const final=await readFirstConnectionProbe(f),link=final.rows.find(([k])=>k==='connection-preparation:'+noticeContext.preconnectionId+':notice');assert(link,'actual native NoticeLink follows actual GET/POST');
 const next=await f.call('/connections/finite-prepare',{headers:noticeHeaders});
 assert.equal(next.status,200,'the recorded notice link exposes the next owner decision');
 const nextHtml=await next.text();assert.match(nextHtml,/Autorizar este único ensayo y su cierre/);
 assert(noticeHtml.includes(cutoffMarkup));assert(nextHtml.includes(cutoffMarkup));
 assert(nextHtml.includes('<title>AFW · Preparar único ensayo finito</title>'));
 assert(nextHtml.includes('<meta name="viewport" content="width=device-width, initial-scale=1">'));
 assert(nextHtml.includes('<form method="post" action="/connections/finite-prepare">'));
 assert(nextHtml.includes('<button type="submit" name="decision" value="approve">'));
 assert.equal((nextHtml.match(/<button /g)??[]).length,1);
 assert.doesNotMatch(nextHtml,/<script|onsubmit=|autofocus|Configuración de lectura preparada/i);
 assert(next.headers.get('set-cookie')?.startsWith('__Host-afw-finite-prepare='));
 assert.equal(f.uploads.length,3);assert.equal(f.activations.length,3);
 for(const {data} of f.uploads)assert.deepEqual(data.containers,[{class_name:'AfwOwnEventNode',name:'agent-friendly-web-delegated-canary-afwowneventnode'}]);
 assert.equal(final.negative.ordinary,0);assert.equal(final.negative.sql,0);
 const telemetry=connectionTelemetry,sends=effectRows(final).filter(([k])=>k.endsWith(':send')).map(([,v])=>JSON.parse(v));console.info('T3 original clock and IO',JSON.stringify({counts:telemetry.counts,http:telemetry.http.reduce((out,io)=>{const key=io.kind+' '+io.method,row=out[key]??={requests:0,bytes:0,reads:0,cancelCalls:0,cancelSettled:0};row.requests++;for(const field of ['bytes','reads','cancelCalls','cancelSettled'])row[field]+=io[field];return out;},{}),originalRoots:p.native.calls.map(c=>({method:c.method,windowMs:c.boundary.deadline-c.boundary.startedAt})),pairs:p.native.observation.filter(v=>v.kind==='pair').map(v=>v.elapsedMs),providerRequests:final.providerRequests.length,providerByPhase:final.providerRequests.reduce((out,r)=>{const key=r.phase+' '+new URL(r.url).host;out[key]=(out[key]??0)+1;return out;},{}),providerResponseBytes:f.providerRegistry.responses.reduce((out,r)=>{const path=r.path.includes('/versions/')?r.path.replace(/\/versions\/[^/]+$/,'/versions/:id'):r.path,key=r.phase+' '+r.host+' '+r.method+' '+path,row=out[key]??={responses:0,bytes:0};row.responses++;row.bytes+=r.bytes;return out;},{}),providerByHost:final.providerRequests.reduce((out,r)=>{const host=new URL(r.url).host;out[host]=(out[host]??0)+1;return out;},{}),providerByEndpoint:final.providerRequests.reduce((out,r)=>{const u=new URL(r.url),path=u.pathname.includes('/versions/')?u.pathname.replace(/\/versions\/[^/]+$/,'/versions/:id'):u.pathname,key=u.host+' '+r.method+' '+path;out[key]=(out[key]??0)+1;return out;},{}),sends:sends.map(s=>({effect:s.effect,windowMs:s.deadline-s.issuedAt})),receiptInsideActivation:receipt.completedAt<sends.find(s=>s.effect==='activation').deadline}));
 console.info('T3 native closure SYN',JSON.stringify({sourceRevision:f.source.sourceRevision,testRevision:process.env.GITHUB_SHA,receiptHash:receipt.receiptHash,grantTimestampNative:true,noticeLink:true,seededConnection:false,completePackage:false,operationalReadiness:false}));

});

const effectRows=p=>p.rows.filter(([k])=>k.startsWith('afw.finite-policy-effect.v1:'));
const ticketUses=p=>p.rows.filter(([k])=>k.startsWith('owner-ticket:')&&k.endsWith(':use'));
const receipts=p=>effectRows(p).filter(([k])=>k.endsWith(':receipt'));
async function waitFirstState(f,predicate,label,observePost=false){
 let end=performance.now()+30000,waitingPost=observePost,last;
 for(;;){
  // GET and POST have separate actual incoming roots. Observe the root whose
  // native boundary is requested; this DATA timestamp never reaches the product.
  if(waitingPost&&Number.isFinite(f.choicePostStarted)){end=f.choicePostStarted+30000;waitingPost=false;}
  if(performance.now()>=end)break;
  last=await plain(f.stub.firstConnectionState());if(predicate(last))return last;
  if(waitingPost&&f.failedChoiceState)break;
  await new Promise(r=>setTimeout(r,10));
 }
 const probe=await plain(f.stub.firstConnectionProbe());console.info('T3 missing boundary SYN',JSON.stringify({label,observePost,postObserved:observePost&&!waitingPost,choicePostStarted:f.choicePostStarted,state:{...last,http:undefined,trace:last?.trace?.slice(-12)},failures:probe.observation.filter(v=>['failure','connection-failure'].includes(v.kind)).slice(-8)}));
 assert.fail('actual native boundary absent: '+label);
}
async function firstSettled(f){
 const end=performance.now()+5000;
 while(performance.now()<end){const probe=await plain(f.stub.firstConnectionAvailability());if(probe.available){assert.equal(probe.live,true);return;}await new Promise(r=>setTimeout(r,10));}
 assert.fail('actual retained work did not settle');
}
async function failureCase(t,mode){
 const f=await fixture(t);await f.stub.firstConnectionConfigure(mode);
 const response=await approveFirstConnection(f);assert.notEqual(response.status,200,mode);await response.body?.cancel();
 const state=f.failedChoiceState??await plain(f.stub.firstConnectionState()),probe=await readFirstConnectionProbe(f);assert.equal(receipts(probe).length,0,mode);return {f,probe,state};
}
// Use the actual rows written by a signed request that failed before
// any upload. No fake receipt and no synthetic permission is introduced.
async function checkArchiveEvidence(f,probe){
 const readSpentChoiceForArchive=await f.loadSynArchiveReader();
 const all=new Map(probe.rows),root='afw.finite-initial-preparation.v1:',cleanup='afw.finite-initial-cleanup.v1:';
 const capsule=JSON.parse(all.get(root+'capsule')),plan=JSON.parse(all.get(cleanup+'plan'));
 const material=JSON.parse(all.get(root+'material:'+plan.materialHash));
 const arm=JSON.parse(all.get(cleanup+'arm-ack')),completion=JSON.parse(all.get(cleanup+'activation-completion'));
 const prefix='connection-preparation:'+capsule.preconnectionId+':';
 const actor=JSON.parse(all.get(prefix+'source')).source.actorId;
 const dest='afw.finite-initial-history.v1:'+capsule.entryHash+':';
 const inspect=(rows,id=actor,p=plan)=>readSpentChoiceForArchive(
  async(key,limit)=>new Map([...rows].filter(([k])=>k.startsWith(key)).slice(0,limit)),
  async key=>rows.get(key),dest,capsule,p,material,id,arm,completion);
 const copies=await inspect(all);
 assert(copies.length===8||copies.length===9);
 assert.equal(new Set(copies.map(([,to])=>to)).size,copies.length);
 for(const [from,to,raw] of copies){
  assert(to.startsWith(dest+'spent-'));assert.equal(raw,all.get(from));
  const broken=new Map(all);broken.set(from,'invalid');
  await assert.rejects(inspect(broken),from);
 }
 const justApproval=new Map(all);
 for(const key of all.keys())if(key.startsWith('afw.finite-preparation-cleanup.v1:'))justApproval.delete(key);
 assert.equal((await inspect(justApproval)).length,7);
 await assert.rejects(inspect(all,actor+'x'));
 await assert.rejects(inspect(all,actor,{...plan,baselineDeploymentId:'different'}));
 await assert.rejects(inspect(new Map([...all,[prefix+'grant','foreign']])));
 await assert.rejects(inspect(new Map([...all,['afw.finite-preparation-cleanup.v1:unknown','foreign']])));
}
for(const mode of ['enrollment-transaction-lost','enrollment-sync-lost'])test('T3 enrollment unknown cannot upload: '+mode,{timeout:120000},async t=>{
 const {f,probe,state}=await failureCase(t,mode);assert.equal(f.uploads.length,1);assert.equal(f.activations.length,1);assert(state.trace.some(v=>v.key==='afw.finite-preparation-cleanup.v1:enrollment'&&v.kind==='put-settled'));assert(probe.rows.some(([k])=>k==='afw.finite-preparation-cleanup.v1:enrollment'));assert.equal(effectRows(probe).length,0);await checkArchiveEvidence(f,probe);const factual=await plain(f.stub.firstConnectionContext());assert.equal(factual.source?.phase,'closed_ui');assert.equal(factual.source.currentPublication.stage,null);const source=(await plain(f.stub.capsuleFacts())).material.ownerSelection,fresh=await f.call('/connections/finite-prepare',{headers:{'Cf-Access-Jwt-Assertion':await f.enrollmentToken(source)}});assert.notEqual(fresh.status,200,'genuinely fresh signed choice cannot resume enrollment');await fresh.body?.cancel();assert.equal(f.uploads.length,1);assert.equal(effectRows(await readFirstConnectionProbe(f)).length,0);
});
for(const mode of ['upload-send-transaction-lost','upload-lost','upload-malformed','upload-cached','upload-oversize'])test('T3 upload uncertainty cannot activate: '+mode,{timeout:120000},async t=>{
 const {f,probe,state}=await failureCase(t,mode);assert.equal(f.activations.length,1);assert(state.trace.some(v=>v.key?.endsWith(':send')&&v.kind==='put-settled'));assert(!effectRows(probe).some(([k,v])=>k.endsWith(':send')&&JSON.parse(v).effect==='activation'));const context=await plain(f.stub.firstConnectionContext()),publicProbe=await plain(f.stub.firstConnectionProbe());assert(publicProbe.observation.some(v=>v.kind==='public-partial-target'),'valid private partial pair reaches public denial predicate');assert.equal(context.status,'unavailable','public partial connection cannot appear closed_ui');assert.equal(f.uploads.length,mode==='upload-send-transaction-lost'?1:2);
});
for(const mode of ['activation-lost','activation-malformed','activation-cached'])test('T3 activation uncertainty cannot finish: '+mode,{timeout:120000},async t=>{
 const {f,probe,state}=await failureCase(t,mode);assert.equal(f.uploads.length,2);assert.equal(f.activations.length,2);assert(state.trace.some(v=>v.effect==='activation'&&v.kind==='native-result-enter'));assert(!effectRows(probe).some(([k,v])=>k.endsWith(':ack')&&JSON.parse(v).resourceId==='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'));assert.equal((await plain(f.stub.firstConnectionContext())).status,'unavailable');
});
for(const mode of ['receipt-transaction-lost','receipt-sync-lost','receipt-readback-lost','final-pair-owner-drift'])test('T3 final readback cannot turn uncertainty into success: '+mode,{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure(mode);const response=await approveFirstConnection(f);assert.notEqual(response.status,200);await response.body?.cancel();const probe=await readFirstConnectionProbe(f);assert.equal(f.uploads.length,2);assert.equal(f.activations.length,2);assert.equal(receipts(probe).length,1,'durable own receipt preserved despite failed response');const state=await plain(f.stub.firstConnectionState());assert(state.trace.some(v=>v.key?.endsWith(':receipt')&&v.kind==='put-settled'));
});
for(const mode of ['upload-held','activation-held','upload-read-held','upload-cancel-held','source-sql-held','enrollment-transaction-held','enrollment-sync-held','upload-ack-held','receipt-transaction-held'])test('T3 retained work blocks a different live root: '+mode,{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure(mode);const pending=approveFirstConnection(f);
 const which=['upload-held','activation-held'].includes(mode)?'fetch':mode==='upload-read-held'?'read':mode==='upload-cancel-held'?'cancel':'work';
 const heldState=await waitFirstState(f,s=>s[which+'Held'],'held '+which,true),boundary=which==='cancel'?heldState.uploadAdmission:heldState[which+'Boundary'];assert.equal(boundary.originalMethod,mode==='source-sql-held'?'GET':'POST');assert(boundary.enteredAt>=boundary.startedAt&&boundary.enteredAt<boundary.deadline,'original business IO entered while its original request lease was live');console.info('T3 actual held entry',JSON.stringify({mode,originalIo:boundary,heldBoundary:heldState[which+'Boundary'],cleanupMayOutliveOriginal:which==='cancel'}));
 const response=await pending;assert.notEqual(response.status,200);await response.body?.cancel();
 const other=await plain(f.stub.firstConnectionAvailability());assert.equal(other.live,true,'different root is genuinely still live');assert.equal(other.available,false,'actual retained native work owns scope');
 assert.equal((await plain(f.stub.firstConnectionContext())).status,'unavailable');
 await f.stub.firstConnectionRelease(which);
 if(which==='read'){await waitFirstState(f,s=>s.cancelHeld,'late read reached real cancel');assert.equal((await plain(f.stub.firstConnectionAvailability())).available,false);await f.stub.firstConnectionRelease('cancel');}
 await firstSettled(f);const state=await plain(f.stub.firstConnectionState());assert.equal(state[which+'Settled'],true,'actual native settlement observed');if(which==='read')assert.equal(state.cancelSettled,true);if(['read','cancel'].includes(which))console.info('T3 retained cleanup settled',JSON.stringify({mode,originalIo:boundary,cancelBoundary:state.cancelBoundary,cancelSettled:state.cancelSettled,logicalResponse:response.status}));
 const probe=await readFirstConnectionProbe(f);assert.equal(f.activations.length,['activation-held','receipt-transaction-held'].includes(mode)?2:1);assert.equal(receipts(probe).length,mode==='receipt-transaction-held'?1:0);assert.equal(effectRows(probe).filter(([k])=>k.endsWith(':ack')).length,mode==='receipt-transaction-held'?2:['activation-held','upload-ack-held'].includes(mode)?1:0);
});
for(const effect of ['upload','activation'])for(const variant of ['ack','context'])test('T3 resealed foreign publication is not own completion: '+effect+' '+variant,{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure(effect+'-held');const pending=approveFirstConnection(f);await waitFirstState(f,s=>s.fetchHeld,'actual '+effect+' result held',true);
 assert.deepEqual(await plain(f.stub.firstConnectionReseal(effect,variant)),{codecRoundtrip:true,journalValid:true});
 await f.stub.firstConnectionRelease('fetch');const response=await pending;assert.notEqual(response.status,200);await response.body?.cancel();await firstSettled(f);
 const probe=await readFirstConnectionProbe(f);assert.equal(receipts(probe).length,0);assert.equal(f.activations.length,effect==='upload'?1:2);assert.equal((await plain(f.stub.firstConnectionContext())).status,'unavailable');
});

async function actualChoice(f,token,prior){
 const response=await f.call('/connections/finite-prepare',{headers:{'Cf-Access-Jwt-Assertion':token,...(prior?{Cookie:prior.cookie}:{})}});assert.equal(response.status,200);
 const html=await response.text(),handle=/name="handle" value="([a-f0-9]{64})"/.exec(html)?.[1],projectRef=/name="projectRef" value="([a-f0-9]{64})"/.exec(html)?.[1],cookie=response.headers.get('set-cookie')?.split(';')[0];assert(handle&&projectRef&&cookie);return {handle,projectRef,cookie};
}
const choicePost=(f,form,token,{body=new URLSearchParams({handle:form.handle,projectRef:form.projectRef,decision:'approve'}).toString(),headers={},url='/connections/finite-prepare'}={})=>f.call(url,{method:'POST',headers:{Origin:O,'Content-Type':'application/x-www-form-urlencoded','Cf-Access-Jwt-Assertion':token,Cookie:form.cookie,...headers},body});
test('T3 identity and choice cannot mint admission',{timeout:120000},async t=>{
 const f=await fixture(t),source=(await plain(f.stub.capsuleFacts())).material.ownerSelection,valid=await f.firstConnectionToken(source),parts=valid.split('.'),signature=parts[2],badSignature=parts[0]+'.'+parts[1]+'.'+(signature[0]==='A'?'B':'A')+signature.slice(1);
 const invalid=[['signature',badSignature],['issuer',await f.firstConnectionToken(source,{issuer:'https://foreign.invalid'})],['audience',await f.firstConnectionToken(source,{audience:'SYN-foreign-audience'})],['subject',await f.firstConnectionToken(source,{subject:'SYN-foreign-owner'})],['expiry',await f.firstConnectionToken(source,{expiresAt:Math.floor(Date.now()/1000)-1})]];
 for(const [label,token]of invalid){const r=await f.call('/connections/finite-prepare',{headers:{'Cf-Access-Jwt-Assertion':token}});assert.notEqual(r.status,200,label);await r.body?.cancel();const p=await readFirstConnectionProbe(f);assert.equal(ticketUses(p).length,0,label);assert.equal(effectRows(p).length,0,label);}
 const form=await actualChoice(f,valid),normal=new URLSearchParams({handle:form.handle,projectRef:form.projectRef,decision:'approve'}).toString();
 const priorRows=(await readFirstConnectionProbe(f)).rows;
 assert.deepEqual(await actualChoice(f,valid,form),form,'same cookie returns only its original read form');
 assert.deepEqual((await readFirstConnectionProbe(f)).rows,priorRows,'reload writes no approval or ticket');
 const cases=[['Origin',{headers:{Origin:'https://foreign.invalid'}}],['cookie repeat',{headers:{Cookie:form.cookie+'; '+form.cookie}}],['cookie list',{headers:{Cookie:form.cookie+'; bad name=x'}}],['handle',{body:normal.replace(form.handle,'f'.repeat(64))}],['projectRef',{body:normal.replace(form.projectRef,'e'.repeat(64))}],['decision',{body:normal.replace('approve','deny')}],['extra',{body:normal+'&extra=x'}],['duplicate',{body:normal+'&decision=approve'}],['escape',{body:normal+'&x=%ZZ'}],['oversize',{body:normal+'x'.repeat(1025)}],['UTF8',{body:new Uint8Array([0xff])}]];
 for(const [label,patch]of cases){const r=await choicePost(f,form,valid,patch);assert.notEqual(r.status,200,label);await r.body?.cancel();const p=await readFirstConnectionProbe(f);assert.equal(ticketUses(p).length,0,label);assert.equal(effectRows(p).length,0,label);}
 const ticketBaseline=(await readFirstConnectionProbe(f)).rows;
 for(const variant of ['action','preconnection','source','subject-realm','project-map','snapshot']){
  const altered=await plain(f.stub.firstConnectionTicketFault(variant));assert.equal(altered.codecRoundtrip,true,variant+' passes actual record codec');
  const observedBefore=(await plain(f.stub.firstConnectionProbe())).observation.length;const r=await choicePost(f,form,valid);assert.notEqual(r.status,200,'persisted ticket correlation '+variant);await r.body?.cancel();const p=await readFirstConnectionProbe(f);assert.equal(ticketUses(p).length,0,variant);assert.equal(effectRows(p).length,0,variant);assert(!p.rows.some(([key])=>key.startsWith('connection-approval:')),variant+' cannot approve');assert(p.native.observation.slice(observedBefore).some(v=>v.kind==='correlator'&&v.name===(variant==='snapshot'?'source-snapshot':'ticket-map')),variant+' reaches actual complete-snapshot correlator');
  await f.stub.firstConnectionTicketFault('restore');assert.deepEqual((await readFirstConnectionProbe(f)).rows,ticketBaseline,'original history restored after negative '+variant);
  console.info('T3 actual ticket correlation',JSON.stringify({variant,codecRoundtrip:true,ticketUse:0,approval:0,effects:0}));
 }
 const accepted=await choicePost(f,form,valid);assert.equal(accepted.status,200,'same actual ticket and current owner remain usable after invalid inputs');await accepted.body?.cancel();assert.equal(receipts(await readFirstConnectionProbe(f)).length,1);
});
test('T3 source and rollback must be recoverable',{timeout:120000},async t=>{
 const f=await fixture(t),source=(await plain(f.stub.capsuleFacts())).material.ownerSelection,token=await f.firstConnectionToken(source),headers={'Cf-Access-Jwt-Assertion':token};
 for(const fault of ['module','configuration','qa-module','qa-namespace','sdk-alias','sdk-extra']){f.ownerFault=fault;const r=await f.call('/connections/finite-prepare',{headers});assert.notEqual(r.status,200,fault);await r.body?.cancel();f.ownerFault=null;assert.equal(effectRows(await readFirstConnectionProbe(f)).length,0);}
 for(const fault of ['missing-backup','missing-receipt','missing-chunk','tamper-chunk']){await f.stub.firstConnectionBackupFault(fault);const r=await f.call('/connections/finite-prepare',{headers});assert.notEqual(r.status,200,fault);await r.body?.cancel();assert.equal(effectRows(await readFirstConnectionProbe(f)).length,0);await f.stub.firstConnectionBackupFault('restore');}

 const originalProviderVersion=structuredClone(f.uploaded);
 const configFaults=[
  ['extra binding',v=>v.bindings.push({name:'SYN_UNAPPROVED_BINDING',type:'plain_text',text:'false'})],
  ['ordinary monitoring flag',v=>{v.bindings.find(b=>b.name==='AFW_DOSSIER_MONITORING_OWNER_ENABLED').text='true';}],
  ['events flag',v=>{v.bindings.find(b=>b.name==='AFW_DOSSIER_EVENTS_ENABLED').text='true';}],
  ['nonempty policy',v=>{v.bindings.find(b=>b.name==='AFW_DOSSIER_EVENTS_POLICY').text='{"SYN":"not empty"}';}],
  ['physical namespace',v=>{v.bindings.find(b=>b.name==='AFW_FINITE_TRIAL_CONTROL').namespace_id='f'.repeat(32);}],
  ['limiter',v=>{v.bindings.find(b=>b.name==='DELEGATED_RATE_LIMITER').namespace_id='99199';}],
  ['secret value',v=>{v.bindings.find(b=>b.type==='secret_text').text='SYN NEGATIVE NEVER AUTHORITY';}]
 ];
 for(const [label,mutate]of configFaults){mutate(f.uploaded);const r=await f.call('/connections/finite-prepare',{headers});assert.notEqual(r.status,200,label);await r.body?.cancel();assert.equal(effectRows(await readFirstConnectionProbe(f)).length,0,label);assert.equal(ticketUses(await readFirstConnectionProbe(f)).length,0,label);f.uploaded=structuredClone(originalProviderVersion);}
 const original=(await f.db.prepare('SELECT id,user_id,revision FROM site_projects WHERE id=?').bind(source.project.projectId).first());
 for(const field of ['user_id','revision']){if(field==='user_id')await f.db.prepare("UPDATE site_projects SET user_id='SYN-owner-drift' WHERE id=?").bind(original.id).run();else await f.db.prepare('UPDATE site_projects SET revision=revision+1 WHERE id=?').bind(original.id).run();const r=await f.call('/connections/finite-prepare',{headers});assert.notEqual(r.status,200,field);await r.body?.cancel();await f.db.prepare('UPDATE site_projects SET user_id=?,revision=? WHERE id=?').bind(original.user_id,original.revision,original.id).run();}
 const form=await actualChoice(f,token);assert(form.handle);const p=await readFirstConnectionProbe(f);assert.equal(ticketUses(p).length,0);assert.equal(effectRows(p).length,0);assert.equal(f.uploads.length,1);assert.equal(f.activations.length,1);
});
test('T3 original deadline fences each native boundary: shorter signed Access before TicketUse',{timeout:120000},async t=>{
 const f=await fixture(t),source=(await plain(f.stub.capsuleFacts())).material.ownerSelection;
 await f.stub.firstConnectionConfigure('access-expiry-held');
 const expiresAt=Math.floor((Date.now()+6000)/1000),token=await f.firstConnectionToken(source,{expiresAt});
 // Start draining the denial as soon as the transport hands it back.
 // Releasing the held RPC can settle after the response stream closes.
 const pending=f.call('/connections/finite-prepare',{headers:{'Cf-Access-Jwt-Assertion':token}})
  .then(async r=>({status:r.status,denial:await r.json()}))
  .catch(error=>({error}));
 const state=await waitFirstState(f,s=>s.jwkFetched&&s.workHeld,'actual signed verification followed by retained factual read');
 assert.equal(state.workSettled,undefined);assert(Date.now()<expiresAt*1000,'work entered before the signed expiry');
 await new Promise(resolve=>setTimeout(resolve,Math.max(1,expiresAt*1000-Date.now()+1)));
 await f.stub.firstConnectionRelease('work');
 const response=await pending;
 if('error' in response)throw response.error;
 assert([401,503].includes(response.status),'the verified Access window ended before admission');
 assert.deepEqual(response.denial,{status:'admin_pending',mayRetry:false,operationalReadiness:false});
 await firstSettled(f);
 const p=await readFirstConnectionProbe(f);
 assert(!p.rows.some(([key])=>key.startsWith('owner-ticket:')));
 assert.equal(effectRows(p).length,0);assert.equal(f.uploads.length,1);
});
test('T3 admission cannot cross lineage or resume',{timeout:120000},async t=>{
 const {f,probe}=await failureCase(t,'upload-lost');await firstSettled(f);const before=probe.rows,source=(await plain(f.stub.capsuleFacts())).material.ownerSelection,token=await f.firstConnectionToken(source);await f.stub.firstConnectionRestore();
 const replay=()=>choicePost(f,f.choice,token);
 for(const step of ['new root','actual actor restart']){
  if(step==='actual actor restart'){const instance=await f.stub.firstConnectionInstance();await assert.rejects(async()=>{await f.stub.firstConnectionRestart();});const bindings=await f.mf.getBindings('qa-first-connection');f.stub=bindings.AFW_INDEPENDENT_CLOSURE.get(bindings.AFW_INDEPENDENT_CLOSURE.idFromName('afw-own-successor-closure-v1'));assert.notEqual(await f.stub.firstConnectionInstance(),instance);}
  const r=await replay();assert.notEqual(r.status,200,step);await r.body?.cancel();assert.equal(f.uploads.length,2);assert.equal(f.activations.length,1);assert.deepEqual((await readFirstConnectionProbe(f)).rows,before,'consumed history and unrelated rows preserved');
 }
});

test('T3 resealed completed owner baseline physical and receipt facts remain correlated',{timeout:120000},async t=>{
 const f=await fixture(t),response=await approveFirstConnection(f);assert.equal(response.status,200);await response.body?.cancel();
 const baseline=await readFirstConnectionProbe(f),posts=baseline.providerRequests.filter(r=>r.method==='POST').length;
 const variants=['owner','source','context','baseline','preconnection','module','configuration','version','deployment','writer-head','receipt-links','receipt-time'];
 for(const variant of variants){
  assert.equal((await plain(f.stub.firstConnectionContext())).source?.phase,'read_consent','valid produced baseline before '+variant);
  const {modeledForeignVersionId,...qualification}=await plain(f.stub.firstConnectionCorruptCompleted(variant));
  assert.deepEqual(qualification,{codecRoundtrip:true,journalValid:true},variant);
  if(variant==='version'){
   const {pointer,versions}=f.providerRegistry,current=versions[pointer.versions[0].version_id];
   assert(modeledForeignVersionId&&!versions[modeledForeignVersionId]);
   versions[modeledForeignVersionId]={...structuredClone(current),id:modeledForeignVersionId};
  }

  const observedBefore=(await plain(f.stub.firstConnectionProbe())).observation.length;
  const r=await plain(f.stub.firstConnectionContext());assert.equal(r.status,'unavailable',variant+' must fail current correlation after valid codecs/journals');
  const newObservations=(await plain(f.stub.firstConnectionProbe())).observation.slice(observedBefore),target={owner:'preparation',source:'preparation',context:'connection-history',baseline:'connection-history',module:'receipt-physical-hash',configuration:'receipt-physical-hash',version:'publication-pointer',deployment:'publication-pointer','writer-head':'writer-head'}[variant];
  if(target)assert(newObservations.some(v=>v.kind==='correlator'&&v.name===target),variant+' reaches intended '+target+' correlator');
  else assert(newObservations.some(v=>v.frames?.some(frame=>frame.includes('qualifyFiniteOwnerInstalledStage'))),variant+' reaches installed-stage receipt link/time correlator');

  const probe=await readFirstConnectionProbe(f),observations=probe.native.observation.filter(v=>v.kind==='public-reader-rejected');assert(observations.length,variant);console.info('T3 completed correlator',JSON.stringify({variant,codecRoundtrip:true,journalValid:true,frames:observations.at(-1).frames}));
  assert.equal(probe.providerRequests.filter(r=>r.method==='POST').length,posts,'no next provider effect for '+variant);
  if(modeledForeignVersionId)delete f.providerRegistry.versions[modeledForeignVersionId];
  await f.stub.firstConnectionCorruptCompleted('restore');assert.deepEqual((await readFirstConnectionProbe(f)).rows,baseline.rows,'foreign/original rows preserved for '+variant);
 }
});
test('T3 own completion requires genuinely recorded original ACK even when foreign bytes match',{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('upload-held');const pending=approveFirstConnection(f);await waitFirstState(f,s=>s.fetchHeld,'actual upload result held',true);
 assert.deepEqual(await plain(f.stub.firstConnectionReseal('upload','ack-matched')),{codecRoundtrip:true,journalValid:true});
 await f.stub.firstConnectionRelease('fetch');const response=await pending,status=response.status;await response.body?.cancel();await firstSettled(f);const before=await readFirstConnectionProbe(f);assert(before.native.observation.some(v=>v.kind==='journal-mutation'&&v.recordKind==='ConnectionAck'&&v.status==='existing'),'exact valid foreign bytes reach the own-recorded guard');console.info('T3 recorded ACK target',JSON.stringify({status,activations:before.activations,mutant:f.firstConnectionBuild.negativeMutation??null}));assert.notEqual(status,200,'existing foreign ACK cannot be accepted by own continuation');assert.equal(f.activations.length,1);assert.equal(receipts(before).length,0);
});

for(const mode of ['clock-backward','source-holder-drift','upload-holder-drift','activation-holder-drift','upload-metadata-id-drift','upload-db-method-drift','upload-db-prepare-drift','upload-node-method-drift','upload-self-method-drift','upload-kv-method-drift','upload-fetch-drift','upload-credential-drift'])test('T3 original deadline and holder references remain original: '+mode,{timeout:120000},async t=>{
 const {f,probe,state}=await failureCase(t,mode);assert.equal(mode==='clock-backward'?state.backward:state.holderChanged,true,'actual native guard boundary reached');if(mode!=='clock-backward')assert.deepEqual(state.afterDriftIo,{get:0,list:0,db:0,node:0,self:0,kv:0,fetch:0},'changed original holder cannot invoke the next native factual read');
 assert.equal(f.uploads.length,['clock-backward','source-holder-drift'].includes(mode)?1:2);assert.equal(f.activations.length,mode==='activation-holder-drift'?2:1);
 assert.equal(effectRows(probe).filter(([key])=>key.endsWith(':ack')).length,mode==='activation-holder-drift'?1:0,'changed original holder cannot produce ACK');if(mode!=='activation-holder-drift')assert(!effectRows(probe).some(([key,raw])=>key.endsWith(':send')&&JSON.parse(raw).effect==='activation'),'changed original holder denies activation SEND');if(['clock-backward','source-holder-drift'].includes(mode))assert.equal(ticketUses(probe).length,0);
});
test('T3 original parent expires before first native IO',{timeout:120000},async t=>{
 const f=await fixture(t),before=await readFirstConnectionProbe(f);const result=await plain(f.stub.firstConnectionExpiredEntry());assert.notEqual(result.status,200);const after=await readFirstConnectionProbe(f);assert.equal(after.providerRequests.length,before.providerRequests.length,'expired original boundary admits no provider IO');assert.deepEqual(after.rows,before.rows);assert.equal(ticketUses(after).length,0);assert.equal(effectRows(after).length,0);
});
for(const kind of ['overflow','read'])test('T3 original body retains real read and cancellation: '+kind,{timeout:120000},async t=>{
 const f=await fixture(t),before=await readFirstConnectionProbe(f),pending=plain(f.stub.firstConnectionBodyStart(kind));
 const until=async predicate=>{const end=performance.now()+10000;while(performance.now()<end){const state=await plain(f.stub.firstConnectionBodyState());if(predicate(state))return state;await new Promise(r=>setTimeout(r,10));}assert.fail('actual body boundary absent '+kind);};
 await until(s=>kind==='read'?s.readHeld:s.cancelHeld);
 if(kind==='read')await f.stub.firstConnectionBodyControl('abort');
 const response=await pending;assert.notEqual(response.status,200);const competing=await plain(f.stub.firstConnectionAvailability());assert.equal(competing.live,true);assert.equal(competing.available,false);
 if(kind==='read'){await f.stub.firstConnectionBodyControl('read');await until(s=>s.cancelHeld);assert.equal((await plain(f.stub.firstConnectionAvailability())).available,false);}
 await f.stub.firstConnectionBodyControl('cancel');await until(s=>s.cancelSettled);await firstSettled(f);
 const state=await plain(f.stub.firstConnectionBodyState());assert.equal(state.logicalFinished,true);assert.equal(state.cancelSettled,true);if(kind==='read')assert.equal(state.readSettled,true);
 const after=await readFirstConnectionProbe(f);assert.equal(after.providerRequests.length,before.providerRequests.length);assert.deepEqual(after.rows,before.rows);assert.equal(ticketUses(after).length,0);assert.equal(effectRows(after).length,0);
});

test('T3 fixed protocol and genuinely compiled foreign profile cannot mint choice',{timeout:120000},async t=>{
 const f=await fixture(t,{negativeProfile:true}),source=(await plain(f.stub.capsuleFacts())).material.ownerSelection,token=await f.firstConnectionToken(source),initial=await readFirstConnectionProbe(f);
 assert.equal(typeof f.firstConnectionBuild.wrongProfileHash,'string');assert.notEqual(f.firstConnectionBuild.wrongProfileHash,f.firstConnectionBuild.M.sha256);
 const wrong=await f.wrongProfile.fetch(O+'/connections/finite-prepare',{headers:{'Cf-Access-Jwt-Assertion':token}});assert.notEqual(wrong.status,200);await wrong.body?.cancel();
 const wrongProbe=await (await f.wrongProfile.fetch(O+'/_fixture/probe')).json();assert.equal(wrongProbe.ordinary,0);assert.equal(wrongProbe.sql,0);assert.equal(wrongProbe.forwarded,0);assert.equal((await readFirstConnectionProbe(f)).native.calls.length,0);
 const transport=()=>{const at=Date.now();return new Headers({'x-afw-finite-boundary':JSON.stringify({startedAt:at,deadline:at+30000,remainingMs:30000}),'x-afw-finite-original-method':'GET','x-afw-finite-original-url':O+'/connections/finite-prepare','x-afw-finite-version':'55555555-5555-4555-8555-555555555555','x-afw-finite-request-id':crypto.randomUUID(),'Cf-Access-Jwt-Assertion':token});};
 const cases=[['extra protocol',h=>h.set('x-afw-finite-extra','SYN unknown')],['duplicate version',h=>h.append('x-afw-finite-version',h.get('x-afw-finite-version'))],['duplicate request ID',h=>h.append('x-afw-finite-request-id',h.get('x-afw-finite-request-id'))],['duplicate original method',h=>h.append('x-afw-finite-original-method','GET')],['duplicate boundary',h=>h.append('x-afw-finite-boundary',h.get('x-afw-finite-boundary'))]];
 for(const [label,change]of cases){const headers=transport();change(headers);const response=await f.stub.fetch('https://afw-private.invalid/_finite-owner/choice',{method:'POST',headers});assert.notEqual(response.status,200,label);await response.body?.cancel();const p=await readFirstConnectionProbe(f);assert.equal(p.providerRequests.length,initial.providerRequests.length,label+' denies before factual IO');assert.equal(ticketUses(p).length,0);assert.equal(p.native.business.length,0);assert.equal(effectRows(p).length,0);}
 const headers=transport();headers.set('X-SYN-Unrelated-Trace','ignored input, never permission');const counterpart=await f.stub.fetch('https://afw-private.invalid/_finite-owner/choice',{method:'POST',headers});assert.equal(counterpart.status,200,'same signed fixed protocol otherwise reaches real choice');await counterpart.body?.cancel();const p=await readFirstConnectionProbe(f);assert(p.native.business.some(key=>key.startsWith('owner-ticket:')));assert.equal(ticketUses(p).length,0);assert.equal(effectRows(p).length,0);
 console.info('T3 compiled profile negative',JSON.stringify({positiveM:f.firstConnectionBuild.M.sha256,negativeProfileM:f.firstConnectionBuild.wrongProfileHash,protocolVariants:cases.length,ignoredUnrelatedHeader:true}));
});

for(const fault of ['upload-module','upload-config','upload-pointer','upload-container-name','activation-pointer','activation-percentage','activation-version','activation-config','activation-secret'])test('T3 actual publication readback denies next effect: '+fault,{timeout:120000},async t=>{
 const f=await fixture(t);f.connectionReadbackFault=fault;
 const response=await approveFirstConnection(f);assert.notEqual(response.status,200,fault);await response.body?.cancel();
 assert(f.connectionReadbackHits>0,'actual fixed provider readback reached '+fault);
 const probe=await readFirstConnectionProbe(f);assert.equal(f.uploads.length,2,'actual original upload was applied');
 assert.equal(f.activations.length,fault.startsWith('upload-')?1:2,'invalid upload readback cannot activate');
 assert.equal(receipts(probe).length,0,'invalid activation readback cannot issue receipt');
 assert(!effectRows(probe).some(([key,raw])=>key.endsWith(':send')&&JSON.parse(raw).effect==='activation')||fault.startsWith('activation-'),'invalid upload readback denies activation SEND');
 assert.equal(effectRows(probe).filter(([key])=>key.endsWith(':ack')).length,fault.startsWith('upload-')?1:2,'original native ACKs preserved without compensation');
 console.info('T3 actual readback target',JSON.stringify({fault,hits:f.connectionReadbackHits,uploads:f.uploads.length,activations:f.activations.length,receipt:0}));
});

import {sealFiniteOwnerCleanupRecord as sealOwnerRecord,encodeFiniteOwnerCleanupRecord as encodeOwnerRecord} from '../lib/mcp-qa-finite-owner-cleanup-records.mjs';
import {alarmPreparation,verifyAlarmChain,readPreparation,verifyReadChain} from '../lib/mcp-qa-finite-independent-history.mjs';

test('closed custody 49113969144 requires all four deployments and the original alarm',()=>{
 const p=alarmPreparation,rows=[
 {
  "id": "6934e45d-a03a-4216-957b-56a0450c0b7f",
  "versions": [
   {
    "version_id": "2607abae-cec3-4e35-89eb-8b8572262b54",
    "percentage": 100
   }
  ],
  "strategy": "percentage",
  "created_on": "2026-12-13T12:33:04.609373Z",
  "annotations": {
   "workers/message": "afw-finite-initial-restore-921e9604eaf24d176c2a17b66b3090e6014241427803c0a756ae29ca8c56e759"
  }
 },
 {
  "id": "0db521a1-cbc0-47be-ada7-c31fd9fb3e14",
  "versions": [
   {
    "version_id": "ec0d5f4e-3636-4f03-8442-f1e7d9d62101",
    "percentage": 100
   }
  ],
  "strategy": "percentage",
  "created_on": "2026-12-13T12:19:12.237269Z"
 },
 {
  "id": "f3fa0436-c6af-42e3-84e4-bc48ebb36088",
  "versions": [
   {
    "version_id": "fdf24321-4255-4f6e-95c3-818ace19cc2d",
    "percentage": 100
   }
  ],
  "strategy": "percentage",
  "created_on": "2026-12-13T12:18:16.762703Z"
 },
 {
  "id": "00bbd225-baf1-4806-8660-9a6cc0d82d06",
  "versions": [
   {
    "version_id": "2607abae-cec3-4e35-89eb-8b8572262b54",
    "percentage": 100
   }
  ],
  "strategy": "percentage",
  "created_on": "2026-12-13T01:14:17.155732Z"
 }
];
 const v={id:p.connectionVersionId,created_on:p.connectionCreatedOn,urls:[]},before=p.I0+1080001;
 assert.deepEqual(verifyAlarmChain(rows,v,before),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyAlarmChain(rows,v,before-1));
 assert.throws(()=>verifyAlarmChain(rows,{...v,urls:['preview']},before));
 for(const mutate of [r=>r.pop(),r=>r.reverse(),r=>r[0].annotations['workers/message']='other',
  r=>r[1].versions[0].percentage=99,r=>r[2].versions[0].version_id=p.baselineVersionId,r=>r[3].id=p.restoredId]){
  const copy=structuredClone(rows);mutate(copy);assert.throws(()=>verifyAlarmChain(copy,v,before));
 }
});

function restoredJournal(probe){
 const all=new Map(probe.rows),root='afw.finite-initial-preparation.v1:',cleanup='afw.finite-initial-cleanup.v1:';
 const read=k=>JSON.parse(all.get(k));
 const capsule=read(root+'capsule'),plan=read(cleanup+'plan'),entry=read(root+'entry');
 const actorId=read('connection-preparation:'+capsule.preconnectionId+':source').source.actorId;
 const t=capsule.C0,planHash=plan.recordHash,restoredId='edededed-ebeb-4ded-8ded-edededededed';
 const append=(key,kind,data)=>{
  const record=sealState(kind,{planHash,...data});
  all.set(cleanup+key,encodeState(kind,record));return record;
 };
 const send=append('restore-send','RestoreSend',{activationCompletionHash:capsule.activationCompletionHash,
  bodyHash:'3'.repeat(64),annotation:'afw-finite-initial-restore-'+planHash,issuedAt:t+1,deadline:t+4500});
 const ack=append('restore-ack','RestoreAck',{sendHash:send.recordHash,deploymentId:restoredId,acknowledgedAt:t+100});
 const restored=append('receipt','Receipt',{outcome:'restored',deploymentId:restoredId,restoreAckHash:ack.recordHash,observedAt:t+200});
 append('state','State',{deliveries:1,status:'complete',nextAt:null,previousHash:read(cleanup+'state').recordHash});
 return {all,root,cleanup,read,capsule,plan,entry,actorId,t,planHash,restoredId,send,ack,restored};
}
async function checkAlarmArchive(f,probe,receipt){
 const {all,root,cleanup,read,capsule,plan,entry,actorId,t,planHash,restoredId,send,ack,restored}=restoredJournal(probe);
 const owner='afw.finite-owner-cleanup.v1:'+capsule.preconnectionId+':';
 const identity=sealOwnerRecord('Identity',{purpose:'afw.finite-owner-cleanup-identity.v1',planHash,
  capsuleHash:capsule.capsuleHash,enrollmentHash:read('afw.finite-preparation-cleanup.v1:enrollment').recordHash,
  preconnectionId:capsule.preconnectionId,sourceRevision:capsule.sourceRevision,qaVersionId:capsule.qaVersionId,
  actorId,I0:entry.I0,C0:t,C1:capsule.C1});
 all.set(owner+'identity',encodeOwnerRecord('Identity',identity));
 const fact=k=>initialHash('afw.finite-owner-cleanup-'+k+'-facts.v1',{status:'never_issued'});
 const record={purpose:'afw.finite-owner-cleanup-receipt.v1',identityHash:identity.recordHash,planHash,
  fenceHash:fact('fence'),grantFactHash:fact('grant'),noticeFactHash:fact('notice'),sdkSendHash:null,sdkObservedHash:null,
  restoreSendHash:send.recordHash,restoreAckHash:ack.recordHash,baselineVersionId:plan.baselineVersionId,baselineDeploymentId:restoredId,
  finalFactsHash:'a'.repeat(64),observedAt:t+150,businessAccessClosed:true,sdkReductionReturned:false,
  globalNativeDrainVerified:false,sdkNamespaceEmptyVerified:false};
 const ownerReceipt=data=>encodeOwnerRecord('Receipt',sealOwnerRecord('Receipt',{...record,...data}));
 all.set(owner+'receipt',ownerReceipt({}));
 const pin={entryHash:entry.entryHash,commandId:entry.commandId,sourceRevision:entry.sourceRevision,I0:entry.I0,
  materialHash:capsule.materialHash,claimHash:read(root+'once').claimHash,planHash:plan.recordHash,
  capsuleHash:capsule.capsuleHash,initialInstanceId:entry.initialInstanceId,receiptHash:restored.recordHash,observedAt:restored.observedAt,restoredId,versionId:capsule.activatedVersionId,
  activationId:capsule.activatedDeploymentId,baselineVersionId:plan.baselineVersionId,baselineDeploymentId:plan.baselineDeploymentId,
  connectionId:receipt.deploymentId,connectionVersionId:receipt.versionId,recoveredAt:new Date(t+50).toISOString()};
 const {archiveRestoredInitialEntry:archive,alarmPreparation:proof}=await f.loadSynIndependentArchive(pin,true);
 assert.deepEqual(proof,pin);
 async function attempt(mutate=()=>{},alarm=null){
  const rows=new Map(all);mutate(rows);
  let writes=0;
  const tx={get:k=>rows.get(k),getAlarm:()=>alarm,list:({prefix,limit})=>new Map([...rows].filter(([k])=>k.startsWith(prefix)).slice(0,limit)),
   put(k,v){writes++;rows.set(k,v);},delete(k){writes++;return rows.delete(k);}};
  try{
   await archive({tx,check(){},previousEntry:all.get(root+'entry'),proof,actorId,
    successor:{commandId:entry.commandId+1,initialInstanceId:'next',I0:capsule.C1+100}});
  }catch(e){if(writes)assert.fail('unexpected partial archive');throw e;}
  return rows;
 }
 const dest='afw.finite-initial-history.v1:'+pin.entryHash+':',rows=await attempt();
 assert.equal(rows.get(dest+'cleanup-receipt'),all.get(cleanup+'receipt'));
 assert.equal(rows.get(dest+'spent-owner-receipt'),all.get(owner+'receipt'));
 assert(!rows.has(dest+'independent-recovery'));
 for(const [key,raw] of all)if(key.startsWith('afw.finite-policy-effect.v1:')||key.startsWith(owner)){
  assert(!rows.has(key));assert([...rows].some(([k,v])=>k.startsWith(dest+'spent-')&&v===raw));
  await assert.rejects(attempt(m=>m.delete(key)));
 }
 for(const bad of [{grantFactHash:'b'.repeat(64)},{noticeFactHash:'c'.repeat(64)},{restoreSendHash:'e'.repeat(64)}]){
  await assert.rejects(attempt(m=>m.set(owner+'receipt',ownerReceipt(bad))));
 }
 await assert.rejects(attempt(m=>m.delete(cleanup+'receipt')));
 await assert.rejects(attempt(m=>m.set('afw.qa-finite-trial.v1:head','present')));
 await assert.rejects(attempt(m=>m.set('afw.finite-preparation-issuer.v1:grant','present')));
 await assert.rejects(attempt(undefined,t));
}

test('expired read form requires exactly the observed restoration and no intervening installation',()=>{
 const p=readPreparation,rows=[["62ccd574-1302-4324-adf7-b96472cc19c5","2026-12-13T14:30:31.719527Z","2607abae-cec3-4e35-89eb-8b8572262b54","afw-finite-initial-restore-c447a26308d36cd93dbfe43bdbebac9aed4d673383563f1b8a664f46655bf5e3"],["d4788f5d-03e9-491e-9cb9-59d3df0ab896","2026-12-13T14:15:46.380474Z","5ad8f999-2d78-423c-8a3f-454426852baa","afw-finite-initial-activate-c447a26308d36cd93dbfe43bdbebac9aed4d673383563f1b8a664f46655bf5e3"],["6934e45d-a03a-4216-957b-56a0450c0b7f","2026-12-13T12:33:04.609373Z","2607abae-cec3-4e35-89eb-8b8572262b54","afw-finite-initial-restore-921e9604eaf24d176c2a17b66b3090e6014241427803c0a756ae29ca8c56e759"]].map(([id,created_on,version_id,message])=>({
  id,created_on,strategy:'percentage',annotations:{'workers/message':message},versions:[{version_id,percentage:100}]
 }));
 const before=p.observedAt+1;
 assert.deepEqual(verifyReadChain(rows,before),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyReadChain(rows,before-1));
 assert.throws(()=>verifyReadChain(rows.slice(0,2),before));
 assert.throws(()=>verifyReadChain([...rows,rows[0]],before));
 for(let i=0;i<3;i++)for(const edit of [d=>d.id='other',d=>d.versions[0].percentage=99,d=>d.annotations={},d=>d.versions.push(d.versions[0]),d=>d.created_on=p.endedAt]){
  const copy=structuredClone(rows);edit(copy[i]);assert.throws(()=>verifyReadChain(copy,before));
 }
});

for(const variant of ['ok','issuer','notice','project'])test('unacknowledged activation joins fresh primary reads under its own lease: '+variant,{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('send-join-'+variant);
 const r=await approveFirstConnection(f);
 try{
  const seen=await plain(f.stub.firstConnectionState());
  assert.equal(seen.sendJoined,true);
  if(variant==='ok')for(const part of ['issuer','notice','project'])assert.equal(seen.sendsObserved[part],2);
  assert.equal(r.status,variant==='ok'?200:503);
  assert.equal(f.activations.length,variant==='ok'?2:1);
  assert.equal(receipts(await readFirstConnectionProbe(f)).length,variant==='ok'?1:0);
 }finally{await r.body?.cancel();}
});

for(const variant of ['ok','issuer','notice','project'])test('activation ACK requires all three fresh reads before recording a receipt: '+variant,{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('ack-join-'+variant);
 const r=await approveFirstConnection(f);
 try{
  const seen=await plain(f.stub.firstConnectionState());
  assert.equal(seen.sendJoined,true);
  if(variant==='ok')for(const part of ['issuer','notice','project'])assert.equal(seen.sendsObserved[part],4);
  assert.equal(r.status,variant==='ok'?200:503);
  assert.equal(f.activations.length,2);
  assert.equal(receipts(await readFirstConnectionProbe(f)).length,variant==='ok'?1:0);
 }finally{await r.body?.cancel();}
});

for(const variant of ['ok','project'])test('a final check cannot erase a durable receipt or repeat activation: '+variant,{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('final-join-'+variant);
 const r=await approveFirstConnection(f);
 try{
  const seen=await plain(f.stub.firstConnectionState());
  assert.equal(seen.sendJoined,true);
  if(variant==='ok')for(const part of ['issuer','notice','project'])assert.equal(seen.sendsObserved[part],4);
  assert.equal(r.status,variant==='ok'?200:503);
  assert.equal(f.activations.length,2);
  assert.equal(receipts(await readFirstConnectionProbe(f)).length,1);
 }finally{await r.body?.cancel();}
});

for(const part of ['ok','version1','version2','project'])test('connection ACK overlaps both independent module reads with the live owner read: '+part,{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('ack-module-'+part);
 f.compactDeployment='both';
 const r=await approveFirstConnection(f);
 try{
  const seen=await plain(f.stub.firstConnectionState());
  assert.equal(seen.sendJoined,true);
  assert.equal(seen.sendsObserved.version1,1);
  assert.equal(seen.sendsObserved.version2,1);
  if(part==='ok')assert.equal(seen.sendsObserved.project,4);
  assert.equal(r.status,part==='ok'?200:503);
  assert.equal(f.activations.length,2);
  assert.equal(receipts(await readFirstConnectionProbe(f)).length,part==='ok'?1:0);
 }finally{await r.body?.cancel();}
});

for(const mode of ['late','absent','denied','backoff'])test('only an acknowledged inactive read tolerates one visibility miss: '+mode,{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('normal');
 f.visibility={mode,calls:{}};const before=f.providerRegistry.requests.length;
 const r=await approveFirstConnection(f);
 try{
  const pass=mode==='late',probe=await readFirstConnectionProbe(f);
  assert.equal(r.status,pass?200:503);
  assert.equal(f.uploads.length,2,'exactly one new upload');
  assert.equal(f.activations.length,pass?2:1);
  const trace=f.providerRegistry.requests.slice(before);
  const posts=trace.filter(q=>q.method==='POST').map(q=>new URL(q.url).pathname.split('/').at(-1));
  assert.deepEqual(posts,pass?['versions','deployments']:['versions']);
  const sends=effectRows(probe).filter(([k])=>k.endsWith(':send')).map(([,v])=>JSON.parse(v).effect);
  assert.deepEqual(sends.sort(),pass?['activation','upload']:['upload']);
  assert.equal(receipts(probe).length,pass?1:0);
  const {engine,owner}=f.visibility.calls;
  assert.equal(engine,pass||mode==='absent'?2:1);
  if(pass)assert.equal(owner,3,'both independent observations plus one visibility check');
  else assert((owner??0)<=(mode==='absent'?2:1));
 }finally{await r.body?.cancel();}
});

for(const lane of ['ok','engine','owner'])test('both inactive module reads must settle before any activation SEND: '+lane,{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('inactive-read-'+lane);
 const r=await approveFirstConnection(f);
 try{
  const seen=await plain(f.stub.firstConnectionState()),probe=await readFirstConnectionProbe(f);
  assert.equal(seen.inactiveJoined,true);
  assert.equal(r.status,lane==='ok'?200:503);
  const sends=effectRows(probe).filter(([k])=>k.endsWith(':send')).map(([,v])=>JSON.parse(v).effect);
  assert.equal(sends.filter(x=>x==='upload').length,1);
  assert.equal(sends.filter(x=>x==='activation').length,lane==='ok'?1:0);
  assert.equal(f.activations.length,lane==='ok'?2:1);
  assert.equal(receipts(probe).length,lane==='ok'?1:0);
 }finally{await r.body?.cancel();}
});

for(const part of ['ok','fence'])test('both pre-activation primaries check the issuer fence inside the original SEND budget: '+part,{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('fence-join-'+part);
 const r=await approveFirstConnection(f);
 try{
  const seen=await plain(f.stub.firstConnectionState());
  assert.equal(seen.sendJoined,true);
  if(part==='ok')for(const lane of ['fence','notice','project'])assert.equal(seen.sendsObserved[lane],2,lane);
  assert.equal(r.status,part==='ok'?200:503);
  assert.equal(f.activations.length,part==='ok'?2:1);
  assert.equal(receipts(await readFirstConnectionProbe(f)).length,part==='ok'?1:0);
 }finally{await r.body?.cancel();}
});

for(const lane of ['ok','0','1'])test('initial baseline and rollback must both settle before enrollment: '+lane,{timeout:120000},async t=>{
 const f=await fixture(t);await f.stub.firstConnectionConfigure('baseline-read-'+lane);
 const r=await approveFirstConnection(f);
 try{
  const state=await plain(f.stub.firstConnectionState()),probe=await readFirstConnectionProbe(f);
  assert.equal(state.baselinesJoined,true);
  assert.equal(ticketUses(probe).length,1);
  if(lane==='ok'){
   assert.equal(r.status,200);assert.equal(receipts(probe).length,1);
   assert.equal(f.uploads.length,2);assert.equal(f.activations.length,2);
   return;
  }
  assert.equal(r.status,503);assert.equal(effectRows(probe).length,0);
  assert.equal(f.uploads.length,1);assert.equal(f.activations.length,1);
  const prior=new Map(probe.rows),capsule=JSON.parse(prior.get('afw.finite-initial-preparation.v1:capsule'));
  const inspect=(rows,proof=capsule,check=()=>{})=>inspectClosedForm({
   list:async({prefix,limit})=>new Map([...rows].filter(([k])=>k.startsWith(prefix)).slice(0,limit))
  },proof,capsule.C0+1,check);
  assert.equal(await inspect(prior),'spent_before_enrollment');
  const form=[...prior.keys()].filter(k=>/^(connection-approval|connection-preparation|owner-ticket|owner-project-ref):/.test(k));
  assert.equal(form.length,7);
  if(lane==='0')await checkSpentArchive(f,probe,form);
  for(const key of form){
   const missing=new Map(prior);missing.delete(key);
   assert.equal(await inspect(missing),'other');
   assert.equal(await inspect(new Map([...prior,[key,'invalid']])),'other');
   assert.equal(await inspect(new Map([...prior,[key+':extra','invalid']])),'other');
  }
  assert.equal(await inspect(new Map([...prior,['afw.finite-preparation-cleanup.v1:enrollment','foreign']])),'other');
  assert.equal(await inspect(prior,{...capsule,activatedDeploymentId:'different'}),'other');
  const key=form.find(k=>k.endsWith(':use')),use=JSON.parse(prior.get(key));
  for(const change of [{recordHash:'0'.repeat(64)},{ticketHash:'1'.repeat(64)},{consumedAt:capsule.C0}]){
   const foreign=new Map(prior);
   foreign.set(key,JSON.stringify({...use,...change}));
   assert.equal(await inspect(foreign),'other');
  }
  let checks=0;
  await assert.rejects(inspect(prior,capsule,()=>{if(++checks===6)throw Error('expired');}),/expired/);
  assert.deepEqual([...prior],probe.rows);
 }finally{await r.body?.cancel();}
});

async function checkSpentArchive(f,probe,form){
 const {all,root,cleanup,read,capsule,plan,entry,actorId,planHash,restoredId,restored}=restoredJournal(probe);
 const pin={entryHash:entry.entryHash,commandId:entry.commandId,sourceRevision:entry.sourceRevision,I0:entry.I0,
  qaVersionId:entry.qaVersionId,initialInstanceId:entry.initialInstanceId,operationDeadline:entry.operationDeadline,
  materialHash:capsule.materialHash,claimHash:read(root+'once').claimHash,planHash,
  capsuleHash:capsule.capsuleHash,receiptHash:restored.recordHash,observedAt:restored.observedAt,restoredId,
  versionId:capsule.activatedVersionId,activationId:capsule.activatedDeploymentId,
  baselineVersionId:plan.baselineVersionId,baselineDeploymentId:plan.baselineDeploymentId};
 const {archiveRestoredInitialEntry:archive,spentForm241:proof}=await f.loadSynIndependentArchive(pin,'spent');
 assert.deepEqual(proof,pin);
 const dest='afw.finite-initial-history.v1:'+pin.entryHash+':';
 async function attempt({alter=()=>{},alarm=null,evidence=proof,actor=actorId,before=capsule.C1+100}={}){
  const rows=new Map(all);alter(rows);
  let writes=0;
  const tx={get:k=>rows.get(k),getAlarm:()=>alarm,list:({prefix,limit})=>new Map([...rows].filter(([k])=>k.startsWith(prefix)).slice(0,limit)),
   put(k,v){writes++;rows.set(k,v);},delete(k){writes++;return rows.delete(k);}};
  try{
   await archive({tx,check(){},previousEntry:all.get(root+'entry'),proof:evidence,actorId:actor,
    successor:{commandId:entry.commandId+1,initialInstanceId:'next',I0:before}});
  }catch(error){if(writes)throw Error('partial writes');throw error;}
  return rows;
 }
 const rejects=async opts=>assert.rejects(attempt(opts),error=>error.message!=='partial writes');
 const rows=await attempt();
 assert.deepEqual(JSON.parse(rows.get(dest+'spent-before-enrollment')),
  {entryHash:entry.entryHash,outcome:'spent_before_enrollment',authorizesEffects:false});
 assert.equal(rows.get(dest+'cleanup-receipt'),all.get(cleanup+'receipt'));
 for(const key of form){
  assert(!rows.has(key));
  assert.equal([...rows].filter(([k,v])=>k.startsWith(dest+'spent-')&&v===all.get(key)).length,1);
  await rejects({alter:m=>m.delete(key)});
  await rejects({alter:m=>m.set(key,'invalid')});
 }
 const withoutDecision=form.filter(k=>k.startsWith('connection-approval:')||k.endsWith(':use')||k.endsWith(':record')||k.endsWith(':approval'));
 assert.equal(withoutDecision.length,4);
 await rejects({alter:m=>withoutDecision.forEach(k=>m.delete(k))});
 for(const key of ['afw.finite-preparation-cleanup.v1:enrollment','afw.finite-preparation-cleanup.v1:ack',
  'afw.finite-policy-effect.v1:send','afw.qa-finite-trial.v1:head','owner-ticket:extra',dest+'entry']){
  await rejects({alter:m=>m.set(key,'foreign')});
 }
 await rejects({alter:m=>m.delete(cleanup+'receipt')});
 await rejects({alarm:capsule.C0});
 await rejects({before:capsule.C1});
 await rejects({actor:'another-actor'});
 await rejects({evidence:{...proof}});
}

import {sealFinitePreparationIssuerRecord as sealIssuer,encodeFinitePreparationIssuerRecord as encodeIssuer,
 FINITE_PREPARATION_ISSUER_PREFIX as issuerPrefix} from '../lib/mcp-qa-finite-preparation-issuer-records.mjs';
import {FINITE_OWNER_ISSUER_PROVENANCE_PREFIX as sdkPrefix} from '../lib/mcp-qa-finite-owner-issuer-provenance-records.mjs';

// Obtain the actual SDK prefix and the issued rows from an isolated first
// connection. No code exchange, notices, provider requests or external data.
async function issuedArchiveFixture(f){
 await f.stub.firstConnectionConfigure('normal');
 const choice=await approveFirstConnection(f);
 assert.equal(choice.status,200);await choice.body?.cancel();
 await f.adoptConnectionConfiguration({upstream:true});
 const {source}=await plain(f.stub.firstConnectionContext());
 assert.equal(source.phase,'read_consent');
 const kv=await f.mf.getKVNamespace('OAUTH_KV','canary-first-connection');
 const redirect='https://client.example/cb';
 await kv.put('client:'+source.clientId,JSON.stringify({clientId:source.clientId,redirectUris:[redirect],
  clientName:'SYN archive',grantTypes:['authorization_code'],responseTypes:['code'],tokenEndpointAuthMethod:'none',
  authMethodExplicit:true,registrationDate:Math.floor(Date.now()/1000)}));
 const headers={'Cf-Access-Jwt-Assertion':await f.enrollmentToken(source),Cookie:f.choice.cookie};
 const params=new URLSearchParams({client_id:source.clientId,redirect_uri:redirect,response_type:'code',
  resource:source.resource,scope:'afw:project:read afw:evidence:read',state:'SYN-archive',
  code_challenge:createHash('sha256').update('v'.repeat(64)).digest('base64url'),code_challenge_method:'S256'});
 const get=await f.call('/authorize?'+params,{redirect:'manual',headers});
 assert.equal(get.status,200);
 const html=await get.text(),handle=/name="handle" value="([^"]+)"/.exec(html)?.[1];
 const cookies=get.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ');
 assert(handle&&cookies&&html.includes('Compartir observaciones'));
 const post=await f.call('/authorize',{method:'POST',redirect:'manual',headers:{...headers,Origin:O,
  'Content-Type':'application/x-www-form-urlencoded',Cookie:f.choice.cookie+'; '+cookies},
  body:new URLSearchParams({handle,decision:'approve',scope:'afw:project:read'})});
 assert.equal(post.status,302);await post.body?.cancel();
 const original=new Map(await plain(f.stub.snapshot())),rows=new Map(original);
 const read=key=>JSON.parse(rows.get(key));
 const root='afw.finite-initial-preparation.v1:',cleanup='afw.finite-initial-cleanup.v1:';
 const capsule=read(root+'capsule'),entry=read(root+'entry'),plan=read(cleanup+'plan');
 const {preconnectionId,sourceRevision,qaVersionId,capsuleHash,I0,C0,C1}=capsule;
 const issuer=issuerPrefix+preconnectionId+':',sdk=sdkPrefix+preconnectionId+':';
 const reservation=read(issuer+'reservation'),i=reservation.identity;
 const {identityHash,actorId,enrollmentHash,grantId,authorizationHash,reservedAt}=i;
 const reference=read(sdk+'reference');
 assert.equal(reference.completeObservedHash,read(sdk+'sdk_complete:observed').recordHash);
 assert(await kv.get('grant:'+i.subject+':'+reference.sdkGrantId));
 // Reproduce the interrupted prefix on a copy. Never mutate the native
 // issuer or reconstruct a missing reference from the application grant.
 assert(rows.delete(sdk+'reference'));
 const one=async(table,key,value)=>JSON.parse(JSON.stringify(await f.db.prepare(
  'SELECT * FROM '+table+' WHERE '+key+'=?').bind(value).first()));
 const fence=await one('finite_preparation_issuer_fences','preconnection_id',preconnectionId);
 const consent=await one('delegated_consent_sessions','handle_hash',authorizationHash);
 const grant=await one('delegated_access_grants','id',grantId);
 assert.equal(grant.exchanged_at,'');assert.equal(grant.revoked_at,'');
 assert.equal(fence.fenced_at,null);assert.equal(consent.consumed_at,grant.created_at);
 assert.equal(grant.expires_at,new Date(C0).toISOString());
 const initialRow=value=>initialHash('afw.finite-preparation-issuer-row.v1',value);
 assert.equal(read(issuer+'grant:ack').rowHash,initialRow(grant));
 const recovery=C0+2500,fencedAt=C0+500,revokedAt=new Date(C0+1000).toISOString();
 const fenceId='aa111111-1111-4111-8111-111111111111',revokeId='bb222222-2222-4222-8222-222222222222';
 const closed={...fence,fence_request_id:fenceId,fenced_at:fencedAt},revoked={...grant,revoked_at:revokedAt};
 const reservationHash=reservation.recordHash;
 const append=(kind,suffix,data)=>{
  const record=sealIssuer(kind,{purpose:'afw.finite-preparation-issuer-'+kind.toLowerCase()+'.v1',...data});
  assert(!rows.has(issuer+suffix));rows.set(issuer+suffix,encodeIssuer(kind,record));return record;
 };
 append('Freeze','freeze',{identityHash,reservationHash,frozenAt:C0+10});
 function close(operation,requestId,requestHash,issuedAt,observedAt,row){
  const send=append('Send',operation+':send',{operation,identityHash,reservationHash,requestId,requestHash,
   issuedAt,deadline:C0+4500});
  append('Ack',operation+':ack',{sendHash:send.recordHash,rowHash:initialRow(row),observedAt,outcome:'applied'});
 }
 close('close_fence',fenceId,initialHash('afw.finite-owner-cleanup-fence-request.v1',{identityHash}),C0+100,C0+600,closed);
 close('revoke_grant',revokeId,initialHash('afw.finite-owner-cleanup-grant-request.v1',{
  identityHash,barrierHash:initialRow(closed),expectedGrant:{scopes:JSON.parse(grant.scopes_json),
   createdAt:grant.created_at,expiresAt:grant.expires_at}}),C0+700,C0+1100,revoked);
 const planHash=plan.recordHash,owner='afw.finite-owner-cleanup.v1:'+preconnectionId+':';
 const identity=sealOwnerRecord('Identity',{purpose:'afw.finite-owner-cleanup-identity.v1',planHash,
  capsuleHash,enrollmentHash,preconnectionId,sourceRevision,qaVersionId,actorId,I0,C0,C1});
 rows.set(owner+'identity',encodeOwnerRecord('Identity',identity));
 const state=sealState('State',{planHash,deliveries:3,status:'admin_pending',nextAt:null,
  previousHash:read(cleanup+'state').recordHash});
 rows.set(cleanup+'state',encodeState('State',state));
 const restoredId='cc333333-3333-4333-8333-333333333333',annotation='afw-finite-initial-restore-'+planHash;
 const body=JSON.stringify({strategy:'percentage',versions:[{version_id:plan.baselineVersionId,percentage:100}],
  annotations:{'workers/message':annotation}});
 const send=sealState('RestoreSend',{planHash,activationCompletionHash:capsule.activationCompletionHash,
  bodyHash:createHash('sha256').update(body).digest('hex'),annotation,issuedAt:C0+1500,deadline:C0+6000});
 const ack=sealState('RestoreAck',{planHash,sendHash:send.recordHash,deploymentId:restoredId,acknowledgedAt:recovery+50});
 rows.set(cleanup+'restore-send',encodeState('RestoreSend',send));
 rows.set(cleanup+'restore-ack',encodeState('RestoreAck',ack));
 const receipt=read([...rows.keys()].find(k=>k.startsWith('afw.finite-policy-effect.v1:')&&k.endsWith(':receipt')));
 const pin={entryHash:entry.entryHash,commandId:entry.commandId,initialInstanceId:entry.initialInstanceId,
  sourceRevision,qaVersionId,I0,operationDeadline:entry.operationDeadline,alarmAt:C0,reservedAt,fencedAt,
  consumedAt:grant.created_at,revokedAt,forward:'complete_observed',capsuleHash,planHash,
  materialHash:capsule.materialHash,claimHash:read(root+'once').claimHash,stateHash:state.recordHash,
  versionId:capsule.activatedVersionId,activationId:capsule.activatedDeploymentId,
  baselineVersionId:plan.baselineVersionId,baselineDeploymentId:plan.baselineDeploymentId,
  connectionVersionId:receipt.versionId,connectionId:receipt.deploymentId,restoredId,recoveredAt:new Date(recovery).toISOString()};
 return {pin,original,rows,actorId,closed,consent,revoked,issuer,sdk,owner,root,cleanup};
}

test('native spent OAuth archive accepts exactly the revoked prefix and rolls back atomically',{timeout:120000},async t=>{
 const f=await fixture(t);
 const {pin,original,rows,actorId,closed,consent,revoked,issuer,sdk,owner,root,cleanup}=await issuedArchiveFixture(f);
 const mf=await f.loadSynIndependentArchive(pin,'revoked');
 try{
  const db=await mf.getD1Database('RELEASE_DB');
  // Reuse the five native fixture schemas. Seed only the three rows belonging
  // to this no-exchange case. No query matcher or fake SQL response.
  for(const [table,data] of [
   ['finite_preparation_issuer_fences',closed],['delegated_consent_sessions',consent],
   ['delegated_access_grants',revoked],['dossier_monitoring_consent_events',null],
   ['dossier_monitoring_owner_tickets',null]]){
   const ddl=await f.db.prepare("SELECT sql FROM sqlite_schema WHERE type='table' AND name=?").bind(table).first();
   assert(ddl?.sql);await db.prepare(ddl.sql).run();
   if(data){
    const columns=Object.keys(data);
    await db.prepare('INSERT INTO '+table+' ('+columns.join(',')+') VALUES ('+columns.map(()=>'?').join(',')+')')
     .bind(...Object.values(data)).run();
   }
  }
  const ns=(await mf.getBindings()).HISTORY;
  const make=async(name,data)=>{
   const stub=ns.get(ns.idFromName(name));await stub.seed([...data]);return stub;
  };
  const snapshot=async stub=>new Map(await plain(stub.snapshot()));
  const stub=await make('successor',rows);
  const tag='complete_observed/close_ack/identity/20';
  assert.equal(await stub.precheck(),tag+'V');
  assert.deepEqual(await snapshot(stub),rows);
  // An acknowledgement can precede D1's stamp but never its own send.
  // Require the sealed later restore. Preserve both original timestamps.
  const ackKey=issuer+'revoke_grant:ack',sendKey=issuer+'revoke_grant:send';
  const earlier=new Map(rows),ackBody=JSON.parse(rows.get(ackKey));delete ackBody.recordHash;
  const raw=encodeIssuer('Ack',sealIssuer('Ack',{...ackBody,observedAt:Date.parse(pin.revokedAt)-1}));
  earlier.set(ackKey,raw);
  const correlated=await make('correlated',earlier);
  assert.equal(await correlated.precheck(),tag+'C');
  assert.deepEqual(await snapshot(correlated),earlier);
  const other=new Map(earlier),restoreKey=cleanup+'restore-ack',body=JSON.parse(other.get(restoreKey));
  const {purpose,recordHash,...restore}=body;assert(purpose&&recordHash);
  restore.deploymentId='dd444444-4444-4444-8444-444444444444';
  other.set(restoreKey,encodeState('RestoreAck',sealState('RestoreAck',restore)));
  const unmatched=await make('correlated-mismatch',other);
  assert.equal(await unmatched.precheck(),tag+'E');
  assert.notEqual(await unmatched.attempt(actorId,'ready'),'archived');
  assert.deepEqual(await snapshot(unmatched),other);
  assert.equal(await correlated.attempt(actorId,'interrupt'),'interrupted');
  assert.deepEqual(await snapshot(correlated),earlier);
  assert.equal(await correlated.attempt(actorId,'ready'),'archived');
  const history=await snapshot(correlated),base='afw.finite-initial-history.v1:'+pin.entryHash+':';
  assert.equal(history.get(base+'spent-issuer-revoke_grant:ack'),raw);
  assert.equal(JSON.parse(history.get(base+'revoked-without-exchange')).authorizesEffects,false);
  assert(!history.has(base+'cleanup-receipt'));
  // Same keys, different receipt. Reject before publication, even when
  // the changed record is structurally valid and has its own new hash.
  for(const [suffix,edit] of [
   ['K',null],['H',{rowHash:'0'.repeat(64)}],['S',{sendHash:'f'.repeat(64)}],
   ['E',{observedAt:JSON.parse(rows.get(sendKey)).issuedAt-1}],['R',{observedAt:Date.parse(pin.recoveredAt)+1}]
  ]){
   const next=new Map(rows),k=issuer+'revoke_grant:ack';
   const body=JSON.parse(next.get(k));delete body.recordHash;
   next.set(k,edit?encodeIssuer('Ack',sealIssuer('Ack',{...body,...edit})):'malformed');
   const rejected=await make('precheck-'+suffix,next);
   assert.equal(await rejected.precheck(),tag+suffix);
   assert.deepEqual(await snapshot(rejected),next);
   assert.equal(await rejected.attempt(actorId,'trace'),suffix==='K'?'actor_archive_issuer':'actor_archive_revocation');
   assert.deepEqual(await snapshot(rejected),next);
  }
  assert.equal(await stub.attempt(actorId,'early'),'barrier');
  assert.deepEqual(await snapshot(stub),rows);
  // The KV namespace represents the state after expiry. A surviving key
  // prevents admission even when the grant was already revoked in D1.
  const kv=await mf.getKVNamespace('AFW_FINITE_OWNER_OAUTH_KV');
  const foreign='token:'+revoked.user_id+':synthetic:remaining';
  await kv.put(foreign,'SYN');
  assert.equal(await stub.attempt(actorId,'ready'),'barrier');
  assert.deepEqual(await snapshot(stub),rows);
  await kv.delete(foreign);
  for(const missing of [issuer+'revoke_grant:ack',sdk+'sdk_complete:observed',owner+'identity',cleanup+'restore-ack']){
   const incomplete=new Map(rows);assert(incomplete.delete(missing));
   const rejected=await make('missing-'+missing,incomplete);
   assert.equal(await rejected.attempt(actorId,'ready'),'archive');
   assert.deepEqual(await snapshot(rejected),incomplete);
  }
  // The exact same closed preparation may carry different private cleanup
  // evidence. Neither a partial SDK revocation nor an orphaned ACK may be
  // silently discarded, copied into an active scope or reported as a review.
  for(const [label,change,stage] of [
   ['extra-sdk',m=>m.set(owner+'sdk_revoke:send','private'),'actor_archive_owner_keys'],
   ['no-issuer-ack',m=>m.delete(issuer+'revoke_grant:ack'),'actor_archive_issuer'],
   ['torn-sdk',m=>m.delete(sdk+'sdk_complete:observed'),'actor_archive_sdk'],
   ['invalid-grant',m=>m.set(issuer+'grant:ack','invalid'),'actor_archive_issuer'],
   ['other-reference',m=>m.set('owner-connection-ref:'+'a'.repeat(64),'invalid'),'actor_archive_connection'],
   ['foreign-ticket',m=>m.set('owner-ticket:extra','private'),'actor_archive_inventory'],
  ]){
   const input=new Map(rows);change(input);
   const rejected=await make('trace-'+label,input);
   assert.equal(await rejected.attempt(actorId,'trace'),stage);
   assert.deepEqual(await snapshot(rejected),input);
  }
  assert.equal(await stub.attempt(actorId,'interrupt'),'interrupted');
  assert.deepEqual(await snapshot(stub),rows,'even a failure after all deletes must roll back');
  assert.equal(await stub.attempt(actorId,'ready'),'archived');
  const after=await snapshot(stub),dest='afw.finite-initial-history.v1:'+pin.entryHash+':';
  const archived=new Map([...after].filter(([k])=>k.startsWith(dest)));
  const livePrefixes=[root,cleanup,owner,issuer,sdk,'afw.finite-policy-effect.v1:','afw.finite-preparation-cleanup.v1:',
   'connection-preparation:','connection-authorization:','connection-approval:','owner-connection-ref:','owner-ticket:','owner-project-ref:'];
  const old=[...rows].filter(([k])=>livePrefixes.some(p=>k.startsWith(p)));
  assert.equal(old.length,56);assert.equal(archived.size,58);
  const revokedMarker=JSON.parse(archived.get(dest+'revoked-without-exchange'));
  assert.deepEqual(revokedMarker,{entryHash:pin.entryHash,outcome:'revoked_without_exchange',journal:'complete_observed',
   alarmReceipt:null,sdkReference:null,sdkRevocationReceipt:null,authorizesEffects:false});
  const recovered=JSON.parse(archived.get(dest+'installed-unreceipted-restore'));
  assert.equal(recovered.outcome,'ack_without_receipt');assert.equal(recovered.alarmReceipt,null);
  assert.equal(recovered.authorizesEffects,false);
  archived.delete(dest+'revoked-without-exchange');archived.delete(dest+'installed-unreceipted-restore');
  assert.deepEqual([...archived.values()].sort(),old.map(([,value])=>value).sort());
  assert.equal(archived.get(dest+'cleanup-restore-ack'),rows.get(cleanup+'restore-ack'));
  assert.equal(archived.get(dest+'spent-issuer-revoke_grant:ack'),rows.get(issuer+'revoke_grant:ack'));
  assert(!archived.has(dest+'cleanup-receipt'));
  // The caller replaces the root only after a successful archive.
  const retained=new Map(rows);
  for(const [key] of old)if(key!==root+'entry')retained.delete(key);
  assert.deepEqual(new Map([...after].filter(([k])=>!k.startsWith(dest))),retained);
  assert.equal(await stub.attempt(actorId,'ready'),'archive','must not archive twice');
  assert.deepEqual(await snapshot(stub),after);
  assert.deepEqual(new Map(await plain(f.stub.snapshot())),original,'original issuer unchanged');
 }finally{await mf.dispose();}
});
