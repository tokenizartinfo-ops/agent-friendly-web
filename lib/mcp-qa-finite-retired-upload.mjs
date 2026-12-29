import {initialHash as hash} from './mcp-qa-finite-initial-material-records.mjs';
import {hashFinitePolicyEffectIdentity as effectId,decodeFinitePreparationRecord as decode,hashFinitePreparationRecord as digest} from './mcp-qa-finite-preparation-records.mjs';
import {decodeFiniteOwnerCleanupRecord as cleanup,FINITE_OWNER_CLEANUP_PREFIX as owner} from './mcp-qa-finite-owner-cleanup-records.mjs';

const policy='afw.finite-policy-effect.v1:';
const fail=()=>{throw Error('Unverified prior inactive upload');};

// Called only for an independently pinned predecessor inside the same
// transaction as the spent choice. No writes, no selection or authority.
// The input rows must include the complete namespaces, not just our keys.
export function retiredUploadCopies({archive,capsule:c,plan,actorId,inactiveVersionId,
 enrollment,ack,preconnection,stageApproval,approval,restoreSend,restoreAck,restoration,effects,closure}){
 const {preconnectionId,sourceRevision}=c;
 if(!enrollment||!ack||effects.size!==3||closure.size!==2||!inactiveVersionId||
    [plan.baselineVersionId,c.activatedVersionId,c.qaVersionId].includes(inactiveVersionId))fail();
 const identity={kind:'connection',preconnectionId,sourceRevision,stage:'connection',effect:'upload'};
 const ih=effectId(identity),key=policy+ih+':',head=policy+'writer-head';
 const send=decode('ConnectionSend',effects.get(key+'send'));
 const sent=digest('ConnectionSend',send),received=decode('ConnectionAck',effects.get(key+'ack'));
 const context=hash('afw.finite-connection-context.v1',{preconnection,stageApproval,predecessors:[],grant:null,notice:null});
 if(send.preconnectionId!==preconnectionId||send.sourceRevision!==sourceRevision||
    send.stage!=='connection'||send.effect!=='upload'||send.contextHash!==context||
    send.baselineVersionId!==c.activatedVersionId||send.baselineDeploymentId!==c.activatedDeploymentId||
    send.issuedAt<Math.max(ack.acknowledgedAt,approval.approvedAt)||send.deadline-send.issuedAt>5000||
    send.deadline>Math.min(preconnection.expiresAt,preconnection.owner.accessExpiresAt,approval.expiresAt,c.C0)||
    received.sendHash!==sent||received.resourceId!==inactiveVersionId||
    received.acknowledgedAt<send.issuedAt||received.acknowledgedAt>=send.deadline||
    effects.get(head)!==JSON.stringify({identityHash:ih,sendHash:sent}))fail();
 return [
  ...[[key+'send','upload-send'],[key+'ack','upload-ack'],[head,'writer-head']]
   .map(([from,label])=>[from,archive+'spent-'+label,effects.get(from)]),
  ...neverIssuedCleanupCopies({archive,capsule:c,plan,actorId,enrollment,restoreSend,restoreAck,restoration,closure})
 ];
}

// Both an unserved upload and an installed connection require an intact
// owner receipt linked to this exact alarm and no SDK, grant or notice.
export function neverIssuedCleanupCopies(options){
 return checkedCleanupCopies(options,null);
}

export function interruptedAuthorizationCleanupCopies(options,grantFact,sdk=null){
 const row=options.barrier,c=options.capsule;
 if(sdk&&(!grantFact?.row?.exchanged_at||!grantFact.row.revoked_at||grantFact.status!=='revoked'||
  !Number.isSafeInteger(sdk.after)||sdk.after<Date.parse(grantFact.row.revoked_at)))fail();
 if(!sdk&&grantFact?.row?.exchanged_at)fail();
 if(!row||row.preconnection_id!==c.preconnectionId||row.forward_until!==c.C0||row.cleanup_until!==c.C1||
    !Number.isSafeInteger(row.fenced_at)||row.fenced_at<c.C0||row.fenced_at>=c.C1||!row.fence_request_id)fail();
 const rowHash=hash('afw.finite-preparation-issuer-row.v1',row);
 return checkedCleanupCopies(options,{
  fence:{status:'fenced',row,rowHash},
  grant:grantFact??{status:'absent_after_terminal_fence',barrierHash:rowHash},
  notice:{status:'no_original_consent',barrierHash:rowHash}
 },sdk);
}

function checkedCleanupCopies({archive,capsule:c,plan,actorId,enrollment,restoreSend,restoreAck,restoration,closure},facts,sdk=null){
 const {preconnectionId,sourceRevision}=c;
 if(closure.size!==(sdk?4:2))fail();
 const own=owner+preconnectionId+':';
 const id=cleanup('Identity',closure.get(own+'identity')),receipt=cleanup('Receipt',closure.get(own+'receipt'));
 const expected={planHash:plan.recordHash,capsuleHash:c.capsuleHash,enrollmentHash:enrollment.recordHash,
  preconnectionId,sourceRevision,qaVersionId:c.qaVersionId,actorId,I0:c.I0,C0:c.C0,C1:c.C1};
 if(Object.entries(expected).some(([k,v])=>id[k]!==v)||receipt.identityHash!==id.recordHash||
    receipt.planHash!==plan.recordHash||receipt.sdkReductionReturned!==Boolean(sdk)||
    receipt.restoreSendHash!==restoreSend.recordHash||receipt.restoreAckHash!==restoreAck.recordHash||
    receipt.baselineVersionId!==plan.baselineVersionId||receipt.baselineDeploymentId!==restoreAck.deploymentId||
    receipt.observedAt<Math.max(c.C0,restoreAck.acknowledgedAt)||receipt.observedAt>restoration.observedAt||
    receipt.observedAt>=c.C1)fail();
 for(const kind of ['fence','grant','notice']){
  if(receipt[kind==='fence'?'fenceHash':kind+'FactHash']!==hash('afw.finite-owner-cleanup-'+kind+'-facts.v1',facts?facts[kind]:{status:'never_issued'}))fail();
 }
 const records=[['identity','owner-identity'],['receipt','owner-receipt']];
 if(sdk){
  const send=cleanup('Send',closure.get(own+'sdk_revoke:send'));
  const observed=cleanup('Observed',closure.get(own+'sdk_revoke:observed'));
  if(send.operation!=='sdk_revoke'||send.identityHash!==id.recordHash||send.requestHash!==sdk.requestHash||
   send.issuedAt<Math.max(sdk.after,restoreAck.acknowledgedAt,c.C0)||send.deadline>c.C1||
   observed.outcome!=='returned'||observed.sendHash!==send.recordHash||
   observed.observedAt<send.issuedAt||observed.observedAt>=send.deadline||observed.observedAt>receipt.observedAt||
   receipt.sdkSendHash!==send.recordHash||receipt.sdkObservedHash!==observed.recordHash)fail();
  records.push(['sdk_revoke:send','owner-sdk-revoke-send'],['sdk_revoke:observed','owner-sdk-revoke-observed']);
 }else if(receipt.sdkSendHash!==null||receipt.sdkObservedHash!==null)fail();
 return records.map(([suffix,label])=>[own+suffix,archive+'spent-'+label,closure.get(own+suffix)]);
}
