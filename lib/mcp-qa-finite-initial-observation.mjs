import {decodeFiniteInitialEntry} from './mcp-qa-finite-initial-entry-records.mjs';
import {decodeFiniteInitialMaterialRecord as decode,initialHash as hash} from './mcp-qa-finite-initial-material-records.mjs';
import {FINITE_INITIAL_CLEANUP_PREFIX as cleanup} from './mcp-qa-finite-initial-cleanup-records.mjs';

const root='afw.finite-initial-preparation.v1:';
const head='afw.qa-finite-trial.v1:head';
const fail=()=>{throw Error('Prior finite preparation observation unavailable');};

/** Observes a single transaction snapshot. The caller supplies the existing
 * closed custody guard. No runtime record or alarm is changed. */
export async function inspectPriorFinitePreparation({storage,check}){
 check();
 const snapshot=await storage.transaction(async tx=>{
  check();
  const rows=await tx.get([root+'entry',root+'once',root+'selector',root+'ack',root+'capsule',head,cleanup+'arm-ack']);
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
  return {
   entry:entry?{entryHash:entry.entryHash,commandId:entry.commandId,sourceRevision:entry.sourceRevision,
    initialInstanceId:entry.initialInstanceId,I0:entry.I0,operationDeadline:entry.operationDeadline}:null,
   claimHash:claim?.claimHash??null,
   materialHash:selector?.materialHash??null,
   materialRowsPresent,materialAcknowledged:ack!==null,
   capsulePresent:rows.has(root+'capsule'),trialHeadPresent:rows.has(head),
   uploadJournalPresent,cleanupJournalPresent,armReceiptPresent:rows.has(cleanup+'arm-ack'),alarmAt
  };
 });
 check();
 return snapshot;
}
