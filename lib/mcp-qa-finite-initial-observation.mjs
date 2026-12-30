import {describeSpentArm} from './mcp-qa-finite-spent-arm.mjs';
import {inspectClosedForm} from './mcp-qa-finite-closed-form.mjs';
import {inspectOAuthJournalKeys} from './mcp-qa-finite-oauth-journal-keys.mjs';
import {exchangedRevocationAnchor,revocationAnchor} from './mcp-qa-finite-probe-anchor.mjs';
import {hashFinitePolicyEffectIdentity} from './mcp-qa-finite-preparation-records.mjs';
import {decodeFiniteInitialEntry} from './mcp-qa-finite-initial-entry-records.mjs';
import {decodeFiniteInitialMaterialRecord as decode,initialHash as hash,initialCanonical as canonical,initialOwn as own,hashFiniteInitialMaterialRecord as hashMaterial} from './mcp-qa-finite-initial-material-records.mjs';
import {decodeFiniteInitialCapsule} from './mcp-qa-finite-initial-capsule-records.mjs';
import {FINITE_INITIAL_CLEANUP_PREFIX as cleanup,FINITE_INITIAL_CLEANUP_KINDS as kinds,decodeFiniteInitialCleanupRecord as decodeCleanup} from './mcp-qa-finite-initial-cleanup-records.mjs';

const root='afw.finite-initial-preparation.v1:';
const head='afw.qa-finite-trial.v1:head';
const fail=()=>{throw Error('Prior finite preparation observation unavailable');};

// A historical restoration is evidence only. Do not use the current deployment
// as the original plan's baseline or grant authority to archive or retry.
export function readRestoration(rows,entry,selector,ack,alarmAt){
 if(!rows.has(cleanup+'receipt'))return null;
 if(!entry||!selector||!ack||alarmAt!==null)fail();
 const capsule=decodeFiniteInitialCapsule(rows.get(root+'capsule'));
 const read=k=>decodeCleanup(kinds[k],rows.get(cleanup+k));
 const state=read('state'),arm=read('arm-ack'),completion=read('activation-completion');
 const send=read('restore-send'),received=read('restore-ack'),receipt=read('receipt');
 const planHash=capsule.cleanupPlanHash;
 if([state,arm,completion,send,received,receipt].some(r=>r.planHash!==planHash)||
    ['entryHash','I0','sourceRevision','sourceTree','qaVersionId','initialInstanceId'].some(k=>capsule[k]!==entry[k])||
    capsule.materialHash!==selector.materialHash||capsule.selectorHash!==ack.selectorHash||
    capsule.materialAckHash!==hashMaterial('InitialAck',ack)||
    capsule.cleanupArmAckHash!==arm.recordHash||arm.alarmAt!==capsule.C0||
    capsule.activationCompletionHash!==completion.recordHash||completion.deploymentId!==capsule.activatedDeploymentId||
    completion.candidateVersionId!==capsule.activatedVersionId||
    send.activationCompletionHash!==completion.recordHash||send.annotation!=='afw-finite-initial-restore-'+planHash||
    send.issuedAt<capsule.C0||send.deadline>capsule.C1||received.sendHash!==send.recordHash||
    received.acknowledgedAt<send.issuedAt||received.acknowledgedAt>=send.deadline||
    receipt.restoreAckHash!==received.recordHash||receipt.observedAt<received.acknowledgedAt||
    receipt.observedAt>=capsule.C1||receipt.outcome!=='restored'||receipt.deploymentId!==received.deploymentId||
    receipt.deploymentId===completion.deploymentId||state.status!=='complete'||state.nextAt!==null||
    state.deliveries<1||state.previousHash===null)fail();
 return {planHash,capsuleHash:capsule.capsuleHash,receiptHash:receipt.recordHash,
  deploymentId:receipt.deploymentId,observedAt:receipt.observedAt};
}

// A spent alarm is a diagnostic, never a successful restore. Keep the
// original receipt null even when an operator has restored traffic separately.
export function interruptedAlarm(rows,entry,selector,ack,alarmAt){
 if(rows.has(cleanup+'receipt')||!rows.has(root+'capsule')||alarmAt!==null||
    !rows.has(cleanup+'state')||rows.has(head))return null;
 const read=k=>decodeCleanup(kinds[k],rows.get(cleanup+k));
 const state=read('state');
 if(state.status!=='admin_pending')return null;
 if(!entry||!selector||!ack||state.deliveries!==3||state.previousHash===null||state.nextAt!==null)fail();
 const capsule=decodeFiniteInitialCapsule(rows.get(root+'capsule'));
 const arm=read('arm-ack'),activation=read('activation-completion');
 const planHash=capsule.cleanupPlanHash;
 if([state,arm,activation].some(r=>r.planHash!==planHash)||
    ['entryHash','I0','sourceRevision','sourceTree','qaVersionId','initialInstanceId'].some(k=>capsule[k]!==entry[k])||
    capsule.materialHash!==selector.materialHash||capsule.selectorHash!==ack.selectorHash||
    capsule.materialAckHash!==hashMaterial('InitialAck',ack)||
    capsule.cleanupArmAckHash!==arm.recordHash||arm.alarmAt!==capsule.C0||
    capsule.activationCompletionHash!==activation.recordHash||activation.deploymentId!==capsule.activatedDeploymentId||
    activation.candidateVersionId!==capsule.activatedVersionId)fail();
 const send=rows.has(cleanup+'restore-send')?read('restore-send'):null;
 const received=rows.has(cleanup+'restore-ack')?read('restore-ack'):null;
 if(send&&(send.planHash!==planHash||send.activationCompletionHash!==activation.recordHash||
    send.annotation!=='afw-finite-initial-restore-'+planHash||send.issuedAt<capsule.C0||send.deadline>capsule.C1))fail();
 if(received&&(!send||received.planHash!==planHash||received.sendHash!==send.recordHash||
    received.acknowledgedAt<send.issuedAt||received.acknowledgedAt>=send.deadline||
    received.deploymentId===activation.deploymentId))fail();
 return {planHash,capsuleHash:capsule.capsuleHash,stateHash:state.recordHash,
  stage:received?'ack_without_receipt':send?'send_without_ack':'no_send_record'};
}

// Validate the sealed diagnostic envelope, not authority to publish or archive.
// Full upload codecs and provider comparisons stay in the independent writer.
function readDigest(kind,raw){
 if(typeof raw!=='string'||Buffer.byteLength(raw)>65536)fail();
 const row=own(JSON.parse(raw)),{recordHash,...body}=row;
 if(body.purpose!=='afw.finite-initial-upload-'+kind+'.v1'||hash(body.purpose,body)!==recordHash||canonical(row)!==raw)fail();
 return row;
}

// Inspect only this entry. Older preserved uploads may still exist under
// other prefixes. Never serialize backup contents, credentials or request data.
async function inspectPendingUpload(tx,entry,materialAck,check,spent=false){
 const prefix='afw.finite-initial-upload.v1:'+entry.entryHash+':';
 const keys=['backup','send','ack','receipt'].map(k=>prefix+k);
 check();
 const rows=await tx.get(keys);
 check();
 if(!(rows instanceof Map)||[...rows.keys()].some(k=>!keys.includes(k)))fail();
 if(spent&&rows.size!==4)fail();
 if(!rows.size)return null;
 if(keys.some((k,i)=>rows.has(k)!==(i<rows.size)))fail();
 const [backup,send,ack,receipt]=['backup','send','ack','receipt'].slice(0,rows.size)
  .map((kind,i)=>readDigest(kind,rows.get(keys[i])));
 for(const row of [backup,send,receipt].filter(Boolean)){
  if(row.materialHash!==materialAck.materialHash||
     ['entryHash','sourceRevision','sourceTree','qaVersionId','initialInstanceId'].some(k=>row[k]!==entry[k])||
     row.baselineVersionId!==backup.baselineVersionId||row.baselineDeploymentId!==backup.baselineDeploymentId)fail();
 }
 const time=Number.isSafeInteger;
 if(send&&(!time(send.issuedAt)||!time(send.deadline)||send.issuedAt>=send.deadline||send.deadline-send.issuedAt>5000||send.manifestHash!==backup.recordHash||send.issuedAt<materialAck.acknowledgedAt||send.deadline>entry.operationDeadline))fail();
 if(ack&&(!time(ack.acknowledgedAt)||typeof ack.uploadedVersionId!=='string'||ack.sendHash!==send.recordHash||ack.uploadedVersionId===entry.qaVersionId||ack.uploadedVersionId===backup.baselineVersionId||
   ack.acknowledgedAt<send.issuedAt||ack.acknowledgedAt>send.deadline))fail();
 if(receipt&&(!time(receipt.afterObservedAt)||!time(receipt.recordedAt)||receipt.recordedAt<receipt.afterObservedAt||receipt.manifestHash!==backup.recordHash||receipt.sendHash!==send.recordHash||receipt.ackHash!==ack.recordHash||
   receipt.uploadedVersionId!==ack.uploadedVersionId||receipt.moduleHash!==send.moduleHash||
   receipt.afterObservedAt<ack.acknowledgedAt||receipt.recordedAt>entry.operationDeadline))fail();
 let evidence;
 if(spent){
  check();
  const records=await tx.list({prefix:cleanup,limit:4});
  const at=check();
  // A fourth row, even a SEND with no ACK, makes this evidence unavailable.
  if(!(records instanceof Map)||records.size!==3)fail();
  const read=k=>decodeCleanup(kinds[k],records.get(cleanup+k));
  evidence=describeSpentArm(entry,read('plan'),read('state'),read('arm-ack'),receipt,at);
 }
 return {...evidence,backupHash:backup.recordHash,sendHash:send?.recordHash??null,ackHash:ack?.recordHash??null,
  receiptHash:receipt?.recordHash??null,versionId:ack?.uploadedVersionId??null};
}

/** Observes a single transaction snapshot. The caller supplies the existing
 * closed custody guard. No runtime record or alarm is changed. */
export async function inspectPriorFinitePreparation({storage,check}){
 check();
 const snapshot=await storage.transaction(async tx=>{
  check();
  const rows=await tx.get([root+'entry',root+'once',root+'selector',root+'ack',root+'capsule',head,cleanup+'arm-ack',
   ...['state','activation-send','activation-ack','activation-completion','restore-send','restore-ack','receipt'].map(k=>cleanup+k)]);
  check();
  if(!(rows instanceof Map))fail();
  const present=async prefix=>{
   check();const rows=await tx.list({prefix,limit:1});check();
   if(!(rows instanceof Map)||rows.size>1)fail();
   return rows.size!==0;
  };
  const entry=rows.has(root+'entry')?decodeFiniteInitialEntry(rows.get(root+'entry')):null;
  const claim=rows.has(root+'once')?decode('InitialClaim',rows.get(root+'once')):null;
  const selector=rows.has(root+'selector')?decode('InitialSelector',rows.get(root+'selector')):null;
  const ack=rows.has(root+'ack')?decode('InitialAck',rows.get(root+'ack')):null;
  if(claim&&(!entry||claim.commandHash!==entry.commandHash||['commandId','sourceRevision','sourceTree','qaVersionId','initialInstanceId','I0','initialDeadline'].some(key=>claim.intent[key]!==entry[key])))fail();
  const intentHash=claim?hash('afw.finite-initial-intent.v1',claim.intent):null;
  if(selector&&(!claim||selector.claimHash!==claim.claimHash||selector.intentHash!==intentHash||
     selector.sourceRevision!==entry.sourceRevision||selector.qaVersionId!==entry.qaVersionId||
     selector.preconnectionId!==claim.ids.preconnectionId))fail();
  if(ack&&(!selector||ack.claimHash!==claim.claimHash||ack.intentHash!==intentHash||
     ack.materialHash!==selector.materialHash||ack.selectorHash!==hash('afw.finite-initial-selector.v1',selector)))fail();
  if(selector){
   const material=decode('InitialMaterial',await tx.get(root+'material:'+selector.materialHash));
   check();
   if(material.materialHash!==selector.materialHash||material.claimHash!==claim.claimHash)fail();
  }
  const materialRowsPresent=await present(root+'material:');
  const uploadJournalPresent=await present('afw.finite-initial-upload.v1:');
  const cleanupJournalPresent=await present(cleanup);
  const alarmAt=await tx.getAlarm();
  check();
  if(alarmAt!==null&&(!Number.isSafeInteger(alarmAt)||alarmAt<0))fail();
  const pendingUpload=entry&&ack&&uploadJournalPresent&&!cleanupJournalPresent&&!rows.has(root+'capsule')&&
   !rows.has(head)&&alarmAt===null?await inspectPendingUpload(tx,entry,ack,check):null;
  const inactiveArm=entry&&ack&&uploadJournalPresent&&cleanupJournalPresent&&rows.has(cleanup+'arm-ack')&&
   !rows.has(root+'capsule')&&!rows.has(head)&&alarmAt===null&&
   !['activation-send','activation-ack','activation-completion','restore-send','restore-ack','receipt'].some(k=>rows.has(cleanup+k))
   ?await inspectPendingUpload(tx,entry,ack,check,true):null;
  // Diagnostic digest only. The writer separately requires a complete
  // state chain, an unchanged provider pointer and no activation send.
  let neverActivatedHash;
  if(!rows.has(root+'capsule')&&rows.has(cleanup+'receipt')){
   const read=k=>decodeCleanup(kinds[k],rows.get(cleanup+k));
   const r=read('receipt'),state=read('state');
   if(r.outcome!=='never_activated'||r.planHash!==read('arm-ack').planHash||
      r.planHash!==state.planHash||state.status!=='complete')fail();
   neverActivatedHash=r.recordHash;
  }
  const interrupted=interruptedAlarm(rows,entry,selector,ack,alarmAt);
  const restoration=rows.has(root+'capsule')?readRestoration(rows,entry,selector,ack,alarmAt):null;
  // Diagnostic only. Never export journal values or treat key presence as a verified effect.
  let readJournal,readUpload;
  if((restoration||interrupted)&&!rows.has(head)){
   const keys=effect=>{
    const id=hashFinitePolicyEffectIdentity({kind:'connection',preconnectionId:selector.preconnectionId,
     sourceRevision:entry.sourceRevision,stage:'connection',effect});
    return ['send','ack','receipt'].map(k=>'afw.finite-policy-effect.v1:'+id+':'+k);
   };
   const upload=keys('upload'),activation=keys('activation'),all=[...upload,...activation];
   const evidence=await tx.get(all);
   check();
   if(!(evidence instanceof Map)||[...evidence.keys()].some(k=>!all.includes(k)))fail();
   const progress=group=>{
    const n=group.filter(k=>evidence.has(k)).length;
    if(group.some((k,i)=>evidence.has(k)!==(i<n)))fail();
    return ['absent','send','ack','receipt'][n];
   };
   readUpload=progress(upload);readJournal=progress(activation);
   if(readUpload==='receipt'||readJournal!=='absent'&&readUpload!=='ack')fail();
  }
  // A terminal alarm with a qualified ACK can be inspected, but it still
  // has no outer receipt. Never convert that interruption into restoration.
  const eligible=restoration!==null||interrupted?.stage==='ack_without_receipt';
  const anchor=restoration?exchangedRevocationAnchor():revocationAnchor();
  // Both readers checked their own sealed records in this same snapshot.
  const matched=restoration?restoration.receiptHash===anchor.receiptHash:
   interrupted?.stage==='ack_without_receipt'&&interrupted.stateHash===anchor.stateHash&&
   interrupted.planHash===anchor.planHash&&interrupted.capsuleHash===anchor.capsuleHash;
  const recovery=matched?{
    restoreSend:decodeCleanup('RestoreSend',rows.get(cleanup+'restore-send')),
    restoreAck:decodeCleanup('RestoreAck',rows.get(cleanup+'restore-ack')),restoration
   }:null;
  const oauthJournalKeys=eligible&&readJournal==='receipt'&&readUpload==='ack'
   ?await inspectOAuthJournalKeys(tx,selector.preconnectionId,check,entry,anchor,recovery):null;
  const formKeys=restoration&&readJournal==='absent'&&readUpload==='absent'
   ?await inspectClosedForm(tx,decodeFiniteInitialCapsule(rows.get(root+'capsule')),restoration.observedAt,check):null;
  return {
   ...formKeys?{formKeys}:{},
   ...neverActivatedHash?{neverActivatedHash}:{},
   ...pendingUpload?{pendingUpload}:{},
   ...inactiveArm?{inactiveArm}:{},
   ...oauthJournalKeys?{oauthJournalKeys}:{},
   ...readJournal?{readJournal,readUpload}:{},
   ...interrupted?{interrupted}:{},
   entry:entry?{entryHash:entry.entryHash,commandId:entry.commandId,sourceRevision:entry.sourceRevision,
    initialInstanceId:entry.initialInstanceId,I0:entry.I0,operationDeadline:entry.operationDeadline}:null,
   claimHash:claim?.claimHash??null,
   materialHash:selector?.materialHash??null,
   materialRowsPresent,materialAcknowledged:ack!==null,
   ...rows.has(root+'capsule')?{restoration}:{},
   capsulePresent:rows.has(root+'capsule'),trialHeadPresent:rows.has(head),
   uploadJournalPresent,cleanupJournalPresent,armReceiptPresent:rows.has(cleanup+'arm-ack'),alarmAt
  };
 });
 check();
 return snapshot;
}
