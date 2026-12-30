import test from 'node:test';
import assert from 'node:assert/strict';
import {QA_CLOUD_CLOSED_PINS} from '../lib/mcp-qa-cloud-runtime-pins.mjs';
import historical from '../scripts/mcp-qa-legacy-historical-context.json' with {type:'json'};
import {QA_PRE_ENTRY_CUSTODY_MAX_BYTES,createQaPreEntryCustodyContext,readQaPreEntryCustodyContext,renderQaPreEntryCustodyModule,validateQaPreEntryCustodyReceipt} from '../lib/mcp-qa-finite-pre-entry-context.mjs';

const window={sourceRevision:'b'.repeat(40),releaseZipSha256:'a'.repeat(64),startAt:1000,expiresAt:61000};

test('the custody ID commits the fixed R2-backed QA module, exact release ZIP and observation window',async()=>{
 const context=createQaPreEntryCustodyContext(window);
 assert.equal(context.releaseZipSha256,window.releaseZipSha256);
 assert.equal(context.baselineVersionId,QA_CLOUD_CLOSED_PINS.qaClosed.id);
 assert.equal(context.baselineModuleHash,QA_CLOUD_CLOSED_PINS.qaClosed.module.sha256);
 assert.match(context.id,/^[a-f0-9]{64}$/);
 assert.equal(Object.isFrozen(context),true);
 assert.deepEqual(readQaPreEntryCustodyContext(context),context);
 const compiled=await import('data:text/javascript,'+encodeURIComponent(renderQaPreEntryCustodyModule(context)));
 assert.deepEqual(compiled.custodyContext,context);
 assert.equal(Object.isFrozen(compiled.custodyContext),true);
 for(const input of [{...window,sourceRevision:'c'.repeat(40)},{...window,releaseZipSha256:'c'.repeat(64)},{...window,startAt:2000},{...window,expiresAt:62000}]){
  assert.notEqual(createQaPreEntryCustodyContext(input).id,context.id);
 }
});

test('custody preparation and reading reject tampered windows, fallback pins and extra authority',()=>{
 const context=createQaPreEntryCustodyContext(window);
 for(const input of [{...window,startAt:-1},{...window,expiresAt:601001},{...window,expiresAt:1000},
  {...window,releaseZipSha256:'wrong'}, {...window,releaseZipSha256:'a'.repeat(63)},
  {sourceRevision:window.sourceRevision,startAt:window.startAt,expiresAt:window.expiresAt},
  {...window,token:'synthetic'}, {...window,sourceRevision:'current'}]){
  assert.throws(()=>createQaPreEntryCustodyContext(input));
 }
 for(const candidate of [{...context,expiresAt:61001},{...context,releaseZipSha256:'f'.repeat(64)},{...context,baselineModuleHash:'c'.repeat(64)},
  {...context,baselineVersionId:'22222222-2222-4222-8222-222222222222'},
  {...context,id:'0'.repeat(64)},{...context,operationalReadiness:true}]){
  assert.throws(()=>readQaPreEntryCustodyContext(candidate));
 }
 let touched=false;
 assert.throws(()=>readQaPreEntryCustodyContext({...context,get id(){touched=true;return context.id;}}));
 assert.equal(touched,false);
});

const candidateVersionId='12345678-1234-4123-8123-123456789012';

function custodyReceipt(){
 const context=createQaPreEntryCustodyContext(window);
 const binding={context,qaVersionId:candidateVersionId,observedFrom:2000,readAt:4000};
 const active={status:'active',expiresAt:new Date(60000).toISOString(),notBefore:null};
 const output={purpose:'afw.qa-pre-entry-custody.v3',status:'observed',observationId:context.id,
  sourceRevision:context.sourceRevision,releaseZipSha256:context.releaseZipSha256,qaVersionId:candidateVersionId,
  observedAt:3000,reader:{...active},publisher:{...active},guardVerified:true,scopeVerified:false,
  authorizesEffects:false,operationalReadiness:false,mayRetry:false};
 return{binding,output};
}

test('closed custody reads a historical restore as evidence only within its original interval',()=>{
 const {binding,output}=custodyReceipt();
 const context=createQaPreEntryCustodyContext({...window,startAt:1100000,expiresAt:1200000});
 const active={status:'active',expiresAt:new Date(1300000).toISOString(),notBefore:null};
 const restoration={deploymentId:'77777777-7777-4777-8777-777777777777',observedAt:920000,
  planHash:'4'.repeat(64),capsuleHash:'5'.repeat(64),receiptHash:'6'.repeat(64)};
 const prior={entry:{entryHash:'1'.repeat(64),commandId:123,sourceRevision:'c'.repeat(40),
  initialInstanceId:'afw-finite-initial-'+ 'a'.repeat(64),I0:10000,operationDeadline:35000},
  claimHash:'2'.repeat(64),materialHash:'3'.repeat(64),materialRowsPresent:true,materialAcknowledged:true,
  capsulePresent:true,trialHeadPresent:false,uploadJournalPresent:true,cleanupJournalPresent:true,
  armReceiptPresent:true,alarmAt:null,restoration};
 const read=changes=>validateQaPreEntryCustodyReceipt({...binding,context,observedFrom:1100100,readAt:1100300,
  output:{...output,observationId:context.id,observedAt:1100200,reader:active,publisher:active,priorPreparation:{...prior,...changes}}});
 const r=read({});
 assert.deepEqual(r.priorPreparation.restoration,restoration);
 const seen={backupHash:'a'.repeat(64),sendHash:'b'.repeat(64),ackHash:null,receiptHash:null,versionId:null};
 const pending=changes=>{
  const priorPreparation={...prior,capsulePresent:false,cleanupJournalPresent:false,armReceiptPresent:false,pendingUpload:seen,...changes};
  delete priorPreparation.restoration;
  return validateQaPreEntryCustodyReceipt({...binding,context,observedFrom:1100100,readAt:1100300,
   output:{...output,observationId:context.id,observedAt:1100200,reader:active,publisher:active,priorPreparation}});
 };
 const arm=patch=>{
  const priorPreparation={...prior,capsulePresent:false,neverActivatedHash:'5'.repeat(64),...patch};
  delete priorPreparation.restoration;
  return validateQaPreEntryCustodyReceipt({...binding,context,observedFrom:1100100,readAt:1100300,
   output:{...output,observationId:context.id,observedAt:1100200,reader:active,publisher:active,priorPreparation}});
 };
 assert.equal(arm({}).priorPreparation.neverActivatedHash,'5'.repeat(64));
 for(const patch of [{neverActivatedHash:'bad'},{neverActivatedHash:null},{alarmAt:1100000},
  {armReceiptPresent:false},{capsulePresent:true},{pendingUpload:seen},{trialHeadPresent:true}])assert.throws(()=>arm(patch));
 const stopped=pending({});
 assert.deepEqual(stopped.priorPreparation.pendingUpload,seen);
 assert.ok(Object.isFrozen(stopped.priorPreparation.pendingUpload));
 assert.equal(stopped.authorizesEffects,false);assert.equal(stopped.mayRetry,false);
 const acknowledged={...seen,ackHash:'c'.repeat(64),versionId:restoration.deploymentId};
 assert.deepEqual(pending({pendingUpload:acknowledged}).priorPreparation.pendingUpload,acknowledged);
 for(const patch of [{backupHash:null},{sendHash:'wrong'},{ackHash:'c'.repeat(64)},{receiptHash:'d'.repeat(64)},
    {versionId:restoration.deploymentId},{raw:'private'}])assert.throws(()=>pending({pendingUpload:{...seen,...patch}}));
 for(const change of [{capsulePresent:true},{alarmAt:25000},{cleanupJournalPresent:true},{trialHeadPresent:true},
  {materialAcknowledged:false},{uploadJournalPresent:false}])assert.throws(()=>pending(change));
 for(const readJournal of ['absent','send','ack','receipt']){
  const observation=read({readJournal});
  assert.equal(observation.priorPreparation.readJournal,readJournal);
  assert.equal(observation.authorizesEffects,false);
  assert.equal(observation.mayRetry,false);
 }
 for(const readUpload of ['absent','send','ack']){
  const pair=read({readJournal:'absent',readUpload});
  assert.equal(pair.priorPreparation.readUpload,readUpload);
  assert.equal(pair.authorizesEffects,false);assert.equal(pair.mayRetry,false);
 }
 const beforeApproval={readUpload:'absent',readJournal:'absent'};
 assert.equal(Object.hasOwn(read(beforeApproval).priorPreparation,'formKeys'),false);
 for(const formKeys of ['empty','linked','spent_before_enrollment','other']){
  const observed=read({...beforeApproval,formKeys});
  assert.equal(observed.priorPreparation.formKeys,formKeys);
  assert.equal(observed.authorizesEffects,false);
  assert.equal(observed.mayRetry,false);
 }
 for(const change of [{formKeys:true},{formKeys:'approved'},{formKeys:null},{formKeys:['linked']},
    {restoration:null},{trialHeadPresent:true},{readUpload:'send'},{readUpload:'ack',readJournal:'receipt'}])
  assert.throws(()=>read({...beforeApproval,formKeys:'linked',...change}));
 assert.throws(()=>read({formKeys:'linked'}));
 const installed={readUpload:'ack',readJournal:'receipt'};
 assert.equal(read(installed).priorPreparation.readJournal,'receipt');
 assert.equal('oauthJournalKeys' in read(installed).priorPreparation,false);
 const oauthJournalKeys={forward:'reservation',cleanup:'close_ack'};
 const diagnostic=read({...installed,oauthJournalKeys});
 assert.deepEqual(diagnostic.priorPreparation.oauthJournalKeys,oauthJournalKeys);
 assert(Object.isFrozen(diagnostic.priorPreparation.oauthJournalKeys));
 assert.equal(diagnostic.mayRetry,false);assert.equal(diagnostic.authorizesEffects,false);
 assert.equal(diagnostic.operationalReadiness,false);
 for(const stage of ['approve_send','approve_observed','expected_grant','consume_send','consume_ack','grant_send','grant_ack',
  'grant_link','connection_link','complete_send','complete_observed','sdk_reference']){
  const value=stage+'/close_ack/receipt',out=read({...installed,oauthJournalKeys:value});
  assert.equal(out.priorPreparation.oauthJournalKeys,value);
  assert.equal(out.authorizesEffects,false);assert.equal(out.mayRetry,false);
  assert.equal(out.operationalReadiness,false);
  assert.throws(()=>read({...installed,trialHeadPresent:true,oauthJournalKeys:value}));
 }
 for(const value of [null,{...oauthJournalKeys,forward:'approved'},{...oauthJournalKeys,cleanup:'verified'},
  {...oauthJournalKeys,forward:'begin_observed'},{...oauthJournalKeys,grant:'private'}])
  assert.throws(()=>read({...installed,oauthJournalKeys:value}));
 for(const change of [{},{readJournal:'receipt'},{...installed,readJournal:'ack'},
  {...installed,trialHeadPresent:true},{...installed,restoration:null}])
  assert.throws(()=>read({...change,oauthJournalKeys}));
 for(const change of [{readUpload:'ack'},{readUpload:'receipt',readJournal:'absent'},
    {readUpload:'send',readJournal:'send'},{readUpload:'absent',readJournal:'ack'},
    {readUpload:null,readJournal:'absent'},{readJournal:'approved'},{readJournal:null},{readJournal:'ack',trialHeadPresent:true},
    {readJournal:'receipt',restoration:null}])assert.throws(()=>read(change));
 assert.equal(r.authorizesEffects,false);
 assert.equal(r.mayRetry,false);
 assert.equal(read({restoration:null}).priorPreparation.restoration,null);
 const interrupted={planHash:restoration.planHash,capsuleHash:restoration.capsuleHash,stateHash:'7'.repeat(64),stage:'no_send_record'};
 for(const stage of ['no_send_record','send_without_ack','ack_without_receipt']){
  const result=read({restoration:null,interrupted:{...interrupted,stage}});
  assert.equal(result.priorPreparation.interrupted.stage,stage);
  const snapshot={...installed,restoration:null,interrupted:{...interrupted,stage},oauthJournalKeys};
  const tag='complete_observed/close_ack/identity';
  for(const suffix of ['00','01','02','10','11','12','20','21','22',...[...'PKBQTFLDSHAEXRVC'].map(k=>'20'+k)]){
   const wire=tag+'/'+suffix,check=()=>read({...snapshot,oauthJournalKeys:wire});
   if(stage!=='ack_without_receipt'){assert.throws(check);continue;}
   assert.equal(check().priorPreparation.oauthJournalKeys,wire);
   assert.equal(check().authorizesEffects,false);
   assert.equal(check().mayRetry,false);
  }
  for(const wire of [tag+'/',tag+'/2',tag+'/02x',tag+'/03',tag+'/20/',tag+'/20Z',tag+'/20VV',tag+'/21V',tag+'/20V\n',tag+'/22\n','reservation/close_ack/identity/20'])
   assert.throws(()=>read({...snapshot,oauthJournalKeys:wire}));
  assert.throws(()=>read(snapshot));
  for(const ownerCleanupKeys of ['absent','identity','receipt']){
   const inspect=()=>read({...snapshot,oauthJournalKeys:'reservation/close_ack/'+ownerCleanupKeys});
   if(stage!=='ack_without_receipt'){assert.throws(inspect);continue;}
   const observed=inspect();
   assert.equal(observed.priorPreparation.restoration,null);
   assert.deepEqual(observed.priorPreparation.interrupted,snapshot.interrupted);
   assert.equal(observed.priorPreparation.oauthJournalKeys,'reservation/close_ack/'+ownerCleanupKeys);
   assert.equal(observed.authorizesEffects,false);assert.equal(observed.mayRetry,false);
  }
  for(const bad of ['reservation/close_ack/restored','begin_send/close_ack/absent','reservation/close_ack','//','root/absent/identity/extra'])
   assert.throws(()=>read({...snapshot,oauthJournalKeys:bad}));
  assert.throws(()=>read({...installed,ownerCleanupKeys:'receipt'}));
  assert.equal(result.priorPreparation.restoration,null);
  assert.equal(result.mayRetry,false);
  assert.equal(result.authorizesEffects,false);
 }
 for(const delta of [{restoration},{trialHeadPresent:true},{alarmAt:1200000},{materialAcknowledged:false},
  {entry:{...prior.entry,I0:26000}},{interrupted:{...interrupted,stage:'restored'}},
  {interrupted:{...interrupted,stateHash:''}},{interrupted:{...interrupted,authorizesEffects:true}}]){
  assert.throws(()=>read({restoration:null,interrupted,...delta}));
 }
 for(const change of [{alarmAt:1110000},{capsulePresent:false},{armReceiptPresent:false},{materialAcknowledged:false},
  ...[{receiptHash:null},{observedAt:909999},{observedAt:1090000},{authorizesEffects:true},{deploymentId:'other'}]
   .map(delta=>({restoration:{...restoration,...delta}}))])assert.throws(()=>read(change));
});

test('accepts a bounded runtime receipt only for the exact QA candidate and archive',()=>{
 const {binding,output}=custodyReceipt();
 const actual=validateQaPreEntryCustodyReceipt({...binding,output:JSON.stringify(output)});
 assert.deepEqual(actual,output);
 assert.equal(Object.isFrozen(actual),true);
 assert.equal(Object.isFrozen(actual.reader),true);
 assert.equal(Object.isFrozen(actual.publisher),true);
});

test('closed grant evidence requires the original withdrawal and its native cancellation',()=>{
 const {binding,output}=custodyReceipt();
 const grant={controlHash:historical.controlHash,cancellationVerified:true,revocationVerified:true};
 const read=historicalGrant=>validateQaPreEntryCustodyReceipt({...binding,output:{...output,historicalGrant}});
 assert.deepEqual(read(grant).historicalGrant,grant);
 for(const mutation of [{controlHash:'a'.repeat(64)},{revocationVerified:false},{cancellationVerified:false},{grantId:'foreign'}]){
  assert.throws(()=>read({...grant,...mutation}));
 }
});

test('rejects a foreign archive, older run, different deployment and promoted evidence',()=>{
 const {binding,output}=custodyReceipt();
 const foreign=createQaPreEntryCustodyContext({...window,releaseZipSha256:'c'.repeat(64)});
 const stale=[{...binding,context:foreign,output},{...binding,observedFrom:3001,output},
  {...binding,readAt:2999,output},{...binding,readAt:window.expiresAt,output},
  {...binding,qaVersionId:'99999999-9999-4999-8999-999999999999',output}];
 for(const candidate of stale)assert.throws(()=>validateQaPreEntryCustodyReceipt(candidate));
 for(const patch of [{releaseZipSha256:foreign.releaseZipSha256},{sourceRevision:'9'.repeat(40)},
  {authorizesEffects:true},{scopeVerified:true},{operationalReadiness:true},{mayRetry:true},{status:'blocked'},
  {publisher:{...output.publisher,notBefore:new Date(3001).toISOString()}},
  {reader:{...output.reader,expiresAt:new Date(binding.readAt).toISOString()}},
  {publisher:{...output.publisher,expiresAt:'1970-01-01T00:01:00Z'}},{token:'invalid'}]){
  assert.throws(()=>validateQaPreEntryCustodyReceipt({...binding,output:{...output,...patch}}));
 }
 assert.throws(()=>validateQaPreEntryCustodyReceipt({...binding,output:JSON.stringify(output)+' '.repeat(2048)}));
 let getterCalled=false;
 const poisoned={...output,get reader(){getterCalled=true;return output.reader;}};
 assert.throws(()=>validateQaPreEntryCustodyReceipt({...binding,output:poisoned}));
 assert.equal(getterCalled,false);
});


test('only the fixed archived guard may verify the retired version identity',async()=>{
 const {assertArchivedOldGuardReceipt,createQaPreEntryCustodyContext,validateQaPreEntryCustodyReceipt}=await import('../lib/mcp-qa-finite-pre-entry-context.mjs');
 const {default:archive}=await import('../lib/mcp-qa-finite-initial-old-guard-evidence.json',{with:{type:'json'}});
 assert.equal(assertArchivedOldGuardReceipt(archive),undefined);
 const output=archive.observation,startAt=Date.parse(archive.admittedAt);
 const context=createQaPreEntryCustodyContext({sourceRevision:output.sourceRevision,releaseZipSha256:output.releaseZipSha256,startAt,expiresAt:startAt+300000});
 assert.notEqual(context.id,output.observationId);
 assert.throws(()=>validateQaPreEntryCustodyReceipt({output,context,qaVersionId:output.qaVersionId,
  observedFrom:Date.parse(archive.workflowStartedAt),readAt:Date.parse(archive.workflowEndedAt)}));
 assert.throws(()=>assertArchivedOldGuardReceipt({...archive,observation:{...output,observationId:context.id}}));
});

test('full v3 closed OAuth journal fits the bounded transport and keeps strict field checks',()=>{
 const {output}=custodyReceipt();
 const I0=1800000000000,startAt=I0+1100000,observedAt=startAt+200;
 const context=createQaPreEntryCustodyContext({...window,startAt,expiresAt:startAt+100000});
 const role={status:'active',expiresAt:new Date(startAt+120000).toISOString(),notBefore:null};
 const base={...output,observationId:context.id,observedAt,reader:role,publisher:role,
  githubRead:{verified:true,commentStatus:200,mainStatus:200,actionsStatus:200},
  historicalGrant:{controlHash:historical.controlHash,cancellationVerified:true,revocationVerified:true},
  priorPreparation:{entry:{entryHash:'1'.repeat(64),commandId:7000000000,sourceRevision:'c'.repeat(40),
   initialInstanceId:'afw-finite-initial-'+'a'.repeat(64),I0,operationDeadline:I0+25000},
   claimHash:'2'.repeat(64),materialHash:'3'.repeat(64),materialRowsPresent:true,materialAcknowledged:true,
   capsulePresent:true,trialHeadPresent:false,uploadJournalPresent:true,cleanupJournalPresent:true,
   armReceiptPresent:true,alarmAt:null,readUpload:'ack',readJournal:'receipt',
   restoration:{deploymentId:'77777777-7777-4777-8777-777777777777',observedAt:I0+920000,
    planHash:'4'.repeat(64),capsuleHash:'5'.repeat(64),receiptHash:'6'.repeat(64)},
   oauthJournalKeys:'authorization_send/close_ack/receipt'}};
 const read=wire=>validateQaPreEntryCustodyReceipt({output:wire,context,qaVersionId:candidateVersionId,
  observedFrom:startAt+100,readAt:startAt+300});
 const raw=JSON.stringify(base),bytes=Buffer.byteLength(raw);
 assert(bytes>2048&&bytes<QA_PRE_ENTRY_CUSTODY_MAX_BYTES);
 assert.deepEqual(read(raw),base);
 const {planHash,capsuleHash}=base.priorPreparation.restoration;
 const interrupted={planHash,capsuleHash,stateHash:'7'.repeat(64),stage:'ack_without_receipt'};
 const bounded={...base,priorPreparation:{...base.priorPreparation,restoration:null,interrupted,
  oauthJournalKeys:'complete_observed/close_ack/identity/20V'}};
 assert.deepEqual(read(JSON.stringify(bounded)),bounded);
 const causal=structuredClone(bounded);
 causal.priorPreparation.oauthJournalKeys='complete_observed/close_ack/identity/20C';
 assert.deepEqual(read(JSON.stringify(causal)),causal);
 const wrong=structuredClone(base);
 wrong.priorPreparation.oauthJournalKeys=causal.priorPreparation.oauthJournalKeys;
 assert.throws(()=>read(JSON.stringify(wrong)));
 const {oauthJournalKeys:removed,...prior}=base.priorPreparation;
 assert(removed);
 const withForm={...base,priorPreparation:{...prior,readJournal:'absent',readUpload:'absent',formKeys:'linked'}};
 const wireForm=JSON.stringify(withForm);
 assert(Buffer.byteLength(wireForm)<=QA_PRE_ENTRY_CUSTODY_MAX_BYTES);
 assert.deepEqual(read(wireForm),withForm);
 const boundary=raw+' '.repeat(QA_PRE_ENTRY_CUSTODY_MAX_BYTES-bytes);
 assert.deepEqual(read(boundary),base);
 assert.throws(()=>read(boundary+' '));
 assert.throws(()=>read(JSON.stringify({...base,authorizesEffects:true})));
 assert.throws(()=>read(JSON.stringify({...base,extra:'unsupported'})));
 assert.throws(()=>read(raw.replace('authorization_send','authorization_unknown')));
});

test('expired arm summary stays diagnostic, bounded and separate from a restoration',()=>{
 const {output}=custodyReceipt(),I0=1800000000000,startAt=I0+1100000;
 const context=createQaPreEntryCustodyContext({...window,startAt,expiresAt:startAt+100000});
 const role={status:'active',expiresAt:new Date(startAt+120000).toISOString(),notBefore:new Date(I0).toISOString()};
 const inactiveArm={versionId:'55555555-5555-4555-8555-555555555555',backupHash:'4'.repeat(64),
  sendHash:'5'.repeat(64),ackHash:'6'.repeat(64),receiptHash:'7'.repeat(64),
  planHash:'8'.repeat(64),stateHash:'9'.repeat(64),armHash:'a'.repeat(64)};
 const prior={entry:{entryHash:'1'.repeat(64),commandId:7000000000,sourceRevision:'c'.repeat(40),
  initialInstanceId:'afw-finite-initial-'+'a'.repeat(64),I0,operationDeadline:I0+25000},
  claimHash:'2'.repeat(64),materialHash:'3'.repeat(64),materialRowsPresent:true,materialAcknowledged:true,
  capsulePresent:false,trialHeadPresent:false,uploadJournalPresent:true,cleanupJournalPresent:true,
  armReceiptPresent:true,alarmAt:null,inactiveArm};
 const wire=patch=>JSON.stringify({...output,observationId:context.id,observedAt:startAt+200,
  reader:role,publisher:role,githubRead:{verified:true,commentStatus:200,mainStatus:200,actionsStatus:200},
  historicalGrant:{controlHash:historical.controlHash,cancellationVerified:true,revocationVerified:true},
  priorPreparation:{...prior,...patch}});
 const read=patch=>validateQaPreEntryCustodyReceipt({output:wire(patch),context,qaVersionId:candidateVersionId,
  observedFrom:startAt+100,readAt:startAt+300});
 assert(Buffer.byteLength(wire({}))<=QA_PRE_ENTRY_CUSTODY_MAX_BYTES);
 const value=read({});
 assert.deepEqual(value.priorPreparation.inactiveArm,inactiveArm);
 assert(Object.isFrozen(value.priorPreparation.inactiveArm));
 assert.equal(value.authorizesEffects,false);assert.equal(value.mayRetry,false);
 for(const patch of [{alarmAt:I0+900000},{trialHeadPresent:true},{capsulePresent:true},{restoration:null},
  {pendingUpload:null},{neverActivatedHash:'b'.repeat(64)},{armReceiptPresent:false},{uploadJournalPresent:false},
  {materialAcknowledged:false},{entry:{...prior.entry,I0:I0+20200}},{cleanupJournalPresent:false},
  {inactiveArm:{...inactiveArm,stateHash:inactiveArm.planHash}},{inactiveArm:{...inactiveArm,extra:1}}]){
  assert.throws(()=>read(patch));
 }
 for(const k of Object.keys(inactiveArm))assert.throws(()=>read({inactiveArm:{...inactiveArm,[k]:null}}));
});
