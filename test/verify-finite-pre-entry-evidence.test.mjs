import {exchangedRead272,exchangedRead265,exchangedRead262,revokedRead247 as priorPin} from '../lib/mcp-qa-finite-independent-history.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {QA_CLOUD_CLOSED_PINS as pins} from '../lib/mcp-qa-cloud-runtime-pins.mjs';
import {createQaPreEntryCustodyContext} from '../lib/mcp-qa-finite-pre-entry-context.mjs';
import {verifyFiniteCandidatePreEntry,verifyFinitePreEntryEvidence} from '../scripts/verify-finite-pre-entry-evidence.mjs';

import {preEntryEvidenceFixture as fixture} from './fixtures/finite-pre-entry-evidence.mjs';
const sourceRevision='a'.repeat(40),sourceTree='b'.repeat(40),zip='c'.repeat(64);
const candidate='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const restored='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',staged='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const start=Date.parse('2026-11-25T15:30:40Z'),stamp=offset=>new Date(start+offset).toISOString();
const context=createQaPreEntryCustodyContext({sourceRevision,releaseZipSha256:zip,startAt:start,expiresAt:start+300000});

test('links an exact R2 draft to the primary receipt and the restored QA deployment',()=>{
 const result=verifyFinitePreEntryEvidence(fixture());
 assert.equal(result.status,'matched');
 assert.equal(result.releaseZipSha256,zip);
 assert.equal(result.qaRestorationDeploymentId,restored);
 assert.equal(result.observationId,context.id);
 assert.equal(result.completePackage,false);
 assert.equal(result.authorizesDeployment,false);
 assert.equal(result.operationalReadiness,false);
});

test('matches the same primary custody when Cloudflare returns its parameters as an object',()=>{
 const input=fixture();
 input.primary.params=JSON.parse(input.primary.params);
 assert.equal(verifyFinitePreEntryEvidence(input).observationId,context.id);
});

for(const [label,change] of [
 ['an unrelated observation in the primary parameter object',x=>{
  x.primary.params={...JSON.parse(x.primary.params),observationId:'0'.repeat(64)};
 }],
 ['an additional field in the primary parameter object',x=>{
  x.primary.params={...JSON.parse(x.primary.params),extra:true};
 }],
 ['an unrelated ZIP receipt',x=>{x.primary.output.releaseZipSha256='1'.repeat(64);}],
 ['a changed wrapper commitment',x=>{x.draft.preEntry.qaCustodyProbeTemplateSha256='1'.repeat(64);}],
 ['a different R2 rollback archive',x=>{x.draft.historicalArchiveSha256='1'.repeat(64);}],
 ['a different observation embedded in the CI artifact',x=>{x.custody.nativeResult.reader.expiresAt=stamp(7200000);}],
 ['a changed source tree',x=>{x.source.tree.sha='1'.repeat(40);}],
 ['a failed or retried run',x=>{x.custodyRun.run_attempt=2;}],
 ['an unrelated command',x=>{x.comment.id++;}],
 ['an older Workflow response',x=>{x.primary.step_count=0;}],
 ['a mismatched candidate',x=>{x.custody.candidateVersionId=pins.qaClosed.id;}],
 ['a rollback to an alternate deployment',x=>{x.custody.finalReadback.deployments.qa.deploymentId=staged;}],
 ['a primary rollback that contains the candidate',x=>{x.restoration.versions[0].version_id=candidate;}],
 ['a primary rollback that postdates closed verification',x=>{x.restoration.created_on=stamp(116001);}],
 ['an inaccurate rollback module hash',x=>{x.custody.finalReadback.profiles.qa.moduleHash='a'.repeat(64);}],
 ['an unfinished Workflow',x=>{x.custody.finalReadback.allOwnWorkflowsTerminal=false;}],
 ['a rollback beyond the original deadline',x=>{x.custody.finalReadback.observedAt=stamp(480000);}],
 ['a launched state disguised as a draft',x=>{x.draft.completePackage=true;}],
])test('rejects '+label,()=>{
 const input=fixture();
 change(input);
 assert.throws(()=>verifyFinitePreEntryEvidence(input),/Pre-entry evidence unavailable/);
});

test('a closed QA receipt cannot qualify different candidate ZIP bytes',async()=>{
 const evidence=fixture();
 await assert.rejects(()=>verifyFiniteCandidatePreEntry({
  evidence,archive:Buffer.from('different ZIP bytes'),sourceRevision,sourceTree,
  workflowHash:'e'.repeat(64),expectedArchiveSha256:zip,
 }),{message:'Candidate and pre-entry evidence unavailable'});
});

test('a candidate readback cannot use QA evidence for another revision',async()=>{
 await assert.rejects(()=>verifyFiniteCandidatePreEntry({
  evidence:fixture(),archive:Buffer.from('candidate ZIP'),sourceRevision:'1'.repeat(40),sourceTree,
  workflowHash:'e'.repeat(64),expectedArchiveSha256:zip,
 }),{message:'Candidate and pre-entry evidence unavailable'});
});

test('the R2 candidate is unavailable before any read if custody evidence is for another ZIP',async()=>{
 let requests=0;
 await assert.rejects(()=>verifyFiniteCandidatePreEntry({
  evidence:fixture(),r2Credential:'https://unused.invalid',sourceRevision,sourceTree,
  workflowHash:'e'.repeat(64),expectedArchiveSha256:'1'.repeat(64),
  fetchImpl:async()=>{requests++;throw Error('unexpected R2 read');},
 }),{message:'Candidate and pre-entry evidence unavailable'});
 assert.equal(requests,0);
});

test('the interrupted read needs an exact revocation comparison, not just both issuer keys',()=>{
 const tag='complete_observed/close_ack/identity';
 const input=keys=>{
  const data=fixture(),I0=start-1200000;
  const prior={entry:{entryHash:'1'.repeat(64),commandId:123,sourceRevision:'c'.repeat(40),
   initialInstanceId:'afw-finite-initial-'+'a'.repeat(64),I0,operationDeadline:I0+25000},
   claimHash:'2'.repeat(64),materialHash:'3'.repeat(64),materialRowsPresent:true,materialAcknowledged:true,
   capsulePresent:true,trialHeadPresent:false,uploadJournalPresent:true,cleanupJournalPresent:true,
   armReceiptPresent:true,alarmAt:null,readUpload:'ack',readJournal:'receipt',restoration:null,
   interrupted:{planHash:'4'.repeat(64),capsuleHash:'5'.repeat(64),stateHash:'6'.repeat(64),stage:'ack_without_receipt'},
   oauthJournalKeys:keys};
  data.primary.output.priorPreparation=prior;
  data.custody.nativeResult.priorPreparation=structuredClone(prior);
  return data;
 };
 for(const suffix of ['','/00','/01','/02','/10','/11','/12','/20','/21','/22','/20C',...[...'PKBQTFLDSHAEXR'].map(k=>'/20'+k)]){
  assert.throws(()=>verifyFinitePreEntryEvidence(input(tag+suffix)),/Pre-entry evidence unavailable/);
 }
 const ok=input(tag+'/20V');
 const r=verifyFinitePreEntryEvidence(ok);
 assert.equal(r.status,'matched');assert.equal(r.authorizesDeployment,false);
 ok.custody.nativeResult.priorPreparation.oauthJournalKeys=tag+'/20H';
 assert.throws(()=>verifyFinitePreEntryEvidence(ok));
});

test('exchanged grant needs the exact restored predecessor and a checked revocation before launch',()=>{
 const p=exchangedRead272,tag='sdk_reference/close_ack/receipt';
 const make=(suffix,edit=()=>{})=>{
  const e=fixture({startAt:p.I0+2000000});
  const prior={entry:{entryHash:p.entryHash,commandId:p.commandId,sourceRevision:p.sourceRevision,
   initialInstanceId:p.initialInstanceId,I0:p.I0,operationDeadline:p.operationDeadline},
   claimHash:p.claimHash,materialHash:p.materialHash,materialRowsPresent:true,materialAcknowledged:true,
   capsulePresent:true,trialHeadPresent:false,uploadJournalPresent:true,cleanupJournalPresent:true,
   armReceiptPresent:true,alarmAt:null,readUpload:'ack',readJournal:'receipt',
   restoration:{planHash:p.planHash,capsuleHash:p.capsuleHash,receiptHash:p.receiptHash,
    deploymentId:p.restoredId,observedAt:p.observedAt},oauthJournalKeys:tag+suffix};
  edit(prior);
  for(const v of [e.primary.output,e.custody.nativeResult])v.priorPreparation=structuredClone(prior);
  return e;
 };
 for(const suffix of ['/22V','/22C']){
  const result=verifyFinitePreEntryEvidence(make(suffix));
  assert.equal(result.status,'matched');
  assert.equal(result.operationalReadiness,false);
  assert.equal(result.authorizesDeployment,false);
  for(const edit of [x=>x.entry.commandId++,x=>x.entry.entryHash='1'.repeat(64),x=>x.materialHash='a'.repeat(64),
   x=>x.trialHeadPresent=true,x=>x.alarmAt=p.alarmAt,x=>x.readUpload='send',x=>x.readJournal='absent',
   x=>x.materialAcknowledged=false,x=>x.uploadJournalPresent=false,x=>x.armReceiptPresent=false,
   x=>x.restoration.receiptHash='2'.repeat(64),x=>x.restoration.deploymentId=restored,x=>x.restoration.observedAt++,
   x=>{delete x.oauthJournalKeys;},x=>x.oauthJournalKeys='complete_observed/close_ack/identity/20V']){
   assert.throws(()=>verifyFinitePreEntryEvidence(make(suffix,edit)));
  }
 }
 for(const suffix of ['','/00','/22','/21C','/20V','/22metadata',...[...'PKBQTFLDSHAEXR'].map(x=>'/22'+x)]){
  assert.throws(()=>verifyFinitePreEntryEvidence(make(suffix)));
 }
 for(const suffix of ['/22V','/22C']){
  for(const earlier of [exchangedRead262,exchangedRead265]){
   const replay=make(suffix,prior=>{
    for(const key of Object.keys(prior.entry))prior.entry[key]=earlier[key];
    for(const key of ['claimHash','materialHash'])prior[key]=earlier[key];
    for(const key of Object.keys(prior.restoration))prior.restoration[key]=earlier[key==='deploymentId'?'restoredId':key];
   });
   assert.throws(()=>verifyFinitePreEntryEvidence(replay));
  }
 }
 // A raw diagnostic without a revocation comparison cannot serve as a receipt.
 assert.throws(()=>verifyFinitePreEntryEvidence(make('',x=>x.entry.commandId++)));
 const mixed=make('/22C');
 mixed.custody.nativeResult.priorPreparation.oauthJournalKeys=tag+'/22V';
 assert.throws(()=>verifyFinitePreEntryEvidence(mixed));
});

test('a correlated clock proof is scoped to one expired journal and cannot stand in for the alarm receipt',()=>{
 const p=priorPin;
 const prior={entry:{entryHash:p.entryHash,commandId:p.commandId,sourceRevision:p.sourceRevision,
  initialInstanceId:p.initialInstanceId,I0:p.I0,operationDeadline:p.operationDeadline},
  claimHash:p.claimHash,materialHash:p.materialHash,materialRowsPresent:true,materialAcknowledged:true,
  capsulePresent:true,trialHeadPresent:false,uploadJournalPresent:true,cleanupJournalPresent:true,
  armReceiptPresent:true,alarmAt:null,readUpload:'ack',readJournal:'receipt',restoration:null,
  interrupted:{planHash:p.planHash,capsuleHash:p.capsuleHash,stateHash:p.stateHash,stage:'ack_without_receipt'},
  oauthJournalKeys:'complete_observed/close_ack/identity/20C'};
 const make=()=>{
  const e=fixture({startAt:p.I0+2000000});
  e.primary.output.priorPreparation=structuredClone(prior);
  e.custody.nativeResult.priorPreparation=structuredClone(prior);
  return e;
 };
 const yes=verifyFinitePreEntryEvidence(make());
 assert.equal(yes.status,'matched');assert.equal(yes.authorizesDeployment,false);
 assert.equal(yes.operationalReadiness,false);
 for(const change of [
  x=>x.entry.commandId++,x=>x.entry.entryHash='a'.repeat(64),x=>x.claimHash='b'.repeat(64),
  x=>x.interrupted.stateHash='c'.repeat(64),x=>x.interrupted.planHash='d'.repeat(64),
  x=>x.oauthJournalKeys='complete_observed/close_ack/identity/20E'
 ]){
  const e=make();
  for(const v of [e.primary.output,e.custody.nativeResult])change(v.priorPreparation);
  assert.throws(()=>verifyFinitePreEntryEvidence(e));
 }
 const mixed=make();
 mixed.custody.nativeResult.priorPreparation.oauthJournalKeys='complete_observed/close_ack/identity/20V';
 assert.throws(()=>verifyFinitePreEntryEvidence(mixed));
});
