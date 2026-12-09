import {createHash} from 'node:crypto';
import {decodeFiniteInitialEntry} from './mcp-qa-finite-initial-entry-records.mjs';
import {
 decodeFiniteInitialMaterialRecord,hashFiniteInitialMaterialRecord,initialFields,initialHash,initialHex,initialCanonical
} from './mcp-qa-finite-initial-material-records.mjs';
import {decodeFiniteInitialUploadRecord} from './mcp-qa-finite-initial-upload-records.mjs';
import {FINITE_INITIAL_CLEANUP_PREFIX} from './mcp-qa-finite-initial-cleanup-records.mjs';

const prefix='afw.finite-initial-preparation.v1:';
const claimKey=prefix+'once';
const fail=()=>{throw Error('Interrupted finite preparation could not be archived');};

// An archive fingerprint is evidence only. The caller still owns the fresh
// command, its native actor, and the transaction installing the new entry.
export async function archiveInterruptedInitialEntry({tx,check,previousEntry,successor,fingerprint,acceptedUpload}){
 const {get,list,getAlarm,put,delete:remove}=tx;
 if([get,list,getAlarm,put,remove].some(method=>typeof method!=='function'))fail();
 const guard=()=>{
  check();
  if(tx.get!==get||tx.list!==list||tx.getAlarm!==getAlarm||tx.put!==put||tx.delete!==remove)fail();
 };
 const call=async(method,...args)=>{
  guard();
  const result=await Reflect.apply(method,tx,args);
  guard();
  return result;
 };
 const old=decodeFiniteInitialEntry(previousEntry);
 if(successor.commandId===old.commandId||successor.initialInstanceId===old.initialInstanceId||
    successor.I0<=old.I0+1080000||await call(get,prefix+'entry')!==previousEntry)fail();
 const rawClaim=await call(get,claimKey);
 if(rawClaim===undefined)fail();
 const claim=decodeFiniteInitialMaterialRecord('InitialClaim',rawClaim);
 const actual=createHash('sha256').update(['afw.finite-interrupted-records.v1',old.entryHash,claim.claimHash].join('\n')).digest('hex');
 if(actual!==fingerprint||claim.commandHash!==old.commandHash||
    ['commandId','sourceRevision','sourceTree','qaVersionId','initialInstanceId','I0','initialDeadline']
     .some(key=>claim.intent[key]!==old[key]))fail();

 const archive='afw.finite-initial-history.v1:'+old.entryHash+':';
 const empty=async key=>{if(await call(get,key)!==undefined)fail();};
 await empty(prefix+'capsule');
 await empty('afw.qa-finite-trial.v1:head');
 const cleanup=await call(list,{prefix:FINITE_INITIAL_CLEANUP_PREFIX,limit:1});
 if(!(cleanup instanceof Map)||cleanup.size!==0||await call(getAlarm)!==null)fail();

 const retained=[['entry',previousEntry],['once',rawClaim]];
 const active=['once'];
 if(acceptedUpload===undefined){
  await empty(prefix+'selector');
  await empty(prefix+'ack');
  for(const keyPrefix of [prefix+'material:','afw.finite-initial-upload.v1:']){
   const matches=await call(list,{prefix:keyPrefix,limit:1});
   if(!(matches instanceof Map)||matches.size!==0)fail();
  }
 }else{
  // Keep the original upload journal, including a recorded ACK, in place.
  // The caller independently confirmed the exact version stayed inactive.
  const acknowledged=Object.hasOwn(acceptedUpload,'ackHash');
  const pin=initialFields(acceptedUpload,['materialHash','backupHash','sendHash','versionId',...acknowledged?['ackHash']:[]]);
  if(![pin.materialHash,pin.backupHash,pin.sendHash,...acknowledged?[pin.ackHash]:[]].every(value=>initialHex(value))||
     typeof pin.versionId!=='string'||!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(pin.versionId))fail();
  const upload='afw.finite-initial-upload.v1:'+old.entryHash+':';
  await empty(upload+'receipt');
  const backup=decodeFiniteInitialUploadRecord('Backup',await call(get,upload+'backup'));
  const send=decodeFiniteInitialUploadRecord('Send',await call(get,upload+'send'));
  if(backup.recordHash!==pin.backupHash||send.recordHash!==pin.sendHash||
     send.manifestHash!==backup.recordHash||send.issuedAt<claim.claimedAt||send.deadline>old.operationDeadline||
     [backup,send].some(row=>row.entryHash!==old.entryHash||row.materialHash!==pin.materialHash||
      row.sourceRevision!==old.sourceRevision||row.sourceTree!==old.sourceTree||
      row.qaVersionId!==old.qaVersionId||row.initialInstanceId!==old.initialInstanceId))fail();
  if(pin.versionId===send.baselineVersionId||pin.versionId===old.qaVersionId)fail();
  if(acknowledged){
   const uploadAck=decodeFiniteInitialUploadRecord('Ack',await call(get,upload+'ack'));
   if(uploadAck.recordHash!==pin.ackHash||uploadAck.sendHash!==send.recordHash||uploadAck.uploadedVersionId!==pin.versionId||
      uploadAck.acknowledgedAt<send.issuedAt||uploadAck.acknowledgedAt>send.deadline)fail();
  }else await empty(upload+'ack');

  const materialKey='material:'+pin.materialHash;
  const materialRows=await call(list,{prefix:prefix+'material:',limit:2});
  if(!(materialRows instanceof Map)||materialRows.size!==1||!materialRows.has(prefix+materialKey))fail();
  const rawMaterial=materialRows.get(prefix+materialKey);
  const rawSelector=await call(get,prefix+'selector');
  const rawAck=await call(get,prefix+'ack');
  const material=decodeFiniteInitialMaterialRecord('InitialMaterial',rawMaterial);
  const selector=decodeFiniteInitialMaterialRecord('InitialSelector',rawSelector);
  const ack=decodeFiniteInitialMaterialRecord('InitialAck',rawAck);
  const intentHash=initialHash('afw.finite-initial-intent.v1',claim.intent);
  if(material.materialHash!==pin.materialHash||material.claimHash!==claim.claimHash||
     initialHash('afw.finite-initial-intent.v1',material.intent)!==intentHash||
     material.preconnectionId!==claim.ids.preconnectionId||
     material.originalContext.artifact.workerHash!==send.moduleHash||
     [selector,ack].some(row=>row.intentHash!==intentHash||row.claimHash!==claim.claimHash||row.materialHash!==pin.materialHash)||
     selector.sourceRevision!==old.sourceRevision||selector.qaVersionId!==old.qaVersionId||
     selector.preconnectionId!==claim.ids.preconnectionId||
     ack.selectorHash!==hashFiniteInitialMaterialRecord('InitialSelector',selector)||
     ack.acknowledgedAt<material.observedAt||ack.acknowledgedAt>send.issuedAt)fail();
  retained.push([materialKey,rawMaterial],['selector',rawSelector],['ack',rawAck],
   ['inactive-upload',initialCanonical(pin)]);
  active.push(materialKey,'selector','ack');
 }

 // Archive every active record before clearing its slot within the transaction
 // that the caller uses to install the fresh entry.
 for(const [suffix] of retained)await empty(archive+suffix);
 for(const [suffix,bytes] of retained)await call(put,archive+suffix,bytes);
 for(const [suffix,bytes] of retained)if(await call(get,archive+suffix)!==bytes)fail();
 for(const suffix of active){
  const key=prefix+suffix;
  if(await call(remove,key)!==true||await call(get,key)!==undefined)fail();
 }
}
