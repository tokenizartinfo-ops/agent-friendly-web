import {initialHash,initialHex} from './mcp-qa-finite-initial-material-records.mjs';

// Custody 52969251091. Only the public command and a commitment are distributed.
// Neither the closed observation nor the operator can supply an admission.
const commandId=8239794316;
const digest='c7138a0d7f44597b24b2ac5ad75c2c0bb4973d4eaded0ad2e302aa1799a4b8ca';
const fail=()=>{throw Error('Restored pre-form history unavailable');};
export const beforeFormCommand=id=>id===commandId;
const uuid=id=>typeof id==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id);
function version(row){
 const versions=row?.versions;
 if(row?.strategy!=='percentage'||!uuid(row.id)||!Array.isArray(versions)||versions.length!==1||
    versions[0]?.percentage!==100||!uuid(versions[0].version_id))fail();
 return versions[0].version_id;
}

// Select a read-only version path only from the observed middle deployment.
// The oldest row is a closed copy, not a restore from an earlier alarm.
export function preFormVersion(rows,pin){
 if(!Array.isArray(rows)||rows.length!==3)fail();
 const [restored,active,base]=rows;
 if(version(restored)!==pin.id||restored.id!==pin.deploymentId||version(base)!==pin.id||
    new Set(rows.map(r=>r.id)).size!==3||version(active)===pin.id)fail();
 return version(active);
}

// This projection has no authority. Its exact commitment is required both
// before entering the transaction and when revalidating the original rows.
export function preFormEvidence({entry,prior,rows,pin,candidate,run,before}){
 const versionId=preFormVersion(rows,pin);
 const [restored,active,base]=rows,obs=prior?.restoration,out=run?.output;
 const message=row=>row.annotations?.['workers/message'];
 if(!beforeFormCommand(entry?.commandId)||!Number.isSafeInteger(before)||before<=entry.I0+1080000||
    !prior?.entry||['commandId','sourceRevision','initialInstanceId','I0','operationDeadline','entryHash'].some(k=>entry[k]!==prior.entry[k])||
    prior.alarmAt!==null||prior.formKeys!=='empty'||prior.readJournal!=='absent'||prior.readUpload!=='absent'||
    prior.trialHeadPresent!==false||[prior.materialRowsPresent,prior.materialAcknowledged,prior.capsulePresent,
     prior.uploadJournalPresent,prior.cleanupJournalPresent,prior.armReceiptPresent].some(x=>x!==true)||
    !obs||obs.deploymentId!==restored.id||![entry.entryHash,prior.claimHash,prior.materialHash,obs.planHash,
      obs.capsuleHash,obs.receiptHash].every(x=>initialHex(x)))fail();
 if(candidate?.id!==versionId||candidate.number!==270||!Array.isArray(candidate.urls)||candidate.urls.length||
    message(base)!=='AFW closed baseline 267 with closed emergency 269'||
    message(active)!=='afw-finite-initial-activate-'+obs.planHash||
    message(restored)!=='afw-finite-initial-restore-'+obs.planHash)fail();
 if(run?.status!=='complete'||run.success!==true||run.step_count!==1||!Array.isArray(run.steps)||
    run.steps.length!==1||run.steps[0]?.success!==true||Date.parse(run.queued)!==entry.createdAt||
    out?.status!=='material_recorded'||out.entryHash!==entry.entryHash||out.materialHash!==prior.materialHash||
    out.sourceRevision!==entry.sourceRevision||out.qaVersionId!==entry.qaVersionId||
    out.originalAlarmAt!==entry.I0+900000||out.authorizesEffects!==false||out.operationalReadiness!==false||
    out.completePackage!==false)fail();
 if(!Number.isSafeInteger(obs.observedAt)||!(Date.parse(base.created_on)<entry.I0&&entry.I0<=entry.createdAt&&
    entry.createdAt<Date.parse(candidate.created_on)&&Date.parse(candidate.created_on)<Date.parse(active.created_on)&&
    Date.parse(active.created_on)<=Date.parse(run.end)&&Date.parse(run.end)<entry.operationDeadline&&
    entry.operationDeadline<out.originalAlarmAt&&out.originalAlarmAt<=Date.parse(restored.created_on)&&
    Date.parse(restored.created_on)<=obs.observedAt&&obs.observedAt<entry.I0+1080000))fail();
 return Object.freeze({commandId,entryHash:entry.entryHash,sourceRevision:entry.sourceRevision,I0:entry.I0,
  operationDeadline:entry.operationDeadline,initialInstanceId:entry.initialInstanceId,qaVersionId:entry.qaVersionId,
  claimHash:prior.claimHash,materialHash:prior.materialHash,planHash:obs.planHash,capsuleHash:obs.capsuleHash,
  receiptHash:obs.receiptHash,observedAt:obs.observedAt,baselineVersionId:pin.id,baselineDeploymentId:base.id,
  baselineAt:base.created_on,baselineMessage:message(base),activationId:active.id,activationAt:active.created_on,
  versionId,number:candidate.number,createdOn:candidate.created_on,endedAt:run.end,alarmAt:out.originalAlarmAt,
  restoredId:restored.id,recoveredAt:restored.created_on});
}
export function requirePreFormCommitment(proof){
 if(!beforeFormCommand(proof?.commandId)||!Object.isFrozen(proof)||
    initialHash('afw.qa-restored-before-form.v1',proof)!==digest)fail();
 return proof;
}
