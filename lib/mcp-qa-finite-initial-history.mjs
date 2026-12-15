import {createHash} from 'node:crypto';
import {decodeFiniteInitialEntry} from './mcp-qa-finite-initial-entry-records.mjs';
import {
 decodeFiniteInitialMaterialRecord,hashFiniteInitialMaterialRecord,initialFields,initialHash,initialHex,initialCanonical
} from './mcp-qa-finite-initial-material-records.mjs';
import {decodeFiniteInitialUploadRecord} from './mcp-qa-finite-initial-upload-records.mjs';
import {prepareFiniteInitialActivationWire} from './mcp-qa-finite-initial-activation-wire.mjs';
import {
 FINITE_INITIAL_CLEANUP_PREFIX,decodeFiniteInitialCleanupRecord,sealFiniteInitialCleanupRecord
} from './mcp-qa-finite-initial-cleanup-records.mjs';

const prefix='afw.finite-initial-preparation.v1:';
const claimKey=prefix+'once';
const fail=()=>{throw Error('Interrupted finite preparation could not be archived');};

// Closed observation 7740654723. Only the interrupted material is eligible
// for archival. No version, SEND, approval or authority is recovered.
export const unpostedCommand=7739236234;
export function qualifyUnpostedMaterial(entry,flow){
 const out=flow?.output;
 if(entry?.commandId!==unpostedCommand||entry.entryHash!=='ac3747dbd533a48dbfffe43bab7af1802fa83b3b808761c211ced54ed16267e3'||
    flow?.status!=='complete'||flow.success!==true||Date.parse(flow.queued)!==entry.createdAt||
    flow.end!=='2026-12-15T15:00:09.507Z'||out?.status!=='admin_pending'||out.diagnosticStage!=='actor_candidate_upload'||
    out.httpStatus!==null||out.mayRetry!==false||out.operationalReadiness!==false)fail();
 return 'c8cbda247d784a480da57dae562b4305728ab8b5a0dd681cca6e6e7977174ac7';
}

// An archive fingerprint is evidence only. The caller still owns the fresh
// command, its native actor, and the transaction installing the new entry.
export async function archiveInterruptedInitialEntry({tx,check,previousEntry,successor,fingerprint,acceptedUpload,unpostedMaterialHash}){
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
 // Only the operator's fixed version + material and the fingerprint above
 // can select this path. Resolve the remaining sealed records in this same
 // transaction. A missing receipt or even an unacknowledged SEND blocks it.
 const never=acceptedUpload?.requireNeverActivated===true;
 if(never){
  initialFields(acceptedUpload,['materialHash','versionId','requireNeverActivated']);
  if(unpostedMaterialHash!==undefined)fail();
  const receipt=decodeFiniteInitialUploadRecord('Receipt',await call(get,'afw.finite-initial-upload.v1:'+old.entryHash+':receipt'));
  const read=async(k,kind)=>decodeFiniteInitialCleanupRecord(kind,await call(get,FINITE_INITIAL_CLEANUP_PREFIX+k));
  const done=await read('receipt','Receipt'),state=await read('state','State'),arm=await read('arm-ack','ArmAck');
  if(done.outcome!=='never_activated'||state.status!=='complete')fail();
  acceptedUpload={materialHash:acceptedUpload.materialHash,versionId:acceptedUpload.versionId,
   backupHash:receipt.manifestHash,sendHash:receipt.sendHash,ackHash:receipt.ackHash,receiptHash:receipt.recordHash,
   closedArm:{planHash:done.planHash,stateHash:state.recordHash,armHash:arm.recordHash}};
 }
 const closedArm=acceptedUpload?.closedArm;
 const retainSend=closedArm!==undefined&&Object.hasOwn(closedArm,'activationSendHash');
 const cleanupNames=closedArm===undefined?[]:['plan','state','arm-ack',...retainSend?['activation-send']:[],...never?['receipt']:[]];
 const cleanup=await call(list,{prefix:FINITE_INITIAL_CLEANUP_PREFIX,limit:cleanupNames.length+1});
 if(!(cleanup instanceof Map)||cleanup.size!==cleanupNames.length||
    cleanupNames.some(name=>!cleanup.has(FINITE_INITIAL_CLEANUP_PREFIX+name))||
    await call(getAlarm)!==null)fail();

 const retained=[['entry',previousEntry],['once',rawClaim]];
 const active=[claimKey];
 async function retainMaterial(pin,send){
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
     send!==undefined&&material.originalContext.artifact.workerHash!==send.moduleHash||
     [selector,ack].some(row=>row.intentHash!==intentHash||row.claimHash!==claim.claimHash||row.materialHash!==pin.materialHash)||
     selector.sourceRevision!==old.sourceRevision||selector.qaVersionId!==old.qaVersionId||
     selector.preconnectionId!==claim.ids.preconnectionId||
     ack.selectorHash!==hashFiniteInitialMaterialRecord('InitialSelector',selector)||
     ack.acknowledgedAt<material.observedAt||ack.acknowledgedAt>(send?.issuedAt??old.operationDeadline))fail();
  retained.push([materialKey,rawMaterial],['selector',rawSelector],['ack',rawAck]);
  active.push(...[materialKey,'selector','ack'].map(key=>prefix+key));
 }
 // A separately pinned material ACK is not an upload ACK. Never infer
 // absence of SEND from a missing version or from an older entry's journal.
 if(unpostedMaterialHash!==undefined){
  if(acceptedUpload!==undefined||!initialHex(unpostedMaterialHash))fail();
  const rows=await call(list,{prefix:'afw.finite-initial-upload.v1:'+old.entryHash+':',limit:1});
  if(!(rows instanceof Map)||rows.size!==0)fail();
  await retainMaterial({materialHash:unpostedMaterialHash});
 }else if(acceptedUpload===undefined){
  await empty(prefix+'selector');
  await empty(prefix+'ack');
  for(const keyPrefix of [prefix+'material:','afw.finite-initial-upload.v1:']){
   const matches=await call(list,{prefix:keyPrefix,limit:1});
   if(!(matches instanceof Map)||matches.size!==0)fail();
  }
 }else{
  // Keep the original upload journal, including a recorded ACK, in place.
  // The caller independently confirmed the exact version is inactive at reconciliation.
  const acknowledged=Object.hasOwn(acceptedUpload,'ackHash');
  if(closedArm!==undefined&&!acknowledged)fail();
  const pin=initialFields(acceptedUpload,['materialHash','backupHash','sendHash','versionId',
   ...acknowledged?['ackHash']:[],...closedArm===undefined?[]:['receiptHash','closedArm']]);
  if(![pin.materialHash,pin.backupHash,pin.sendHash,...acknowledged?[pin.ackHash]:[]].every(value=>initialHex(value))||
     typeof pin.versionId!=='string'||!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(pin.versionId))fail();
  const upload='afw.finite-initial-upload.v1:'+old.entryHash+':';
  if(closedArm===undefined)await empty(upload+'receipt');
  const backup=decodeFiniteInitialUploadRecord('Backup',await call(get,upload+'backup'));
  const send=decodeFiniteInitialUploadRecord('Send',await call(get,upload+'send'));
  if(backup.recordHash!==pin.backupHash||send.recordHash!==pin.sendHash||
     send.manifestHash!==backup.recordHash||send.issuedAt<claim.claimedAt||send.deadline>old.operationDeadline||
     [backup,send].some(row=>row.entryHash!==old.entryHash||row.materialHash!==pin.materialHash||
      row.sourceRevision!==old.sourceRevision||row.sourceTree!==old.sourceTree||
      row.qaVersionId!==old.qaVersionId||row.initialInstanceId!==old.initialInstanceId))fail();
  if(pin.versionId===send.baselineVersionId||pin.versionId===old.qaVersionId)fail();
  let uploadAck;
  if(acknowledged){
   uploadAck=decodeFiniteInitialUploadRecord('Ack',await call(get,upload+'ack'));
   if(uploadAck.recordHash!==pin.ackHash||uploadAck.sendHash!==send.recordHash||uploadAck.uploadedVersionId!==pin.versionId||
      uploadAck.acknowledgedAt<send.issuedAt||uploadAck.acknowledgedAt>send.deadline)fail();
  }else await empty(upload+'ack');

  await retainMaterial(pin,send);
  retained.push(['inactive-upload',initialCanonical(pin)]);

  if(closedArm!==undefined){
   // The caller pinned the expired original run and verified closed deployment.
   // Preserve any exact unacknowledged activation SEND with the original arm.
   const evidence=initialFields(closedArm,['planHash','stateHash','armHash',...retainSend?['activationSendHash']:[]]);
   const plan=decodeFiniteInitialCleanupRecord('Plan',cleanup.get(FINITE_INITIAL_CLEANUP_PREFIX+'plan'));
   const state=decodeFiniteInitialCleanupRecord('State',cleanup.get(FINITE_INITIAL_CLEANUP_PREFIX+'state'));
   const arm=decodeFiniteInitialCleanupRecord('ArmAck',cleanup.get(FINITE_INITIAL_CLEANUP_PREFIX+'arm-ack'));
   const receipt=decodeFiniteInitialUploadRecord('Receipt',await call(get,upload+'receipt'));
   const armedState=sealFiniteInitialCleanupRecord('State',{planHash:plan.recordHash,deliveries:0,
    status:'pending',nextAt:plan.C0,previousHash:null});
   if(plan.recordHash!==evidence.planHash||state.recordHash!==evidence.stateHash||arm.recordHash!==evidence.armHash||
      ['entryHash','commandId','sourceRevision','sourceTree','qaVersionId','initialInstanceId','I0','initialDeadline'].some(key=>plan[key]!==old[key])||
      plan.forwardDeadline!==old.operationDeadline||successor.I0<=plan.C1||plan.materialHash!==pin.materialHash||
      plan.manifestHash!==backup.recordHash||plan.candidateVersionId!==pin.versionId||
      plan.baselineVersionId!==backup.baselineVersionId||plan.baselineDeploymentId!==backup.baselineDeploymentId||
      state.planHash!==plan.recordHash||state.nextAt!==null||
      (never?state.status!=='complete':state.status!=='admin_pending'||state.deliveries!==3)||
      arm.planHash!==plan.recordHash||arm.stateHash!==armedState.recordHash||arm.alarmAt!==plan.C0||
      arm.acknowledgedAt<receipt.recordedAt||arm.acknowledgedAt>=plan.forwardDeadline||
      receipt.recordHash!==pin.receiptHash||receipt.ackHash!==uploadAck.recordHash||receipt.sendHash!==send.recordHash||
      receipt.manifestHash!==plan.manifestHash||receipt.uploadedVersionId!==plan.candidateVersionId||
      receipt.moduleHash!==plan.moduleHash||receipt.configurationHash!==plan.configurationHash||
      ['entryHash','sourceRevision','sourceTree','qaVersionId','initialInstanceId','materialHash','baselineVersionId','baselineDeploymentId'].some(key=>receipt[key]!==plan[key]))fail();
   if(never){
    const done=decodeFiniteInitialCleanupRecord('Receipt',cleanup.get(FINITE_INITIAL_CLEANUP_PREFIX+'receipt'));
    // The alarm may skip elapsed minutes, but cannot invent a predecessor.
    const chain=(previous,from)=>{
     for(let n=from;n<=state.deliveries;n++){
      const step=sealFiniteInitialCleanupRecord('State',{planHash:plan.recordHash,deliveries:n,
       status:n===3?'admin_pending':'processing',nextAt:n===3?null:plan.C0+n*60000,previousHash:previous});
      if(n===state.deliveries?step.recordHash===state.previousHash:chain(step.recordHash,n+1))return true;
     }
     return false;
    };
    if(!chain(armedState.recordHash,1)||done.observedAt<plan.C0+(state.deliveries-1)*60000||
       done.planHash!==plan.recordHash||done.outcome!=='never_activated'||done.deploymentId!==plan.baselineDeploymentId||
       done.observedAt<plan.C0||done.observedAt>=plan.C1||send.moduleHash!==plan.moduleHash||
       send.baselineDeploymentId!==plan.baselineDeploymentId||send.baselineVersionId!==plan.baselineVersionId||
       receipt.afterObservedAt<uploadAck.acknowledgedAt||state.deliveries<1||state.previousHash===null)fail();
   }
   if(retainSend){
    const sent=decodeFiniteInitialCleanupRecord('ActivationSend',cleanup.get(FINITE_INITIAL_CLEANUP_PREFIX+'activation-send'));
    const wire=prepareFiniteInitialActivationWire({plan,arm,entry:old,issuedAt:sent.issuedAt,deadline:sent.deadline});
    if(sent.recordHash!==evidence.activationSendHash||wire.send.recordHash!==sent.recordHash)fail();
   }
   for(const name of cleanupNames){
    const key=FINITE_INITIAL_CLEANUP_PREFIX+name;
    retained.push(['cleanup-'+name,cleanup.get(key)]);
    active.push(key);
   }
  }
 }

 // Archive every active record before clearing its slot within the transaction
 // that the caller uses to install the fresh entry.
 for(const [suffix] of retained)await empty(archive+suffix);
 for(const [suffix,bytes] of retained)await call(put,archive+suffix,bytes);
 for(const [suffix,bytes] of retained)if(await call(get,archive+suffix)!==bytes)fail();
 for(const key of active){
  if(await call(remove,key)!==true||await call(get,key)!==undefined)fail();
 }
}
