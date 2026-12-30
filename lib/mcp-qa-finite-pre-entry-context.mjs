import {parseOAuthJournalKeys} from './mcp-qa-finite-oauth-journal-keys.mjs';
import {QA_CLOUD_CLOSED_PINS as archivedPins} from './mcp-qa-cloud-closed-pins.mjs';
import {finiteFields as fields,finiteHash as hash,finiteHex as hex,finiteTime as time} from './mcp-finite-evidence.mjs';
import {QA_CLOUD_CLOSED_PINS} from './mcp-qa-cloud-runtime-pins.mjs';
import historical from '../scripts/mcp-qa-legacy-historical-context.json' with {type:'json'};

// Full v3 receipts can exceed 2 KiB with the prior OAuth journal, GitHub
// read and historical grant together. Bound UTF-8 at both transport edges.
export const QA_PRE_ENTRY_CUSTODY_MAX_BYTES=2304;
export const QA_PRE_ENTRY_CUSTODY_RECEIPT_PURPOSE='afw.qa-pre-entry-custody.v3';
const purpose='afw.qa-pre-entry-custody-context.v3';
const qa=QA_CLOUD_CLOSED_PINS.qaClosed;
const inputKeys=['sourceRevision','releaseZipSha256','startAt','expiresAt'];
const fail=()=>{throw Error('Closed pre-entry custody context unavailable');};

export function createQaPreEntryCustodyContext(input){
 return makeContext(input,qa);
}
function makeContext(input,qa){
 const {sourceRevision,releaseZipSha256,startAt,expiresAt}=fields(input,inputKeys);
 if(!hex(sourceRevision,40)||!hex(releaseZipSha256,64)||!time(startAt)||!time(expiresAt)||expiresAt<=startAt||expiresAt-startAt>600000)fail();
 const baselineVersionId=qa.id,baselineModuleHash=qa.module.sha256;
 const id=hash([purpose,sourceRevision,releaseZipSha256,baselineVersionId,baselineModuleHash,startAt,expiresAt]);
 return Object.freeze({purpose,id,sourceRevision,releaseZipSha256,baselineVersionId,baselineModuleHash,startAt,expiresAt});
}

/** Canonical content only. Runtime authority still depends on the closed
 * bindings, exact actor, admitted Workflow and current window. */
export function readQaPreEntryCustodyContext(value){
 const input=fields(value,['purpose','id','sourceRevision','releaseZipSha256','baselineVersionId','baselineModuleHash','startAt','expiresAt']);
 const context=createQaPreEntryCustodyContext({sourceRevision:input.sourceRevision,releaseZipSha256:input.releaseZipSha256,startAt:input.startAt,expiresAt:input.expiresAt});
 if(Object.keys(context).some(key=>input[key]!==context[key]))fail();
 return context;
}

/** Cloudflare's Workflow API can read back these fields as an object or as JSON text. */
export function readQaPreEntryCustodyWorkflowParams(value){
 return fields(typeof value==='string'?JSON.parse(value):value,['operation','observationId']);
}

export function renderQaPreEntryCustodyModule(value){
 return 'export const custodyContext=Object.freeze('+JSON.stringify(readQaPreEntryCustodyContext(value))+');\n';
}

function receiptTime(value){
 if(typeof value!=='string'||value.length!==24)fail();
 const stamp=Date.parse(value);
 if(!time(stamp)||new Date(stamp).toISOString()!==value)fail();
 return stamp;
}

function readActiveRole(value,observedAt,readAt){
 const role=fields(value,['status','expiresAt','notBefore']);
 if(role.status!=='active'||receiptTime(role.expiresAt)<=readAt||
    role.notBefore!==null&&receiptTime(role.notBefore)>observedAt)fail();
 return role;
}

function readPriorPreparation(value,observedAt){
 const hasArm=value!=null&&Object.hasOwn(value,'inactiveArm');
 const hasClose=value!=null&&Object.hasOwn(value,'neverActivatedHash');
 const hasPending=value!=null&&Object.hasOwn(value,'pendingUpload');
 const hasOAuth=value!=null&&Object.hasOwn(value,'oauthJournalKeys');
 const hasForm=value!=null&&Object.hasOwn(value,'formKeys');
 const hasJournal=value!=null&&Object.hasOwn(value,'readJournal');
 const hasUpload=value!=null&&Object.hasOwn(value,'readUpload');
 const hasInterruption=value!=null&&Object.hasOwn(value,'interrupted');
 const hasRestoration=value!=null&&Object.hasOwn(value,'restoration');
 const snapshot=fields(value,['entry','claimHash','materialHash','materialRowsPresent','materialAcknowledged',
  'capsulePresent','trialHeadPresent','uploadJournalPresent','cleanupJournalPresent','armReceiptPresent','alarmAt',...hasArm?['inactiveArm']:[],...hasClose?['neverActivatedHash']:[],...hasPending?['pendingUpload']:[],...hasOAuth?['oauthJournalKeys']:[],...hasForm?['formKeys']:[],...hasJournal?['readJournal']:[],...hasUpload?['readUpload']:[],...hasRestoration?['restoration']:[],...hasInterruption?['interrupted']:[]]);
 for(const key of ['claimHash','materialHash'])if(snapshot[key]!==null&&!hex(snapshot[key],64))fail();
 for(const key of ['materialRowsPresent','materialAcknowledged','capsulePresent','trialHeadPresent','uploadJournalPresent','cleanupJournalPresent','armReceiptPresent'])if(typeof snapshot[key]!=='boolean')fail();
 if(snapshot.alarmAt!==null&&!time(snapshot.alarmAt))fail();
 const entry=snapshot.entry===null?null:fields(snapshot.entry,['entryHash','commandId','sourceRevision','initialInstanceId','I0','operationDeadline']);
 if(entry&&(!hex(entry.entryHash,64)||!Number.isSafeInteger(entry.commandId)||entry.commandId<1||!hex(entry.sourceRevision,40)||
    typeof entry.initialInstanceId!=='string'||!/^afw-finite-initial-[a-f0-9]{64}$/.test(entry.initialInstanceId)||
    !time(entry.I0)||entry.I0>observedAt||!time(entry.operationDeadline)||entry.operationDeadline<=entry.I0||
    entry.operationDeadline>entry.I0+300000))fail();
 if(snapshot.claimHash!==null&&!entry||snapshot.materialHash!==null&&(!snapshot.claimHash||!snapshot.materialRowsPresent)||
    snapshot.materialAcknowledged&&snapshot.materialHash===null||snapshot.armReceiptPresent&&!snapshot.cleanupJournalPresent)fail();
 if(hasClose&&(!hex(snapshot.neverActivatedHash,64)||!entry||!snapshot.armReceiptPresent||!snapshot.uploadJournalPresent||
    !snapshot.materialAcknowledged||snapshot.alarmAt!==null||snapshot.capsulePresent||snapshot.trialHeadPresent))fail();
 let inactiveArm;
 if(hasArm){
  if(!entry||!snapshot.armReceiptPresent||!snapshot.uploadJournalPresent||!snapshot.materialAcknowledged||
     snapshot.capsulePresent||snapshot.trialHeadPresent||snapshot.alarmAt!==null||observedAt<=entry.I0+1080000||
     hasClose||hasPending||hasInterruption||hasRestoration||hasOAuth||hasForm||hasJournal||hasUpload)fail();
  const keys=['backupHash','sendHash','ackHash','receiptHash','planHash','stateHash','armHash'];
  const p=fields(snapshot.inactiveArm,[...keys,'versionId']);
  if(typeof p.versionId!=='string'||!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(p.versionId)||
     keys.some(k=>!hex(p[k],64))||new Set(keys.map(k=>p[k])).size!==keys.length)fail();
  inactiveArm=Object.freeze({...p});
 }
 let pendingUpload;
 if(hasPending){
  if(!entry||!snapshot.uploadJournalPresent||!snapshot.materialAcknowledged||snapshot.cleanupJournalPresent||
     snapshot.capsulePresent||snapshot.trialHeadPresent||snapshot.alarmAt!==null||hasJournal||hasUpload||hasOAuth||hasRestoration||hasInterruption)fail();
  const keys=['backupHash','sendHash','ackHash','receiptHash'];
  const p=fields(snapshot.pendingUpload,[...keys,'versionId']);
  if(!hex(p.backupHash,64)||keys.some((k,i)=>p[k]!==null&&(!hex(p[k],64)||i>0&&p[keys[i-1]]===null)))fail();
  if(p.ackHash===null?p.versionId!==null:typeof p.versionId!=='string'||!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(p.versionId))fail();
  pendingUpload=Object.freeze({...p});
 }
 let restoration;
 if(hasRestoration){
  restoration=snapshot.restoration;
  if(!snapshot.capsulePresent)fail();
  if(restoration!==null){
   const r=fields(restoration,['planHash','capsuleHash','receiptHash','deploymentId','observedAt']);
   if(!entry||!snapshot.materialAcknowledged||!snapshot.cleanupJournalPresent||!snapshot.armReceiptPresent||
      !snapshot.uploadJournalPresent||snapshot.alarmAt!==null||
      !['planHash','capsuleHash','receiptHash'].every(k=>hex(r[k],64))||
      typeof r.deploymentId!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(r.deploymentId)||
      !time(r.observedAt)||r.observedAt<entry.I0+900000||r.observedAt>=entry.I0+1080000||r.observedAt>observedAt)fail();
   restoration=Object.freeze({...r});
  }
 }
 let interrupted;
 if(hasInterruption){
  const r=fields(snapshot.interrupted,['planHash','capsuleHash','stateHash','stage']);
  if(!hasRestoration||restoration!==null||!entry||entry.I0+1080000>observedAt||
     snapshot.alarmAt!==null||snapshot.trialHeadPresent||!snapshot.armReceiptPresent||
     !snapshot.uploadJournalPresent||!snapshot.materialAcknowledged||
     !['planHash','capsuleHash','stateHash'].every(k=>hex(r[k],64))||
     !['no_send_record','send_without_ack','ack_without_receipt'].includes(r.stage))fail();
  interrupted=Object.freeze({...r});
 }
 if(hasJournal&&(!(restoration||interrupted)||snapshot.trialHeadPresent||
    !['absent','send','ack','receipt'].includes(snapshot.readJournal)))fail();
 // Older snapshots omit this diagnostic. Never infer an ACK for those snapshots.
 if(hasUpload&&(!hasJournal||!['absent','send','ack'].includes(snapshot.readUpload)||
    snapshot.readJournal!=='absent'&&snapshot.readUpload!=='ack'))fail();
 // Optional evidence only. Historical receipts cannot imply an empty form.
 if(hasForm&&(!restoration||snapshot.readUpload!=='absent'||snapshot.readJournal!=='absent'||
    !['empty','linked','spent_before_enrollment','other'].includes(snapshot.formKeys)))fail();
 // Historical receipts omit these keys. Their absence proves nothing about OAuth.
 let oauthJournalKeys;
 if(hasOAuth){
  if(snapshot.readUpload!=='ack'||snapshot.readJournal!=='receipt')fail();
  const raw=snapshot.oauthJournalKeys;
  if(typeof raw==='string'){
   // Compact form fits the original signed wrapper transport. No effect claims.
   if(!restoration&&interrupted?.stage!=='ack_without_receipt'||raw.length>40)fail();
   if(raw.endsWith('/20C')&&interrupted?.stage!=='ack_without_receipt')fail();
   const parts=raw.split('/');
   const exchanged=restoration&&/^sdk_reference\/close_ack\/receipt\/(?:[012]{2}|22[PKBQTFLDSHAEXRVC])$/.test(raw);
   if(parts.length!==3&&!exchanged&&!/^complete_observed\/close_ack\/identity\/(?:[012]{2}|20[PKBQTFLDSHAEXRVC])$/.test(raw)||
      !['absent','identity','receipt'].includes(parts[2]))fail();
   parseOAuthJournalKeys({forward:parts[0],cleanup:parts[1]});
   oauthJournalKeys=raw;
  }else{
   if(!restoration)fail();
   oauthJournalKeys=parseOAuthJournalKeys(raw);
  }
 }
 return Object.freeze({...snapshot,entry,...hasArm?{inactiveArm}:{},...hasPending?{pendingUpload}:{},...hasOAuth?{oauthJournalKeys}:{},...hasRestoration?{restoration}:{},...hasInterruption?{interrupted}:{}});
}

/** Validate the observation against independently supplied run and archive pins.
 * This verifies receipt content only. The caller must verify provider provenance
 * and restoration independently before accepting the run. */
// The immutable receipt from run 45810893520 predates the live clone.
// Check its original commitment without exposing a legacy admission mode.
export function assertArchivedOldGuardReceipt(archived){
 if(hash(archived)!=='c3b883d7b845851025395cbc3959410b2e9e8991c7957898f223041ca5a420d9')fail();
 const startAt=Date.parse(archived.admittedAt),output=archived.observation;
 const context=makeContext({sourceRevision:output.sourceRevision,releaseZipSha256:output.releaseZipSha256,
  startAt,expiresAt:startAt+300000},archivedPins.qaClosed);
 checkReceipt({output,context,qaVersionId:output.qaVersionId,
  observedFrom:Date.parse(archived.workflowStartedAt),readAt:Date.parse(archived.workflowEndedAt)},context);
}
export function validateQaPreEntryCustodyReceipt(options){
 return checkReceipt(options,null);
}
function checkReceipt(options,retained){
 const {output,context,qaVersionId,observedFrom,readAt}=fields(options,
  ['output','context','qaVersionId','observedFrom','readAt']);
 const scope=retained??readQaPreEntryCustodyContext(context);
 if(typeof qaVersionId!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(qaVersionId)||
    !time(observedFrom)||!time(readAt)||observedFrom<scope.startAt||observedFrom>readAt||readAt>=scope.expiresAt)fail();

 if(typeof output==='string'&&new TextEncoder().encode(output).length>QA_PRE_ENTRY_CUSTODY_MAX_BYTES)fail();
 const value=typeof output==='string'?JSON.parse(output):output;
 const includesPrior=value!=null&&Object.hasOwn(value,'priorPreparation');
 const includesGithub=value!=null&&Object.hasOwn(value,'githubRead');
 const includesHistory=value!=null&&Object.hasOwn(value,'historicalGrant');
 const receipt=fields(value,
  ['purpose','status','observationId','sourceRevision','releaseZipSha256','qaVersionId','observedAt',
   'reader','publisher','guardVerified','scopeVerified','authorizesEffects','operationalReadiness','mayRetry',
   ...includesPrior?['priorPreparation']:[],...includesGithub?['githubRead']:[],...includesHistory?['historicalGrant']:[]]);
 if(receipt.purpose!==QA_PRE_ENTRY_CUSTODY_RECEIPT_PURPOSE||receipt.status!=='observed'||
    receipt.observationId!==scope.id||receipt.sourceRevision!==scope.sourceRevision||
    receipt.releaseZipSha256!==scope.releaseZipSha256||receipt.qaVersionId!==qaVersionId||
    !time(receipt.observedAt)||receipt.observedAt<observedFrom||receipt.observedAt>readAt||
    receipt.guardVerified!==true||receipt.scopeVerified!==false||receipt.authorizesEffects!==false||
    receipt.operationalReadiness!==false||receipt.mayRetry!==false)fail();
 let githubRead;
 if(includesGithub){
  const g=fields(receipt.githubRead,['verified','commentStatus','mainStatus','actionsStatus']);
  if(g.verified!==true||g.commentStatus!==200||g.mainStatus!==200||g.actionsStatus!==200)fail();
  githubRead=Object.freeze({...g});
 }
 let historicalGrant;
 if(includesHistory){
  const h=fields(receipt.historicalGrant,['controlHash','cancellationVerified','revocationVerified']);
  if(h.controlHash!==historical.controlHash||h.cancellationVerified!==true||h.revocationVerified!==true)fail();
  historicalGrant=Object.freeze({...h});
 }
 return Object.freeze({...receipt,
  reader:readActiveRole(receipt.reader,receipt.observedAt,readAt),
  publisher:readActiveRole(receipt.publisher,receipt.observedAt,readAt),
  ...includesPrior?{priorPreparation:readPriorPreparation(receipt.priorPreparation,receipt.observedAt)}:{},
  ...includesGithub?{githubRead}:{},...includesHistory?{historicalGrant}:{}});
}

