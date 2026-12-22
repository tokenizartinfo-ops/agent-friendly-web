import {qualifyUnpostedMaterial} from '../lib/mcp-qa-finite-initial-history.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {initialEntryHarness} from './fixtures/finite-initial-entry-world.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
async function using(mode,fn){const f=await initialEntryHarness(mode);try{await fn(f);}finally{await f.stub.restoreMethods();await f.mf.dispose();await f.cleanup();}}
test('B2a actual native winner uploads actual M once with exact JSON deploy=false and baseline inheritance',()=>using('normal',async f=>{
 await f.stub.configure('normal');const r=await f.workflow(f.refs);
 assert.equal(r.result.status,'material_recorded');assert.equal(f.uploads.length,1,'surviving native winner must perform real inactive upload');
 const {data}=f.uploads[0];assert.deepEqual(Object.keys(data).sort(),['bindings','compatibility_date','compatibility_flags','containers','exports','main_module','modules','usage_model'].sort());
 const bytes=Buffer.from(data.modules[0].content_base64,'base64');assert.equal(sha(bytes),f.resident.module.sha256);assert.notEqual(sha(bytes),f.x.pin.module.sha256);
 assert.deepEqual(data.containers,[{class_name:'AfwOwnEventNode',name:'agent-friendly-web-delegated-canary-afwowneventnode'}]);assert.deepEqual(Object.keys(data.exports).sort(),['AfwNodeControl','AfwOwnEventNode','default']);
 assert.equal(data.exports.AfwOwnEventNode.storage,'sqlite');assert.equal(data.exports.AfwOwnEventNode.container,'agent-friendly-web-delegated-canary-afwowneventnode');
 for(const b of data.bindings){assert.notEqual(b.type,'secret_text');if(b.type==='inherit')assert.deepEqual(b,{name:b.name,type:'inherit',version_id:b.name==='AFW_DOSSIER_FINITE_CALLBACK_SECRET'?'7d4ec845-c1d0-4006-824d-d69e98c84221':'2607abae-cec3-4e35-89eb-8b8572262b54'});if(b.name.endsWith('_ENABLED'))assert.equal(b.text,'false');}
 assert.equal(data.bindings.filter(b=>b.name==='AFW_DOSSIER_FINITE_CALLBACK_SECRET'&&b.type==='inherit').length,1);
 const rows=await f.stub.snapshot();assert.ok(rows.some(([k])=>k.startsWith('afw.finite-initial-upload.v1:')&&k.endsWith(':receipt')));
 assert.equal(JSON.stringify(r).includes('content_base64'),false);assert.equal(JSON.stringify(r).includes('55555555'),false);assert.equal(JSON.stringify(r).includes('synthetic-native'),false);
 assert.equal((await f.workflow(f.refs)).result.status,'admin_pending');assert.equal(f.uploads.length,1);
}));
for(const mode of ['missing-publisher','invalid-publisher'])test('B2a '+mode+' fails before spending permanent Entry',()=>using('normal',async f=>{
 await f.stub.configure(mode);assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');
 assert.equal((await f.stub.snapshot()).some(([k])=>k==='afw.finite-initial-preparation.v1:entry'),false);assert.equal(f.uploads.length,0);
}));

const uploadRows=rows=>rows.filter(([k])=>k.startsWith('afw.finite-initial-upload.v1:'));
const has=(rows,suffix)=>uploadRows(rows).some(([k])=>k.endsWith(':'+suffix));
const digestRows=rows=>sha(JSON.stringify(rows));
test('B2a private backup reconstructs exact baseline with bounded deterministic chunks and retains old unknown',()=>using('normal',async f=>{
 await f.stub.configure('normal');const before=await f.stub.snapshot(),r=await f.stub.invoke(f.refs);assert.equal(r.status,'material_recorded');
 const rows=await f.stub.snapshot(),manifest=JSON.parse(uploadRows(rows).find(([k])=>k.endsWith(':backup'))[1]),chunks=uploadRows(rows).filter(([k])=>k.includes(':chunk:')).map(([,raw])=>JSON.parse(raw)).sort((a,b)=>a.index-b.index);
 assert.equal(chunks.length,Math.ceil(f.x.pin.module.bytes/32768));assert.equal(chunks.every(c=>c.manifestHash===manifest.recordHash&&sha(Buffer.from(c.content,'base64'))===c.sha256),true);
 assert.equal(sha(Buffer.concat(chunks.map(c=>Buffer.from(c.content,'base64')))),f.x.pin.module.sha256);
 assert.equal(uploadRows(rows).every(([,raw])=>Buffer.byteLength(raw)<=65536),true);
 const material=JSON.parse(rows.find(([k])=>k.startsWith('afw.finite-initial-preparation.v1:material:'))[1]);
 assert.equal(manifest.retainedIds.preconnectionId,material.preconnectionId);assert.equal(manifest.retainedIds.activationKey,material.originalContext.publication.activationKey);
 assert.equal(f.uploads[0].data.bindings.find(b=>b.name==='AFW_OAUTH_PILOT_EXPIRES_AT').text,new Date(material.intent.I0+900000).toISOString());
 assert.equal(manifest.historicalSourceRevision,f.x.receipt.sourceRevision);assert.notEqual(manifest.historicalSourceRevision,material.intent.sourceRevision);
 for(const [key,value]of before)assert.equal(digestRows(rows.filter(([k])=>k===key)),digestRows([[key,value]]));
 const send=JSON.parse(uploadRows(rows).find(([k])=>k.endsWith(':send'))[1]);assert.equal(send.bodyHash,sha(f.uploads[0].body));assert.ok(send.deadline-send.issuedAt<=5000);
 assert.equal(rows.some(([k])=>k==='afw.qa-finite-trial.v1:head'),false);
}));
for(const fault of ['upload-lost-send-ack','upload-never-commit','upload-callback-retry','upload-reject-sync','upload-readback-tamper','upload-chunk-tamper','upload-publisher-drift'])test('B2a '+fault+' cannot authorize a POST or retry',()=>using('normal',async f=>{
 await f.stub.configure(fault);assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(f.uploads.length,0);
 const before=digestRows(await f.stub.snapshot());assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(f.uploads.length,0);assert.equal(digestRows(await f.stub.snapshot()),before);
}));
for(const fault of ['upload-lost-send-ack','upload-never-commit'])test('B2a persisted native restart after '+fault+' never resumes effect',()=>using('restart',async f=>{
 await f.stub.configure(fault);assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');const before=digestRows(await f.stub.snapshot());
 await f.restart();await f.stub.configure('normal');assert.equal(digestRows(await f.stub.snapshot()),before);assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(f.uploads.length,0);
}));
for(const fault of ['upload-held-send','upload-hold-sync','upload-hold-ack-sync'])test('B2a actual pending '+fault+' cannot continue after child expiry',()=>using('normal',async f=>{
 await f.stub.configure(fault);const operation=f.stub.invoke(f.refs),start=Date.now();
 let held=false;for(let i=0;i<100;i++){if((await f.stub.stats()).held){held=true;break;}await new Promise(resolve=>setTimeout(resolve,20));}assert.equal(held,true);
 const rows=await f.stub.snapshot();assert.equal(has(rows,'send'),true);assert.equal(has(rows,'receipt'),false);
 assert.equal((await operation).status,'admin_pending');assert.ok(Date.now()-start>=4900);await f.stub.release();
 const count=f.uploads.length;await new Promise(resolve=>setTimeout(resolve,30));assert.equal(f.uploads.length,count);assert.equal(has(await f.stub.snapshot(),'receipt'),false);
 assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(f.uploads.length,count);
}));
test('B2a held SEND sync consumes partially spent original native parent, not a new30s',()=>using('upload-partial',async f=>{
 await f.stub.configure('upload-hold-sync');const began=Date.now(),operation=f.stub.invoke(f.refs);
 assert.equal((await operation).status,'admin_pending');assert.ok(Date.now()-began<5000);assert.equal((await f.stub.stats()).held,true);await f.stub.release();
 assert.equal(f.uploads.length,0);assert.equal(has(await f.stub.snapshot(),'receipt'),false);
}));
for(const fault of ['reader-wrong-id','reader-inactive','reader-expired','reader-not-before','publisher-wrong-id','publisher-inactive','publisher-expired','publisher-not-before'])test('B2a actual loaded custody '+fault+' fails before Entry',()=>using(fault,async f=>{
 await f.stub.configure('normal');assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal((await f.stub.snapshot()).some(([k])=>k==='afw.finite-initial-preparation.v1:entry'),false);assert.equal(f.uploads.length,0);
}));
test('B2a baseline mismatch never adopts pointer or dispatches upload',()=>using('baseline-drift',async f=>{
 await f.stub.configure('normal');assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(f.uploads.length,0);assert.equal(has(await f.stub.snapshot(),'send'),false);
}));
test('B1 entry and final custody pairs overlap without skipping either check',()=>using('parallel-custody',async f=>{
 await f.stub.configure('normal');
 const {result}=await f.workflow(f.refs);
 assert.equal(result.status,'material_recorded',JSON.stringify(result));
 assert.equal(f.qaReadsAfterUpload,2);
 assert.deepEqual(f.pairCounts,{reader:2,publisher:2});
 assert.equal(f.activations.length,1);
}));
for(const [role,status] of [['reader',403],['publisher',503]])test('B1 attributes a rejected '+role+' GET only to that role',()=>using('first-'+role+'-refused',async f=>{
 await f.stub.configure('normal');
 const {result}=await f.workflow(f.refs);
 assert.equal(result.status,'admin_pending');
 assert.equal(result.diagnosticStage,'actor_'+role+'_credential_headers');
 assert.equal(result.httpStatus,status);
 assert.equal(result.mayRetry,false);
 assert.equal(f.tokenReads,2);
 assert.equal(f.uploads.length,0);
 assert.equal(f.activations.length,0);
 assert.equal(uploadRows(await f.stub.snapshot()).length,0);
}));
test('B2a the immutable donor starts before the baseline read completes',()=>using('parallel-upload-pair',async f=>{
 await f.stub.configure('normal');
 const {result}=await f.workflow(f.refs);
 assert.equal(result.status,'material_recorded',JSON.stringify(result));
 assert.equal(f.uploads.length,1);
}));
for(const [mode,stage,status] of [['baseline-read-rejected','baseline',503],['donor-read-rejected','donor',403]])test('B2a '+mode+' blocks both upload and activation without leaking the response',()=>using(mode,async f=>{
 await f.stub.configure('normal');
 const {result}=await f.workflow(f.refs);
 assert.equal(result.status,'admin_pending');
 assert.equal(result.diagnosticStage,'actor_upload_'+stage);
 assert.equal(result.httpStatus,status);
 assert.equal(result.mayRetry,false);
 const rows=await f.stub.snapshot();
 assert.equal(uploadRows(rows).length,0);
 assert.equal(JSON.stringify([result,rows]).includes('SYNTHETIC_SHOULD_NEVER_PERSIST'),false);
 assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');
 assert.equal(f.uploads.length,0);
 assert.equal(f.activations.length,0);
}));
test('B2a the pinned interruption requires the original entry and the exact terminal denial',()=>{
 const entry={commandId:7739236234,entryHash:'ac3747dbd533a48dbfffe43bab7af1802fa83b3b808761c211ced54ed16267e3',createdAt:1797346787917};
 const output={status:'admin_pending',diagnosticStage:'actor_candidate_upload',httpStatus:null,mayRetry:false,operationalReadiness:false};
 const run={status:'complete',success:true,queued:'2026-12-15T14:59:47.917Z',end:'2026-12-15T15:00:09.507Z',output};
 assert.equal(qualifyUnpostedMaterial(entry,run),'c8cbda247d784a480da57dae562b4305728ab8b5a0dd681cca6e6e7977174ac7');
 for(const change of [{commandId:entry.commandId+1},{entryHash:'0'.repeat(64)},{createdAt:entry.createdAt+1}]){
  assert.throws(()=>qualifyUnpostedMaterial({...entry,...change},run));
 }
 for(const change of [{status:'running'},{success:false},{queued:run.end},{end:run.queued},{output:null}]){
  assert.throws(()=>qualifyUnpostedMaterial(entry,{...run,...change}));
 }
 for(const change of [{status:'material_recorded'},{diagnosticStage:'actor_upload_send'},{httpStatus:200},{mayRetry:true},{operationalReadiness:true}]){
  assert.throws(()=>qualifyUnpostedMaterial(entry,{...run,output:{...output,...change}}));
 }
});
test('B2a exact pre-upload material is archived only with its own pins and an empty upload journal',()=>using('donor-read-rejected',async f=>{
 await f.stub.configure('normal');
 const {result}=await f.workflow(f.refs);
 assert.equal(result.diagnosticStage,'actor_upload_donor');
 const prefix='afw.finite-initial-preparation.v1:',rows=new Map(await f.stub.snapshot());
 const previousEntry=rows.get(prefix+'entry'),entry=JSON.parse(previousEntry),claim=JSON.parse(rows.get(prefix+'once'));
 const archive='afw.finite-initial-history.v1:'+entry.entryHash+':',materialKey=[...rows.keys()].find(k=>k.startsWith(prefix+'material:'));
 const fingerprint=sha(['afw.finite-interrupted-records.v1',entry.entryHash,claim.claimHash].join('\n'));
 const options={previousEntry,fingerprint,unpostedMaterialHash:JSON.parse(rows.get(materialKey)).materialHash,
  successor:{I0:entry.I0+1080001,commandId:entry.commandId+1,initialInstanceId:'afw-finite-initial-'+'a'.repeat(64)}};
 for(const change of [{unpostedMaterialHash:'0'.repeat(64)},{fingerprint:'0'.repeat(64)},{acceptedUpload:{}},
  {successor:{...options.successor,I0:entry.I0+1080000}}]){
  assert.equal(await f.stub.archiveInactiveUpload({...options,...change}),false);
 }
 assert.deepEqual(await f.stub.snapshot(),[...rows]);
 assert.equal(await f.stub.archiveInactiveUpload(options),true);
 const archived=new Map(await f.stub.snapshot());
 for(const key of [prefix+'once',prefix+'selector',prefix+'ack',materialKey]){
  assert.equal(archived.has(key),false);
  assert.equal(archived.get(archive+key.slice(prefix.length)),rows.get(key));
 }
 assert.equal(archived.has(archive+'inactive-upload'),false);
 assert.equal(f.uploads.length,0);
 assert.equal(f.activations.length,0);
}));
test('B2a failed version GET after durable ACK only reports stage and status, never repeats the POST',()=>using('upload-readback-rejected',async f=>{
 await f.stub.configure('normal');
 const {result}=await f.workflow(f.refs);
 assert.equal(result.status,'admin_pending');
 assert.equal(result.diagnosticStage,'actor_upload_readback');
 assert.equal(result.httpStatus,404);
 assert.equal(result.mayRetry,false);
 const rows=await f.stub.snapshot();
 assert.equal(has(rows,'ack'),true);
 assert.equal(has(rows,'receipt'),false);
 assert.equal(JSON.stringify([result,rows]).includes('SYNTHETIC_SHOULD_NEVER_PERSIST'),false);
 assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');
 assert.equal(f.uploads.length,1);
 assert.equal(f.activations.length,0);
}));
for(const fault of ['lost-http-ack','ack-baseline','ack-qa','ack-latest','ack-invalid','wrong-uploaded-module','qa-uploaded-module','literal-secret','new-resource','new-class','new-migration','enabled-cache','pointer-drift','unexpected-container-name','missing-container-name','unlinked-container'])test('B2a '+fault+' preserves unknown/orphan without receipt, second POST or activation',()=>using(fault,async f=>{
 await f.stub.configure('normal');assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(f.uploads.length,1);const rows=await f.stub.snapshot();
 assert.equal(has(rows,'send'),true);assert.equal(has(rows,'receipt'),false);assert.equal(JSON.stringify(rows).includes('SYNTHETIC_SHOULD_NEVER_PERSIST'),false);
 assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(f.uploads.length,1);
 assert.equal(f.requests.some(u=>u.includes('/deployments')&&!u.endsWith('?per_page=1')),false);
}));
for(const fault of ['held-http','held-body'])test('B2a retained underlying '+fault+' cannot publish late ACK',()=>using(fault,async f=>{
 await f.stub.configure('normal');const operation=f.stub.invoke(f.refs);
 let held=false;for(let i=0;i<150;i++){if(f.held){held=true;break;}await new Promise(resolve=>setTimeout(resolve,20));}assert.equal(held,true);
 assert.equal((await operation).status,'admin_pending');assert.equal(f.uploads.length,1);f.release();await new Promise(resolve=>setTimeout(resolve,50));
 assert.equal(has(await f.stub.snapshot(),'ack'),false);assert.equal(has(await f.stub.snapshot(),'receipt'),false);assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(f.uploads.length,1);
}));

for(const mode of ['baseline-secret','baseline-new-resource','baseline-unknown','baseline-cache','baseline-module','publisher-revoked-before-send'])test('B2a fresh pre-send '+mode+' never dispatches or persists secret values',()=>using(mode,async f=>{
 await f.stub.configure('normal');assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(f.uploads.length,0);assert.equal(has(await f.stub.snapshot(),'send'),false);
 assert.equal(JSON.stringify(await f.stub.snapshot()).includes('SYNTHETIC_SHOULD_NEVER_PERSIST'),false);
}));
test('B2a upload-config-tamper invalidates actual private baseline preservation before SEND',()=>using('normal',async f=>{
 await f.stub.configure('upload-config-tamper');assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');assert.equal(f.uploads.length,0);assert.equal(has(await f.stub.snapshot(),'send'),false);
}));

test('B2a a closed signing donor without the exact callback binding cannot authorize an upload',()=>using('missing-callback-donor-binding',async f=>{
 await f.stub.configure('normal');
 assert.equal((await f.stub.invoke(f.refs)).status,'admin_pending');
 assert.equal(f.uploads.length,0);
 assert.equal(has(await f.stub.snapshot(),'send'),false);
}));

test('B2a verifies the named Cloudflare Container and the reordered binding mirror before arming',()=>using('provider-version-envelope',async f=>{
 await f.stub.configure('normal');
 const result=await f.workflow(f.refs);
 assert.deepEqual(f.uploaded.containers,[{class_name:'AfwOwnEventNode',name:'agent-friendly-web-delegated-canary-afwowneventnode'}]);
 assert.equal(result.result.status,'material_recorded',JSON.stringify(result.result));
 assert.equal(f.uploads.length,1);
 const rows=await f.stub.snapshot();
 assert.ok(has(rows,'ack'));
 assert.ok(has(rows,'receipt'));
 assert.ok(rows.some(([key])=>key.endsWith(':arm-ack')));
}));


for(const mode of ['lost-http-ack','unexpected-container-name'])test('B2a preserves the exact inactive upload journal after '+mode,()=>using(mode,async f=>{
 await f.stub.configure('normal');
 const failed=await f.workflow(f.refs);
 assert.equal(failed.result.status,'admin_pending');
 assert.equal(failed.result.mayRetry,false);
 assert.equal(failed.result.diagnosticStage,mode==='lost-http-ack'?'actor_upload_post':'actor_upload_verify');
 assert.equal(f.uploads.length,1);
 const prefix='afw.finite-initial-preparation.v1:',rows=new Map(await f.stub.snapshot());
 const previousEntry=rows.get(prefix+'entry'),entry=JSON.parse(previousEntry),claim=JSON.parse(rows.get(prefix+'once'));
 const materialKey=[...rows.keys()].find(key=>key.startsWith(prefix+'material:'));
 const archive='afw.finite-initial-history.v1:'+entry.entryHash+':';
 const backup=JSON.parse(uploadRows([...rows]).find(([key])=>key.endsWith(':backup'))[1]);
 const send=JSON.parse(uploadRows([...rows]).find(([key])=>key.endsWith(':send'))[1]);
 const uploadAck=uploadRows([...rows]).find(([key])=>key.endsWith(':ack'));
 assert.equal(Boolean(uploadAck),mode==='unexpected-container-name');
 // Decode this in-memory journal with the fixture's own bounded approval.
 // Host time must not implicitly select a live Cloudflare credential here.
 const {reader,approval}=await f.loadSynUploadObservation();
 assert.equal(reader.finiteInitialCustodyAt(entry.I0).endAt,approval);
 assert.throws(()=>reader.finiteInitialCustodyAt(approval),/Finite initial custody unavailable/);
 const inspect=entries=>reader.inspectPriorFinitePreparation({check(){},storage:{transaction:fn=>fn({
  get:async key=>Array.isArray(key)?new Map(key.filter(k=>entries.has(k)).map(k=>[k,entries.get(k)])):entries.get(key),
  getAlarm:async()=>null,list:async({prefix,limit})=>new Map([...entries].filter(([k])=>k.startsWith(prefix)).slice(0,limit))
 })}});
 const key='afw.finite-initial-upload.v1:'+entry.entryHash+':';
 const diagnostic=await inspect(rows);
 assert.deepEqual(diagnostic.pendingUpload,{backupHash:backup.recordHash,sendHash:send.recordHash,
  ackHash:uploadAck?JSON.parse(uploadAck[1]).recordHash:null,receiptHash:null,versionId:uploadAck?f.uploaded.id:null});
 const stale=new Map([...rows].filter(([k])=>!k.startsWith(key)));
 stale.set('afw.finite-initial-upload.v1:other:send','stale');
 assert.equal(Object.hasOwn(await inspect(stale),'pendingUpload'),false);
 const gap=new Map(rows);gap.delete(key+'backup');
 await assert.rejects(inspect(gap));
 const malformed=new Map(rows);malformed.set(key+'send',rows.get(key+'send')+' ');
 await assert.rejects(inspect(malformed));
 const before=[...rows];
 const acceptedUpload={materialHash:backup.materialHash,backupHash:backup.recordHash,sendHash:send.recordHash,versionId:f.uploaded.id};
 if(uploadAck)acceptedUpload.ackHash=JSON.parse(uploadAck[1]).recordHash;
 const fingerprint=sha(['afw.finite-interrupted-records.v1',entry.entryHash,claim.claimHash].join('\n'));
 const options={previousEntry,fingerprint,acceptedUpload,
  successor:{I0:entry.I0+1080001,commandId:entry.commandId+1,initialInstanceId:'afw-finite-initial-'+'a'.repeat(64)}};
 const {acceptedUpload:ignored,...bare}=options;
 assert.ok(ignored);
 assert.equal(await f.stub.archiveInactiveUpload({...bare,unpostedMaterialHash:backup.materialHash}),false);
 assert.equal(await f.stub.archiveInactiveUpload({...options,acceptedUpload:{...acceptedUpload,sendHash:'0'.repeat(64)}}),false);
 if(uploadAck){
  assert.equal(await f.stub.archiveInactiveUpload({...options,fingerprint:'0'.repeat(64)}),false);
  for(const change of [{versionId:'12345678-1234-4321-8123-123456789abc'},{backupHash:'0'.repeat(64)},
   {materialHash:'0'.repeat(64)},{receiptHash:'0'.repeat(64)}]){
   assert.equal(await f.stub.archiveInactiveUpload({...options,acceptedUpload:{...acceptedUpload,...change}}),false);
  }
  const {ackHash,...missingAck}=acceptedUpload;
  assert.equal(await f.stub.archiveInactiveUpload({...options,acceptedUpload:missingAck}),false);
  assert.equal(await f.stub.archiveInactiveUpload({...options,acceptedUpload:{...missingAck,ackHash:'0'.repeat(64)}}),false);
  assert.notEqual(ackHash,'0'.repeat(64));
 }
 assert.deepEqual([...(await f.stub.snapshot())],before);
 assert.equal(await f.stub.archiveInactiveUpload(options),true);
 const archived=new Map(await f.stub.snapshot());
 for(const key of [prefix+'once',prefix+'selector',prefix+'ack',materialKey]){
  assert.equal(archived.has(key),false);
  assert.equal(archived.get(archive+key.slice(prefix.length)),rows.get(key));
 }
 assert.deepEqual(uploadRows([...archived]),uploadRows(before));
 assert.deepEqual(JSON.parse(archived.get(archive+'inactive-upload')),acceptedUpload);
}));
