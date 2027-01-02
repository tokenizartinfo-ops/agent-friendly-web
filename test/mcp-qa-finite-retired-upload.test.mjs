import {QA_CLOUD_CLOSED_PINS as archive} from '../lib/mcp-qa-cloud-closed-pins.mjs';
import {sealFiniteInitialCleanupRecord as initialCleanup} from '../lib/mcp-qa-finite-initial-cleanup-records.mjs';
import {createHash} from 'node:crypto';
import {describeFiniteCanaryPolicyActivation} from '../lib/mcp-qa-finite-fixed-policy-engine.mjs';
import {inspectOAuthJournalKeys} from '../lib/mcp-qa-finite-oauth-journal-keys.mjs';
import {reservedReadCopies,readSpentReservationBarrier} from '../lib/mcp-qa-finite-reserved-read.mjs';
import {interruptedAuthorizationCleanupCopies,neverIssuedCleanupCopies} from '../lib/mcp-qa-finite-retired-upload.mjs';
import {sealFinitePreparationIssuerRecord as sealIssuer,encodeFinitePreparationIssuerRecord as encodeIssuer,FINITE_PREPARATION_ISSUER_PREFIX as I} from '../lib/mcp-qa-finite-preparation-issuer-records.mjs';
import {finiteOwnerSdkCleanupCorrelation,sealFiniteOwnerIssuerProvenanceRecord as sealSdk,encodeFiniteOwnerIssuerProvenanceRecord as encodeSdk,FINITE_OWNER_ISSUER_PROVENANCE_PREFIX as S} from '../lib/mcp-qa-finite-owner-issuer-provenance-records.mjs';
import {installedRead274,verifyInstalledRead274,exchangedRead272,verifyExchangedRead272,exchangedRead265,verifyExchangedRead265,isExchangedRead,exchangedRead262,verifyExchangedRead262,unacknowledgedConsent260,verifyUnacknowledgedConsent260,installedRead258,verifyInstalledRead258,revokedRead254,inactiveUpload256,approvedReadRecovery,installedRead252,verifyInstalledRead252,installedRead250,verifyInstalledRead250,revokedRead247,verifyRevokedRead247,installedRead245,verifyInstalledRead245,inactiveUpload239,inactiveUploadFor,verifyInactiveUpload,inactiveUpload236,verifyInactiveUpload236,expiredRead234,verifyExpiredRead234,expiredForm263,expiredForm248,expiredForm240,spentForm241,restoredAck243,expiredForm237,expiredForm232,expiredForm231,consumedRead230,verifyConsumedRead230,isSealedConsent,restoredAck228,expiredRead226,verifyExpiredRead226,isExpiredConsent,interruptedReadHistory,expiredConsentHistory,verifyExpiredConsentChain,interruptedAuthorizationHistory,verifyInterruptedAuthorizationChain,timedReadHistory,verifyTimedReadChain,spentReadHistory,verifySpentReadChain,reservedReadHistory,verifyReservedReadChain,reconnectHistory,verifyReconnectChain,preparedReadHistory,verifyPreparedReadAck,verifyPreparedReadChain,expiredFormHistory,verifyExpiredFormChain,unacknowledgedRead,inactiveRead222,verifyUnacknowledgedRead,previousInstalledReadHistory,installedReadHistory,isRestoredInstallation,verifyInstalledReadChain,restoredAckHistory,ackHistory,ackHistoryCopies,verifyAckHistory,readPreparation,alarmPreparation,manualRead224,verifyManualRead224,recoveredPreparation} from '../lib/mcp-qa-finite-independent-history.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialHash as hash} from '../lib/mcp-qa-finite-initial-material-records.mjs';
import {hashFiniteOwnerEvidence as evidence,hashFinitePolicyEffectIdentity as effectId,encodeFinitePreparationRecord as encode,hashFinitePreparationRecord as digest} from '../lib/mcp-qa-finite-preparation-records.mjs';
import {sealFiniteOwnerCleanupRecord as seal,encodeFiniteOwnerCleanupRecord as cleanup,FINITE_OWNER_CLEANUP_PREFIX as owner} from '../lib/mcp-qa-finite-owner-cleanup-records.mjs';
import {restoredPreparation} from '../lib/mcp-qa-finite-restored-history.mjs';
import {QA_CLOUD_CLOSED_PINS as pins} from '../lib/mcp-qa-cloud-runtime-pins.mjs';
import {retiredUploadCopies} from '../lib/mcp-qa-finite-retired-upload.mjs';

const h=i=>String(i).repeat(64),u=i=>'11111111-2222-4333-8444-55555555555'+i;
function witness(){
 const preconnectionId=h(1),sourceRevision='a'.repeat(40),actorId=h(2),I0=1775000000000,C0=I0+900000,C1=C0+180000;
 const capsule={preconnectionId,sourceRevision,activatedVersionId:u(1),activatedDeploymentId:u(2),capsuleHash:h(3),qaVersionId:u(3),I0,C0,C1};
 const plan={recordHash:h(4),baselineVersionId:u(4)},enrollment={recordHash:h(5)},ack={acknowledgedAt:I0+100};
 const preconnection={expiresAt:C0,owner:{accessExpiresAt:C0}},approval={approvedAt:I0+90,expiresAt:C0},stageApproval={stage:'connection'};
 const inactiveVersionId=u(5),archive='afw.finite-initial-history.v1:'+h(6)+':';
 const identityHash=effectId({kind:'connection',preconnectionId,sourceRevision,stage:'connection',effect:'upload'});
 const key='afw.finite-policy-effect.v1:'+identityHash+':',own=owner+preconnectionId+':';
 const contextHash=hash('afw.finite-connection-context.v1',{preconnection,stageApproval,predecessors:[],grant:null,notice:null});
 const send={purpose:'afw.finite-connection-send.v1',preconnectionId,sourceRevision,stage:'connection',effect:'upload',contextHash,requestHash:h(7),
  baselineVersionId:u(1),baselineDeploymentId:u(2),issuedAt:I0+120,deadline:I0+4900};
 const sendHash=digest('ConnectionSend',send);
 const received={purpose:'afw.finite-connection-ack.v1',sendHash,resourceId:inactiveVersionId,acknowledgedAt:I0+3500};
 const effects=new Map([[key+'send',encode('ConnectionSend',send)],[key+'ack',encode('ConnectionAck',received)],
  ['afw.finite-policy-effect.v1:writer-head',JSON.stringify({identityHash,sendHash})]]);
 const restoreSend={recordHash:h(8)},restoreAck={recordHash:h(9),deploymentId:u(6),acknowledgedAt:C0+100};
 const id=seal('Identity',{purpose:'afw.finite-owner-cleanup-identity.v1',planHash:h(4),capsuleHash:h(3),enrollmentHash:h(5),
  preconnectionId,sourceRevision,qaVersionId:u(3),actorId,I0,C0,C1});
 const fact=k=>hash('afw.finite-owner-cleanup-'+k+'-facts.v1',{status:'never_issued'});
 const receipt=seal('Receipt',{purpose:'afw.finite-owner-cleanup-receipt.v1',identityHash:id.recordHash,planHash:h(4),
  fenceHash:fact('fence'),grantFactHash:fact('grant'),noticeFactHash:fact('notice'),sdkSendHash:null,sdkObservedHash:null,
  restoreSendHash:h(8),restoreAckHash:h(9),baselineVersionId:u(4),baselineDeploymentId:u(6),finalFactsHash:h(7),
  observedAt:C0+150,businessAccessClosed:true,sdkReductionReturned:false,globalNativeDrainVerified:false,sdkNamespaceEmptyVerified:false});
 const closure=new Map([[own+'identity',cleanup('Identity',id)],[own+'receipt',cleanup('Receipt',receipt)]]);
 return {archive,capsule,plan,actorId,inactiveVersionId,enrollment,ack,preconnection,stageApproval,approval,restoreSend,restoreAck,
  restoration:{observedAt:C0+160},effects,closure,receipt,own};
}
test('inactive upload preserves exactly the five linked historical rows',()=>{
 const a=witness(),rows=retiredUploadCopies(a);
 assert.equal(new Set(rows.map(x=>x[1])).size,5);
 for(const [key,dest,raw]of rows){
  assert(dest.startsWith(a.archive+'spent-'));
  assert.equal(raw,a.effects.get(key)??a.closure.get(key));
  const b=witness();b.effects.delete(key);b.closure.delete(key);
  assert.throws(()=>retiredUploadCopies(b));
 }
});
test('activation, another context, another ACK or prior authority cannot be archived',()=>{
 for(const alter of [a=>a.effects.set('activation','unexpected'),a=>a.closure.set('sdk','unexpected'),
  a=>a.inactiveVersionId=u(8),a=>a.actorId=h(3),a=>a.ack=null,a=>a.approval.expiresAt=1,
  a=>a.preconnection.expiresAt++,a=>a.restoreAck.deploymentId=u(8),a=>a.restoration.observedAt-=500,
  a=>a.effects.set('afw.finite-policy-effect.v1:writer-head','{}'),
  a=>a.closure.set(a.own+'receipt',cleanup('Receipt',seal('Receipt',{...a.receipt,grantFactHash:h(4)})))]){
  const a=witness();alter(a);assert.throws(()=>retiredUploadCopies(a));
 }
});

test('closed custody pins the restored deployment and distinguishes the unserved upload',()=>{
 const p=restoredPreparation;
 assert.ok(Object.isFrozen(p));
 // Keep earlier recoveries distinct from the current deployment.
 assert.equal(p.commandId,7660453518);
 assert.equal(p.restoredId,'cb7871bc-0956-456d-a985-8d56afc06b13');
 assert.equal(archive.canary.id,'2607abae-cec3-4e35-89eb-8b8572262b54');
 assert.equal(recoveredPreparation.restoredId,'00bbd225-baf1-4806-8660-9a6cc0d82d06');
 assert.equal(recoveredPreparation.baselineVersionId,archive.canary.id);
 assert.equal(alarmPreparation.restoredId,'6934e45d-a03a-4216-957b-56a0450c0b7f');
 assert.equal(alarmPreparation.baselineVersionId,archive.canary.id);
 assert.equal(ackHistory.restoredId,'02493734-679b-4977-b2db-a8077241d5ff');
 assert.equal(ackHistory.baselineVersionId,archive.canary.id);
 assert.notEqual(ackHistory.restoredId,pins.canary.deploymentId);
 assert.notEqual(pins.canary.deploymentId,'cbfa9bae-96a7-48a1-b574-4db78848b281');
 assert.notEqual(pins.canary.deploymentId,'4a0d9fef-3429-4e82-8191-44e646672e0b');
 assert.notEqual(pins.canary.deploymentId,'d96c24ff-b347-47c9-be2f-7ab7a2ac391c');
 assert.equal(restoredAck228.restoredId,'9be26e85-fa39-405c-8d3f-0b45c592921b');
 assert.notEqual(pins.canary.deploymentId,restoredAck228.restoredId);
 assert.equal(consumedRead230.restoredId,'72c16ae5-af2d-4f38-8ae4-ccb109d922da');
 assert.notEqual(pins.canary.deploymentId,consumedRead230.restoredId);
 assert.equal(expiredForm231.restoredId,'1324d4c8-6ddf-4215-9ebb-7266949e1e8c');
 assert.notEqual(pins.canary.deploymentId,expiredForm231.restoredId);
 assert.notEqual(pins.canary.deploymentId,'b058c5e7-952e-4467-a35a-df9f0940cd05');
 assert.notEqual(pins.canary.deploymentId,'ca56d9b4-6a5b-4a16-ab5c-85eb62f016a2');
 assert.notEqual(pins.canary.deploymentId,'c05cbadf-3b29-436c-bd3a-f12e5522a74f');
 assert.equal(expiredForm237.restoredId,'d7151088-0b82-452f-aa69-2cbb3caccd72');
 assert.equal(expiredForm237.baselineVersionId,archive.canary.id);
 assert.notEqual(pins.canary.deploymentId,expiredForm237.restoredId);
 assert.equal(inactiveUpload239.restoredId,'6e47b079-cd88-4554-af43-f818ad477600');
 assert.notEqual(pins.canary.deploymentId,inactiveUpload239.restoredId);
 assert.equal(expiredForm240.restoredId,'b8f2a0c0-d4cb-44b3-943b-6f08be9e01bc');
 assert.notEqual(pins.canary.deploymentId,expiredForm240.restoredId);
 assert.notEqual(pins.canary.deploymentId,'7040d619-f37a-4957-8ab9-d7ad73ee5d5c');
 assert.notEqual(pins.canary.deploymentId,'d4cb0925-2a55-46d1-ac77-924a15c8211d');
 assert.notEqual(pins.canary.deploymentId,'29eb12df-35ac-4043-b616-a6dbd354921c');
 assert.notEqual(pins.canary.deploymentId,'0b2361be-bf9f-41cb-bcef-48a7e94f90e3');
 assert.notEqual(pins.canary.deploymentId,'e65ade49-363e-40d1-b872-b55b1377c44c');
 assert.notEqual(pins.canary.deploymentId,'d59db1a2-eaa4-4c66-bd1d-5a6d6c364a12');
 assert.equal(installedRead250.restoredId,'d59db1a2-eaa4-4c66-bd1d-5a6d6c364a12');
 assert.notEqual(pins.canary.deploymentId,'ec149d4d-bb3c-4159-96bd-fc1096fa1eeb');
 assert.notEqual(pins.canary.deploymentId,'5225f825-af55-4519-b60b-28d080c7aabe');
 assert.notEqual(pins.canary.deploymentId,'244500f5-bba7-4038-b802-87128bcf9574');
 assert.notEqual(pins.canary.deploymentId,'bf13d9d4-ccfd-4e82-955c-e811a01e8197');
 assert.notEqual(pins.canary.deploymentId,'669b7e09-8507-466e-bbc0-3b87e7a9483a');
 assert.notEqual(pins.canary.deploymentId,'1c8c5a92-a10b-4703-b49c-29d95b54fb37');
 assert.notEqual(pins.canary.deploymentId,'ec2c968a-d003-4158-9652-cd6446aaaeeb');
 assert.notEqual(pins.canary.deploymentId,'eb0592fa-1b43-4e66-a2d7-cc456e7e0c69');
 assert.equal(pins.canary.id,'1ee314af-f5f1-464b-8303-e1149c39e988');
 assert.notEqual(pins.canary.deploymentId,'6880994e-ea29-4477-86ae-6829cae8e320');
 assert.notEqual(pins.canary.deploymentId,'3e8cac40-d5dc-44a1-a9cb-0934fa8a0c38');
 assert.notEqual(pins.canary.deploymentId,'1cb2f741-4021-4f6a-aa33-4164a19255e2');
 assert.notEqual(pins.canary.deploymentId,'1a486288-ba48-4121-a9a6-233f03c3aff4');
 assert.equal(pins.canary.deploymentId,'06c02625-8c27-4076-9d14-f17a1492c18e');
 assert.equal(installedRead258.restoredId,'bf13d9d4-ccfd-4e82-955c-e811a01e8197');
 assert.equal(installedRead258.baselineDeploymentId,inactiveUpload256.restoredId);
 assert.notEqual(installedRead258.connectionVersionId,inactiveUpload256.inactiveVersionId);
 assert.equal(installedRead252.restoredId,'ec149d4d-bb3c-4159-96bd-fc1096fa1eeb');
 assert.equal(unacknowledgedRead.restoredId,'f53ee77d-e2a5-4a62-b48b-99b1ccc0527c');
 assert.notEqual(unacknowledgedRead.restoredId,pins.canary.deploymentId);
 assert.notEqual(alarmPreparation.restoredId,pins.canary.deploymentId);
 assert.notEqual(recoveredPreparation.restoredId,pins.canary.deploymentId);
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.equal(new Set([archive.canary.id,p.versionId,p.inactiveVersionId]).size,3);
 assert.notEqual(p.activationId,p.restoredId);
 assert.ok(Date.parse(p.createdOn)<Date.parse(p.endedAt));
 assert.ok(Date.parse(p.endedAt)<Date.parse(p.inactiveCreatedOn));
 for(const key of ['entryHash','claimHash','materialHash','capsuleHash','planHash','receiptHash'])
  assert.match(p[key],/^[a-f0-9]{64}$/);
});

test('an interrupted read needs the exact four provider deployments, after the original close',()=>{
 const p=ackHistory,before=p.I0+1080001;
 const candidate={id:p.connectionVersionId,created_on:p.connectionCreatedOn,urls:[]};
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'afw-finite-initial-restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [readPreparation.restoredId,p.baselineVersionId,readPreparation.recoveredAt,'afw-finite-initial-restore-'+readPreparation.planHash]
 ].map(([id,version_id,created_on,message])=>({id,created_on,strategy:'percentage',annotations:{'workers/message':message},
  versions:[{version_id,percentage:100}]}));
 assert.deepEqual(verifyAckHistory(rows,candidate,before),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyAckHistory(rows,candidate,before-1));
 assert.throws(()=>verifyAckHistory(rows,{...candidate,urls:['unexpected']},before));
 for(const mutate of [r=>r.pop(),r=>r.reverse(),r=>r[0].versions[0].percentage=99,r=>r[1].id=p.activationId,
  r=>r[2].annotations={},r=>r[3].created_on=p.recoveredAt]){
  const r=structuredClone(rows);mutate(r);assert.throws(()=>verifyAckHistory(r,candidate,before));
 }
});

function ackFixture(p=ackHistory){
 const {I0,sourceRevision,qaVersionId,capsuleHash,planHash}=p,preconnectionId=h(1),actorId=h(2),C0=p.alarmAt,C1=C0+180000;
 const capsule={I0,C0,C1,sourceRevision,preconnectionId,qaVersionId,capsuleHash,activatedVersionId:p.versionId,activatedDeploymentId:p.activationId};
 const enrollment={recordHash:h(5)},stageApproval={stage:'connection'},ack={acknowledgedAt:I0+100};
 const preconnection={expiresAt:C0,owner:{accessExpiresAt:C0}},approval={approvedAt:I0+90,expiresAt:C0};
 const contextHash=hash('afw.finite-connection-context.v1',{preconnection,stageApproval,predecessors:[],grant:null,notice:null});
 const id=seal('Identity',{purpose:'afw.finite-owner-cleanup-identity.v1',planHash,capsuleHash,enrollmentHash:h(5),
  preconnectionId,sourceRevision,qaVersionId,actorId,I0,C0,C1});
 const closure=new Map([[owner+preconnectionId+':identity',cleanup('Identity',id)]]);
 const effects=new Map(),prefix='afw.finite-policy-effect.v1:';
 let issuedAt=I0+400000;
 for(const [effect,resourceId] of [['upload',p.connectionVersionId],['activation',p.connectionId]]){
  const identityHash=effectId({kind:'connection',stage:'connection',preconnectionId,sourceRevision,effect});
  const send={purpose:'afw.finite-connection-send.v1',preconnectionId,sourceRevision,stage:'connection',effect,contextHash,requestHash:h(7),
    baselineVersionId:p.versionId,baselineDeploymentId:p.activationId,issuedAt,deadline:issuedAt+5000};
  if((p===unacknowledgedRead||p===inactiveRead222)&&effect==='activation'){
   const {method,path,body}=describeFiniteCanaryPolicyActivation(p.connectionVersionId);
   send.requestHash=hash('afw.finite-policy-request.v1',{method,path,body,baselineVersionId:p.versionId,baselineDeploymentId:p.activationId});
   effects.set(prefix+identityHash+':send',encode('ConnectionSend',send));
   effects.set(prefix+'writer-head',JSON.stringify({identityHash,sendHash:digest('ConnectionSend',send)}));
   continue;
  }
  const sendHash=digest('ConnectionSend',send);
  const received={purpose:'afw.finite-connection-ack.v1',sendHash,resourceId,acknowledgedAt:issuedAt+1000};
  effects.set(prefix+identityHash+':send',encode('ConnectionSend',send));
  effects.set(prefix+identityHash+':ack',encode('ConnectionAck',received));
  effects.set(prefix+'writer-head',JSON.stringify({identityHash,sendHash}));issuedAt+=3000;
 }
 const body=JSON.stringify({strategy:'percentage',versions:[{version_id:p.baselineVersionId,percentage:100}],
  annotations:{'workers/message':'afw-finite-initial-restore-'+planHash}});
 return {proof:p,capsule,archive:'history:',actorId,plan:{recordHash:planHash},enrollment,stageApproval,ack,
  preconnection,approval,ticketUse:{consumedAt:I0+100},effects,closure,
  restoreSend:{recordHash:h(8),bodyHash:createHash('sha256').update(body).digest('hex')},
  restoreAck:{sendHash:h(8),deploymentId:p.restoredId,acknowledgedAt:C0+30000}};
}
test('an activation ACK stays incomplete and cannot stand for a grant or receipt',()=>{
 const x=ackFixture(),original=[...x.effects,...x.closure],copies=ackHistoryCopies(x);
 assert.equal(copies.length,6);
 assert.deepEqual([...x.effects,...x.closure],original);
 assert.ok(copies.every(([k,d,v])=>!d.includes('receipt')&&new Map(original).get(k)===v));
 for(const mutate of [a=>a.restoreAck.deploymentId=u(9),a=>a.restoreSend.bodyHash=h(0),a=>a.actorId=h(4),
   a=>a.closure.set('other','{}'),a=>a.effects.set('foreign:receipt','{}'),a=>a.effects.delete([...a.effects.keys()][1]),
   a=>a.ticketUse.consumedAt=a.capsule.C0,a=>a.preconnection.owner.accessExpiresAt=a.capsule.I0,
   a=>a.effects.set('afw.finite-policy-effect.v1:writer-head','{}')]){
  const v=ackFixture();mutate(v);assert.throws(()=>ackHistoryCopies(v));
 }
});

test('the restored read ACK binds its own deployment and previous alarm chain',()=>{
 const p=restoredAckHistory,t=p.I0+1080001;
 assert.equal(p.restoredId,'bec8f241-b306-44bb-af71-c6b9a1a43a91');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.equal(p.baselineDeploymentId,ackHistory.restoredId);
 const v={id:p.connectionVersionId,created_on:p.connectionCreatedOn,urls:[]};
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'afw-finite-initial-restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [ackHistory.restoredId,p.baselineVersionId,ackHistory.recoveredAt,'afw-finite-initial-restore-'+ackHistory.planHash]
 ].map(([id,version_id,created_on,message])=>({id,created_on,strategy:'percentage',annotations:{'workers/message':message},
  versions:[{version_id,percentage:100}]}));
 assert.deepEqual(verifyAckHistory(rows,v,t,p),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyAckHistory(rows,v,t));
 assert.throws(()=>verifyAckHistory(rows,v,t-1,p));
 assert.throws(()=>verifyAckHistory(rows,v,t,{...p}));
 for(const mutate of [r=>r[3].id=readPreparation.restoredId,r=>r[3].annotations={},r=>r[1].id=p.activationId,
  r=>r[0].versions[0].percentage=0,r=>r[2].created_on=p.connectionAt,r=>r.push(r[0])]){
  const r=structuredClone(rows);mutate(r);assert.throws(()=>verifyAckHistory(r,v,t,p));
 }
});

function restoredReadFixture(p=restoredAckHistory){
 const x=ackFixture(p);
 const {preconnectionId,C0}=x.capsule,own=owner+preconnectionId+':';
 x.plan.baselineVersionId=p.baselineVersionId;x.plan.baselineDeploymentId=p.baselineDeploymentId;
 // The synthetic owner receipt must precede the pinned independent observation.
 const ownerObservedAt=Math.min(C0+30100,p.observedAt-1);
 x.restoreAck.acknowledgedAt=ownerObservedAt-100;
 x.restoreAck.recordHash=h(9);
 x.restoration={receiptHash:p.receiptHash,observedAt:p.observedAt,deploymentId:p.restoredId,planHash:p.planHash,capsuleHash:p.capsuleHash};
 const id=seal('Identity',{purpose:'afw.finite-owner-cleanup-identity.v1',planHash:p.planHash,capsuleHash:p.capsuleHash,enrollmentHash:h(5),
  preconnectionId,sourceRevision:p.sourceRevision,qaVersionId:p.qaVersionId,actorId:x.actorId,I0:p.I0,C0,C1:x.capsule.C1});
 const fact=k=>hash('afw.finite-owner-cleanup-'+k+'-facts.v1',{status:'never_issued'});
 const receipt=seal('Receipt',{purpose:'afw.finite-owner-cleanup-receipt.v1',identityHash:id.recordHash,planHash:p.planHash,
  fenceHash:fact('fence'),grantFactHash:fact('grant'),noticeFactHash:fact('notice'),sdkSendHash:null,sdkObservedHash:null,
  restoreSendHash:x.restoreSend.recordHash,restoreAckHash:x.restoreAck.recordHash,baselineVersionId:p.baselineVersionId,baselineDeploymentId:p.restoredId,
  finalFactsHash:h(7),observedAt:ownerObservedAt,businessAccessClosed:true,sdkReductionReturned:false,globalNativeDrainVerified:false,sdkNamespaceEmptyVerified:false});
 x.closure.set(own+'receipt',cleanup('Receipt',receipt));
 return {...x,own,receipt};
}
test('a complete restore preserves all seven rows and cannot complete the read or issue authority',()=>{
 const x=restoredReadFixture(),before=new Map([...x.closure,...x.effects]),copies=ackHistoryCopies(x);
 assert.equal(copies.length,7);
 assert.equal(new Set(copies.map(c=>c[1])).size,7);
 assert.deepEqual(new Map(copies.map(([key,,raw])=>[key,raw])),before);
 assert.equal(copies.filter(([,dest])=>dest.includes('receipt')).length,1);
 assert.ok(copies.some(([,dest])=>dest==='history:spent-owner-receipt'));
 for(const [key] of before){
  const a=restoredReadFixture();a.closure.delete(key);a.effects.delete(key);
  assert.throws(()=>ackHistoryCopies(a));
 }
 for(const mutate of [a=>a.proof=ackHistory,a=>a.proof={...a.proof},a=>a.restoration=null,
  a=>a.restoration.receiptHash=h(3),a=>a.restoration.observedAt++,a=>a.plan.baselineDeploymentId=u(1),
  a=>a.restoreAck.recordHash=h(5),a=>a.effects.set('foreign:receipt','{}'),a=>a.closure.set('another','{}'),
  a=>a.closure.set(a.own+'receipt',cleanup('Receipt',seal('Receipt',{...a.receipt,grantFactHash:h(4)})))]){
  const a=restoredReadFixture();mutate(a);assert.throws(()=>ackHistoryCopies(a));
 }
});

test('installed connection requires the four observed deployments, closed QA and the original alarm boundary',()=>{
 const p=installedReadHistory,t=p.I0+1080001,prior=previousInstalledReadHistory;
 assert.equal(prior.baselineDeploymentId,'26b6cda9-f034-40ab-98cf-cf992bb3bb38');
 assert.equal(prior.commandId,7682993586);
 assert.equal(prior.receiptHash,'f7be9ec0e2bd2b7b1047f4064d8bbd1837733692025241dda8a60bde06fc1daa');
 assert.equal(prior.restoredId,'9c2318d9-f185-4401-b663-769f4f546df8');
 assert.equal(p.commandId,7684918239);
 assert.equal(p.receiptHash,'6aa4ec3116d9f14c996463f25eed187db33be9b83ca9ec4524157d2693816549');
 assert.equal(p.restoredId,'361e4061-3cc7-4263-8572-d2d419256ddd');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.notEqual(prior.restoredId,pins.canary.deploymentId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(isRestoredInstallation(p),true);
 assert.equal(isRestoredInstallation(alarmPreparation),true);
 for(const foreign of [{...p},prior,ackHistory,restoredAckHistory,readPreparation,recoveredPreparation,undefined]){
  assert.equal(isRestoredInstallation(foreign),false);
 }
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'afw-finite-initial-restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [p.baselineDeploymentId,p.baselineVersionId,prior.recoveredAt,'afw-finite-initial-restore-'+prior.planHash]
 ].map(([id,version_id,created_on,message])=>({id,created_on,strategy:'percentage',
  versions:[{version_id,percentage:100}],annotations:message?{'workers/message':message}:{}}));
 const v={id:p.connectionVersionId,created_on:p.connectionCreatedOn,urls:[]};
 assert.deepEqual(verifyInstalledReadChain(rows,v,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyInstalledReadChain(rows,v,t-1));
 assert.throws(()=>verifyInstalledReadChain(rows,{...v,urls:['unexpected']},t));
 assert.throws(()=>verifyInstalledReadChain(rows,{...v,id:restoredAckHistory.connectionVersionId},t));
 assert.throws(()=>verifyAckHistory(rows,v,t,restoredAckHistory));
 for(const mutate of [r=>r[3].annotations['workers/message']='afw-finite-initial-restore-'+p.planHash,
  r=>r[1].id=prior.connectionId,r=>r[3].id=prior.baselineDeploymentId,r=>r[1].versions[0].version_id=prior.connectionVersionId,r=>r[0].id=prior.restoredId,r=>r[3].id=ackHistory.restoredId,r=>r[3].annotations={},r=>r[1].id=p.activationId,
  r=>r[2].annotations={},r=>r[1].annotations=r[0].annotations,r=>r[0].versions[0].percentage=0,
  r=>r[2].created_on=p.connectionAt,r=>r.push(r[0]),r=>r.reverse()]){
  const r=structuredClone(rows);mutate(r);assert.throws(()=>verifyInstalledReadChain(r,v,t));
 }
});

for(const [p,prior] of [[unacknowledgedRead,installedReadHistory],[inactiveRead222,interruptedReadHistory]]){
test('a recorded activation send cannot substitute for any acknowledgment or grant '+p.commandId,()=>{
 const x=restoredReadFixture(p),rows=new Map([...x.effects,...x.closure]);
 const copies=ackHistoryCopies(x);
 assert.equal(copies.length,6);
 assert.ok(copies.some(([,d])=>d==='history:spent-activation-send'));
 assert.ok(!copies.some(([,d])=>d==='history:spent-activation-ack'));
 assert.deepEqual(new Map(copies.map(([k,,v])=>[k,v])),rows);
 assert.deepEqual(new Map([...x.effects,...x.closure]),rows);
 for(const key of rows.keys()){
  const y=restoredReadFixture(p);y.effects.delete(key);y.closure.delete(key);
  assert.throws(()=>ackHistoryCopies(y));
 }
 for(const mutate of [y=>y.proof={...p},y=>y.proof=restoredAckHistory,y=>y.restoration.receiptHash=h(4),
  y=>y.plan.baselineDeploymentId=p.activationId,y=>y.capsule.qaVersionId=p.versionId,
  y=>y.closure.set('foreign','x'),y=>y.effects.set('foreign','x'),y=>y.effects.set('afw.finite-policy-effect.v1:writer-head','{}'),
  y=>{const [k,v]=[...y.effects].find(([k,v])=>k.endsWith(':send')&&JSON.parse(v).effect==='activation');
   const send={...JSON.parse(v),requestHash:h(1)};
   y.effects.set(k,encode('ConnectionSend',send));
   y.effects.set('afw.finite-policy-effect.v1:writer-head',JSON.stringify({identityHash:k.split(':')[1],sendHash:digest('ConnectionSend',send)}));}]){
  const y=restoredReadFixture(p);mutate(y);assert.throws(()=>ackHistoryCopies(y));
 }
});
test('only the exact closed timeline without a connection deployment can retire the unacknowledged send '+p.commandId,()=>{
 const verify=(r,c,at)=>verifyUnacknowledgedRead(r,c,at,p),t=p.I0+1080001;
 const v={id:p.connectionVersionId,created_on:p.connectionCreatedOn,urls:[]};
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  versions:[{version_id,percentage:100}],annotations:{'workers/message':'afw-finite-initial-'+msg}}));
 assert.deepEqual(verify(rows,v,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyUnacknowledgedRead(rows,v,t,{...p}));
 assert.throws(()=>verifyUnacknowledgedRead(rows,v,t,p===inactiveRead222?unacknowledgedRead:inactiveRead222));
 assert.throws(()=>verify(rows,v,t-1));
 assert.throws(()=>verify(rows,{...v,urls:['unexpected']},t));
 assert.throws(()=>verify(rows,{...v,id:p.versionId},t));
 for(const mutate of [r=>r.pop(),r=>r.splice(1,0,r[1]),r=>r[2].id=p.activationId,r=>r[1].annotations={},
  r=>r[0].versions[0].percentage=99,r=>r[1].versions[0].version_id=p.connectionVersionId,
  r=>r[1].versions.push({version_id:p.connectionVersionId,percentage:1}),r=>r[0].created_on=p.activationAt]){
  const r=structuredClone(rows);mutate(r);assert.throws(()=>verify(r,v,t));
 }
});
}


test('only the original alarm and exact restored chain qualify the expired preparation form',()=>{
 const p=expiredFormHistory,prior=unacknowledgedRead,t=p.I0+1080001;
 assert.equal(p.commandId,7707032609);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(p.restoredId,'793fccdb-1a49-4996-9eb1-f1c086f0b0b7');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  versions:[{version_id,percentage:100}],annotations:{'workers/message':'afw-finite-initial-'+msg}}));
 assert.deepEqual(verifyExpiredFormChain(rows,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 for(const early of [p.observedAt,t-1,NaN])assert.throws(()=>verifyExpiredFormChain(rows,early));
 for(const mutate of [r=>r.pop(),r=>r.reverse(),r=>r.splice(1,0,r[1]),r=>r[0].id=prior.restoredId,
  r=>r[1].created_on=p.createdOn,r=>r[2].annotations={},r=>r[0].versions[0].percentage=99,
  r=>r[1].versions[0].version_id=p.baselineVersionId,r=>r[0].versions.push(r[1].versions[0])]){
  const copy=structuredClone(rows);mutate(copy);assert.throws(()=>verifyExpiredFormChain(copy,t));
 }
});

test('canary 231 requires its exact restoration after 230 and a new, disjoint clock',()=>{
 const p=expiredForm231,prior=consumedRead230,t=p.I0+1080001;
 assert.equal(p.commandId,7901094052);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(p.restoredId,'1324d4c8-6ddf-4215-9ebb-7266949e1e8c');
 assert.equal(p.versionId,'4aa338c7-25f8-4fda-abc9-7bf9b3d1588e');
 assert.equal(p.operationDeadline,1797825603147);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  versions:[{version_id,percentage:100}],annotations:{'workers/message':'afw-finite-initial-'+msg}}));
 assert.deepEqual(verifyExpiredFormChain(rows,t,p),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 for(const proof of [expiredFormHistory,prior,{...p},null])assert.throws(()=>verifyExpiredFormChain(rows,t,proof));
 for(const early of [p.observedAt,t-1,NaN])assert.throws(()=>verifyExpiredFormChain(rows,early,p));
 for(const mutate of [r=>r.pop(),r=>r.reverse(),r=>r.push(r[0]),r=>r[0].id=prior.restoredId,
  r=>r[1].created_on=p.createdOn,r=>r[2].annotations={},r=>r[0].versions[0].percentage=99,
  r=>r[1].versions[0].version_id=prior.connectionVersionId,r=>r[0].versions.push(r[1].versions[0])]){
  const copy=structuredClone(rows);mutate(copy);assert.throws(()=>verifyExpiredFormChain(copy,t,p));
 }
});

test('canary 232 requires its exact restoration after 231 and a new, disjoint clock',()=>{
 const p=expiredForm232,prior=expiredForm231,t=p.I0+1080001;
 assert.equal(p.restoredId,'b058c5e7-952e-4467-a35a-df9f0940cd05');
 assert.notEqual(pins.canary.deploymentId,p.restoredId);
 assert.equal(p.commandId,7905108381);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(p.restoredId,'b058c5e7-952e-4467-a35a-df9f0940cd05');
 assert.equal(p.versionId,'b634b2ff-d535-4e94-93ef-1b6766ccbf76');
 assert.equal(p.operationDeadline,1797838595643);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  versions:[{version_id,percentage:100}],annotations:{'workers/message':'afw-finite-initial-'+msg}}));
 assert.deepEqual(verifyExpiredFormChain(rows,t,p),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 for(const proof of [consumedRead230,expiredFormHistory,prior,{...p},null])assert.throws(()=>verifyExpiredFormChain(rows,t,proof));
 for(const early of [p.observedAt,t-1,NaN])assert.throws(()=>verifyExpiredFormChain(rows,early,p));
 for(const mutate of [r=>r.pop(),r=>r.reverse(),r=>r.push(r[0]),r=>r[0].id=prior.restoredId,
  r=>r[1].created_on=p.createdOn,r=>r[2].annotations={},r=>r[0].versions[0].percentage=99,
  r=>r[1].versions[0].version_id=prior.versionId,r=>r[0].versions.push(r[1].versions[0])]){
  const copy=structuredClone(rows);mutate(copy);assert.throws(()=>verifyExpiredFormChain(copy,t,p));
 }
});

test('prepared read requires its own separately observed restoration and the exact prior expired form',()=>{
 const p=preparedReadHistory,prior=expiredFormHistory,t=p.I0+1080001;
 assert.equal(p.commandId,7710389993);
 assert.equal(p.qaVersionId,'a3f2bc66-2cbb-4a64-aac1-981f9d3eb3e5');
 assert.equal(p.stateHash,'45b12b131ed4b4769254520c894e9039347f60d94de9c9a7b37711de83ab586c');
 assert.equal('receiptHash' in p,false);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(p.restoredId,'a6dea87c-9eb9-4687-8186-f95fe75fd5d1');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.equal(isRestoredInstallation(p),false);
 assert.equal(isRestoredInstallation({...p}),false);
 assert.equal(isRestoredInstallation(prior),false);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'afw-finite-initial-restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [p.baselineDeploymentId,p.baselineVersionId,prior.recoveredAt,'afw-finite-initial-restore-'+prior.planHash]
 ].map(([id,version_id,created_on,message])=>({id,created_on,strategy:'percentage',
  versions:[{version_id,percentage:100}],annotations:message?{'workers/message':message}:{}}));
 const v={id:p.connectionVersionId,created_on:p.connectionCreatedOn,urls:[]};
 assert.deepEqual(verifyPreparedReadChain(rows,v,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyPreparedReadChain(rows,v,t-1));
 assert.throws(()=>verifyPreparedReadChain(rows,{...v,urls:['unexpected']},t));
 assert.throws(()=>verifyPreparedReadChain(rows,{...v,id:restoredAckHistory.connectionVersionId},t));
 assert.throws(()=>verifyAckHistory(rows,v,t,restoredAckHistory));
 for(const mutate of [r=>r[3].annotations['workers/message']='afw-finite-initial-restore-'+p.planHash,
  r=>r[1].id=installedReadHistory.connectionId,r=>r[3].id=prior.baselineDeploymentId,r=>r[1].versions[0].version_id=installedReadHistory.connectionVersionId,r=>r[0].id=prior.restoredId,r=>r[3].id=ackHistory.restoredId,r=>r[3].annotations={},r=>r[1].id=p.activationId,
  r=>r[2].annotations={},r=>r[1].annotations=r[0].annotations,r=>r[0].versions[0].percentage=0,
  r=>r[2].created_on=p.connectionAt,r=>r.push(r[0]),r=>r.reverse()]){
  const r=structuredClone(rows);mutate(r);assert.throws(()=>verifyPreparedReadChain(r,v,t));
 }
 assert.throws(()=>verifyPreparedReadChain(rows,v,NaN));
 assert.throws(()=>verifyPreparedReadChain(rows,{...v,created_on:p.connectionAt},t));
});

test('the spent installation cannot supply a missing alarm receipt or accept another deployment',()=>{
 const p=preparedReadHistory;
 const body=JSON.stringify({strategy:'percentage',versions:[{version_id:p.baselineVersionId,percentage:100}],
  annotations:{'workers/message':'afw-finite-initial-restore-'+p.planHash}});
 const send={issuedAt:p.alarmAt,deadline:p.alarmAt+30000,planHash:p.planHash,
  recordHash:h(2),bodyHash:createHash('sha256').update(body).digest('hex')};
 const ack={deploymentId:p.restoredId,sendHash:send.recordHash,planHash:p.planHash,acknowledgedAt:p.alarmAt+20000};
 const x={proof:p,restoreSend:send,restoreAck:ack,restoration:null,closure:new Map([['identity',1]])};
 assert.doesNotThrow(()=>verifyPreparedReadAck(x));
 for(const change of [{proof:{...p}},{restoration:{}},{closure:new Map()},
  {closure:new Map([['identity',1],['grant',1]])},{restoreSend:{...send,bodyHash:h(5)}},
  {restoreSend:{...send,issuedAt:p.alarmAt-1}},{restoreAck:{...ack,sendHash:h(4)}},
  {restoreAck:{...ack,acknowledgedAt:send.deadline}},{restoreAck:{...ack,deploymentId:p.baselineDeploymentId}}]){
  assert.throws(()=>verifyPreparedReadAck({...x,...change}));
 }
});

test('closed reconnect history requires the exact predecessor, time window and single-version chain',()=>{
 const p=reconnectHistory,prior=preparedReadHistory,t=p.I0+1080001;
 assert.equal(p.commandId,7712933622);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(p.restoredId,'9fdfc625-6b9b-49d0-9767-1456fce3d8a7');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.equal(isRestoredInstallation(p),true);
 assert.equal(isRestoredInstallation({...p}),false);
 assert.equal('receiptHash' in p,true);
 assert.equal('stateHash' in p,false);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  annotations:msg?{'workers/message':'afw-finite-initial-'+msg}:{},versions:[{version_id,percentage:100}]}));
 const version={id:p.connectionVersionId,created_on:p.connectionCreatedOn,urls:[]};
 assert.deepEqual(verifyReconnectChain(rows,version,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyPreparedReadChain(rows,version,t));
 assert.throws(()=>verifyReconnectChain(rows,version,t-1));
 assert.throws(()=>verifyReconnectChain(rows,{...version,id:prior.connectionVersionId},t));
 for(const edit of [r=>r[0].id=prior.restoredId,r=>r[1].annotations=r[0].annotations,r=>r[2].id=prior.activationId,
  r=>r[3].id=prior.baselineDeploymentId,r=>r[3].annotations={},r=>r[2].created_on=p.connectionAt,
  r=>r[0].versions[0].percentage=0,r=>r.push(r[0])]){
  const copy=structuredClone(rows);edit(copy);assert.throws(()=>verifyReconnectChain(copy,version,t));
 }
});

test('closed reservation-only history requires the exact predecessor, time window and single-version chain',()=>{
 const p=reservedReadHistory,prior=reconnectHistory,t=p.I0+1080001;
 assert.equal(p.commandId,7716394160);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(p.restoredId,'f4570ada-b377-4e81-9c19-49a3d39b57bf');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.equal(isRestoredInstallation(p),false);
 assert.equal(isRestoredInstallation({...p}),false);
 assert.equal('receiptHash' in p,false);
 assert.equal('stateHash' in p,true);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  annotations:msg?{'workers/message':'afw-finite-initial-'+msg}:{},versions:[{version_id,percentage:100}]}));
 const version={id:p.connectionVersionId,created_on:p.connectionCreatedOn,urls:[]};
 assert.deepEqual(verifyReservedReadChain(rows,version,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyReconnectChain(rows,version,t));
 assert.throws(()=>verifyReservedReadChain(rows,version,t-1));
 assert.throws(()=>verifyReservedReadChain(rows,{...version,id:prior.connectionVersionId},t));
 for(const edit of [r=>r[0].id=prior.restoredId,r=>r[1].annotations=r[0].annotations,r=>r[2].id=prior.activationId,
  r=>r[3].id=prior.baselineDeploymentId,r=>r[3].annotations={},r=>r[2].created_on=p.connectionAt,
  r=>r[0].versions[0].percentage=0,r=>r.push(r[0])]){
  const copy=structuredClone(rows);edit(copy);assert.throws(()=>verifyReservedReadChain(copy,version,t));
 }
});

test('closed pre-grant installation with restore ACK only requires the exact predecessor, time window and single-version chain',()=>{
 const p=spentReadHistory,prior=reservedReadHistory,t=p.I0+1080001;
 assert.equal(p.commandId,7746307911);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(p.restoredId,'bdc220b5-e3d5-453c-8fca-e8fd6ac20877');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.equal(isRestoredInstallation(p),false);
 assert.equal(isRestoredInstallation({...p}),false);
 assert.equal('receiptHash' in p,false);
 assert.equal('stateHash' in p,true);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  annotations:msg?{'workers/message':'afw-finite-initial-'+msg}:{},versions:[{version_id,percentage:100}]}));
 const version={id:p.connectionVersionId,created_on:p.connectionCreatedOn,urls:[]};
 assert.deepEqual(verifySpentReadChain(rows,version,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyReservedReadChain(rows,version,t));
 assert.throws(()=>verifySpentReadChain(rows,version,t-1));
 assert.throws(()=>verifySpentReadChain(rows,{...version,id:prior.connectionVersionId},t));
 for(const edit of [r=>r[0].id=prior.restoredId,r=>r[1].annotations=r[0].annotations,r=>r[2].id=prior.activationId,
  r=>r[3].id=prior.baselineDeploymentId,r=>r[3].annotations={},r=>r[2].created_on=p.connectionAt,
  r=>r[0].versions[0].percentage=0,r=>r.push(r[0])]){
  const copy=structuredClone(rows);edit(copy);assert.throws(()=>verifySpentReadChain(copy,version,t));
 }
});

test('the 7746307911 installation cannot supply a missing alarm receipt or accept another deployment',()=>{
 const p=spentReadHistory;
 const body=JSON.stringify({strategy:'percentage',versions:[{version_id:p.baselineVersionId,percentage:100}],
  annotations:{'workers/message':'afw-finite-initial-restore-'+p.planHash}});
 const send={issuedAt:p.alarmAt,deadline:p.alarmAt+30000,planHash:p.planHash,
  recordHash:h(2),bodyHash:createHash('sha256').update(body).digest('hex')};
 const ack={deploymentId:p.restoredId,sendHash:send.recordHash,planHash:p.planHash,acknowledgedAt:p.alarmAt+20000};
 const x={proof:p,restoreSend:send,restoreAck:ack,restoration:null,closure:new Map([['identity',1]])};
 assert.doesNotThrow(()=>verifyPreparedReadAck(x));
 for(const change of [{proof:{...p}},{restoration:{}},{closure:new Map()},
  {closure:new Map([['identity',1],['grant',1]])},{restoreSend:{...send,bodyHash:h(5)}},
  {restoreSend:{...send,issuedAt:p.alarmAt-1}},{restoreAck:{...ack,sendHash:h(4)}},
  {restoreAck:{...ack,acknowledgedAt:send.deadline}},{restoreAck:{...ack,deploymentId:p.baselineDeploymentId}}]){
  assert.throws(()=>verifyPreparedReadAck({...x,...change}));
 }
});


test('closed read installation with a complete alarm receipt requires the exact predecessor, time window and single-version chain',()=>{
 const p=timedReadHistory,prior=spentReadHistory,t=p.I0+1080001;
 assert.equal(p.commandId,7750982193);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(p.restoredId,'52aa60c1-2628-43aa-b6cc-7e4cbef527ca');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.equal(isRestoredInstallation(p),true);
 assert.equal(isRestoredInstallation({...p}),false);
 assert.equal('receiptHash' in p,true);
 assert.equal('stateHash' in p,false);
 assert.equal(p.receiptHash,'9c51a13a064068f9b476407e960ea5c62e52400024c71cf2333d3e0b1c3ece23');
 assert.equal(p.observedAt,1797372438730);
 assert.equal(p.operationDeadline,1797371423157);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  annotations:msg?{'workers/message':'afw-finite-initial-'+msg}:{},versions:[{version_id,percentage:100}]}));
 const version={id:p.connectionVersionId,created_on:p.connectionCreatedOn,urls:[]};
 assert.deepEqual(verifyTimedReadChain(rows,version,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifySpentReadChain(rows,version,t));
 assert.throws(()=>verifyTimedReadChain(rows,version,t-1));
 assert.throws(()=>verifyTimedReadChain(rows,{...version,id:prior.connectionVersionId},t));
 for(const edit of [r=>r[0].id=prior.restoredId,r=>r[1].annotations=r[0].annotations,r=>r[2].id=prior.activationId,
  r=>r[3].id=prior.baselineDeploymentId,r=>r[3].annotations={},r=>r[2].created_on=p.connectionAt,
  r=>r[0].versions[0].percentage=0,r=>r.push(r[0])]){
  const copy=structuredClone(rows);edit(copy);assert.throws(()=>verifyTimedReadChain(copy,version,t));
 }
});

test('interrupted authorization with a sealed reservation requires the exact predecessor, time window and single-version chain',()=>{
 const p=interruptedAuthorizationHistory,prior=timedReadHistory,t=p.I0+1080001;
 assert.equal(p.commandId,7752967572);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(p.restoredId,'882f2504-0e4a-4b74-817d-d157f11aef49');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.notEqual(prior.restoredId,pins.canary.deploymentId);
 assert.equal(isRestoredInstallation(p),true);
 assert.equal(isRestoredInstallation({...p}),false);
 assert.equal('receiptHash' in p,true);
 assert.equal('stateHash' in p,false);
 assert.equal(p.receiptHash,'e501bb31b6d0d51d043d1737e90392bbd36ae07aee9eb499d806b62d197b115d');
 assert.equal(p.observedAt,1797377317589);
 assert.equal(p.operationDeadline,1797376366967);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  annotations:msg?{'workers/message':'afw-finite-initial-'+msg}:{},versions:[{version_id,percentage:100}]}));
 const version={id:p.connectionVersionId,created_on:p.connectionCreatedOn,urls:[]};
 assert.deepEqual(verifyInterruptedAuthorizationChain(rows,version,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyTimedReadChain(rows,version,t));
 assert.throws(()=>verifyInterruptedAuthorizationChain(rows,version,t-1));
 assert.throws(()=>verifyInterruptedAuthorizationChain(rows,{...version,id:prior.connectionVersionId},t));
 for(const edit of [r=>r[0].id=prior.restoredId,r=>r[1].annotations=r[0].annotations,r=>r[2].id=prior.activationId,
  r=>r[3].id=prior.baselineDeploymentId,r=>r[3].annotations={},r=>r[2].created_on=p.connectionAt,
  r=>r[0].versions[0].percentage=0,r=>r.push(r[0])]){
  const copy=structuredClone(rows);edit(copy);assert.throws(()=>verifyInterruptedAuthorizationChain(copy,version,t));
 }
});

test('interrupted authorization requires exactly one sealed primary row and no side effects',async()=>{
 const p=interruptedAuthorizationHistory;
 const valid={reserved_at:p.reservedAt,fenced_at:p.fencedAt,forward_until:p.alarmAt,
  cleanup_until:p.I0+1080000,consents:0,grants:0,events:0,tickets:0};
 const read=(results,pin=p)=>readSpentReservationBarrier({withSession(mode){
  assert.equal(mode,'first-primary');
  return {prepare(){return {bind(...args){
   assert.deepEqual(args,[p.I0,p.alarmAt]);return {all:async()=>({success:true,results})};
  }}}};
 }},()=>{},pin);
 assert.equal((await read([valid])).fenced_at,p.fencedAt);
 for(const key of Object.keys(valid))await assert.rejects(read([{...valid,[key]:valid[key]+1}]));
 await assert.rejects(read([]));await assert.rejects(read([valid,valid]));await assert.rejects(read([valid],{...p}));
});

function sealedReservation(p,scopes){
 const r=p.reservedAt,c=p.alarmAt,t=p.fencedAt;
 const rows=new Map(),preconnectionId=h(1),actorId=h(2),enrollmentHash=h(3),requestHash=h(4),authorizationHash=h(5);
 const {sourceRevision,qaVersionId,capsuleHash,I0}=p;
 const shared={preconnectionId,sourceRevision,qaVersionId,capsuleHash,actorId,enrollmentHash,I0,C0:c,C1:c+180000};
 const person={subject:'test',projectId:'test',projectRevision:1,clientId:'test',resource:'https://delegated-canary.agentfriendlyweb.dev/mcp'};
 const identity=sealIssuer('Identity',{...shared,...person,authorizationHash,grantId:u(1),accessRealmHash:h(6),
  requestedScopes:scopes,consentExpiresAt:new Date(c).toISOString(),reservedAt:r});
 const {identityHash}=identity;
 const key=(prefix,suffix)=>prefix+preconnectionId+':'+suffix;
 const put=(suffix,kind,values)=>{
  const v=sealIssuer(kind,{purpose:'afw.finite-preparation-issuer-'+kind.toLowerCase()+'.v1',...values});
  rows.set(key(I,suffix),encodeIssuer(kind,v));return v;
 };
 const sdk=(suffix,kind,label,values)=>{
  const v=sealSdk(kind,{purpose:'afw.finite-owner-'+label+'.v1',...values});
  rows.set(key(S,suffix),encodeSdk(kind,v));return v;
 };
 const reservationHash=put('reservation','Reservation',{identity,requestHash,issuedAt:r,deadline:r+100}).recordHash;
 const openRow={preconnection_id:preconnectionId,authorization_hash:authorizationHash,grant_id:u(1),
  enrollment_hash:enrollmentHash,identity_hash:identityHash,reserved_at:r,forward_until:c,cleanup_until:c+180000,
  fence_request_id:null,fenced_at:null};
 const barrier={...openRow,fence_request_id:u(2),fenced_at:t};
 const send=(operation,issuedAt)=>put(operation+':send','Send',{identityHash,reservationHash,operation,
  requestId:operation==='close_fence'?u(2):null,issuedAt,deadline:issuedAt+100,
  requestHash:operation==='close_fence'?hash('afw.finite-owner-cleanup-fence-request.v1',{identityHash}):
   hash('afw.finite-owner-issuer-request.v1',{identityHash,operation})});
 const ack=(operation,sendHash,row,observedAt)=>put(operation+':ack','Ack',{sendHash,observedAt,
  rowHash:hash('afw.finite-preparation-issuer-row.v1',row),outcome:'applied'});
 const opened=ack('open_fence',send('open_fence',r+10).recordHash,openRow,r+20);
 const auth=send('authorization',r+30);
 put('freeze','Freeze',{identityHash,reservationHash,frozenAt:c+100});
 ack('close_fence',send('close_fence',t-10).recordHash,barrier,t+10);
 const root=sdk('root','Root','issuer-root',{...shared,mVersionId:p.connectionVersionId,originalConnectionReceiptHash:h(7),createdAt:r-100});
 const begin=sdk('sdk_begin:send','SdkSend','sdk-send',{rootHash:root.recordHash,operation:'sdk_begin',
  originalRequestId:u(3),originalRequestHash:requestHash,bindingHash:requestHash,issuedAt:r-90,deadline:r+50});
 sdk('sdk_begin:observed','SdkObserved','sdk-observed',{sendHash:begin.recordHash,
  resultHash:hash('afw.finite-owner-sdk-begin-result.v1',{authorizationHash,requestHash}),observedAt:r-10,outcome:'resolved'});
 return {shared,rows,actorId,enrollmentHash,person,barrier,r,c,authorizationHash,key,put,ack,auth,opened,root,sdk,identity,identityHash,reservationHash,send};
}

test('interrupted authorization preserves all ten original issuer and SDK records without an ACK',async()=>{
 const p=interruptedAuthorizationHistory;
 const {shared,rows,actorId,enrollmentHash,person,barrier,r,c,key,put,auth,opened}=sealedReservation(p,['afw:project:read']);
 const read=extra=>reservedReadCopies({proof:p,scan:async prefix=>new Map([...rows].filter(([k])=>k.startsWith(prefix))),
  archive:'test:',capsule:shared,actorId,enrollment:{recordHash:enrollmentHash},pre:{owner:{accessRealmHash:h(6)},expiresAt:c},
  material:{ownerSelection:{...person,project:{projectId:'test',revision:1}}},
  activation:{receiptHash:h(7),completedAt:r-200},barrier,...extra});
 const copies=await read();
 assert.equal(copies.length,10);assert.equal(new Set(copies.map(v=>v[1])).size,10);
 for(const [k,,raw] of copies)assert.equal(raw,rows.get(k));
 for(const [k,v] of [...rows]){rows.delete(k);await assert.rejects(read());rows.set(k,v);}
 for(const k of [key(I,'authorization:ack'),key(I,'grant:send'),key(S,'sdk_complete:send'),'connection-authorization:test']){
  rows.set(k,'unexpected');await assert.rejects(read());rows.delete(k);
 }
 await assert.rejects(read({proof:reservedReadHistory}));
 await assert.rejects(read({barrier:{...barrier,grant_id:u(2)}}));
 for(const edit of [{issuedAt:r+15},{requestHash:h(9)},{identityHash:h(8)},{reservationHash:h(9)}]){
  put('authorization:send','Send',{...auth,...edit});await assert.rejects(read());
 }
 put('authorization:send','Send',auth);
 put('open_fence:ack','Ack',{...opened,rowHash:h(9)});await assert.rejects(read());
});

test('a terminal fence with no consent cannot be substituted for a never-issued cleanup',()=>{
 const w=witness(),c=w.capsule;
 const row={preconnection_id:c.preconnectionId,forward_until:c.C0,cleanup_until:c.C1,fenced_at:c.C0+1,fence_request_id:u(1)};
 w.barrier=row;
 assert.throws(()=>interruptedAuthorizationCleanupCopies(w));
 const rowHash=hash('afw.finite-preparation-issuer-row.v1',row);
 const facts={fenceHash:hash('afw.finite-owner-cleanup-fence-facts.v1',{status:'fenced',row,rowHash}),
  grantFactHash:hash('afw.finite-owner-cleanup-grant-facts.v1',{status:'absent_after_terminal_fence',barrierHash:rowHash}),
  noticeFactHash:hash('afw.finite-owner-cleanup-notice-facts.v1',{status:'no_original_consent',barrierHash:rowHash})};
 const write=edit=>w.closure.set(w.own+'receipt',cleanup('Receipt',seal('Receipt',{...w.receipt,...facts,...edit})));
 write();assert.equal(interruptedAuthorizationCleanupCopies(w).length,2);
 assert.throws(()=>neverIssuedCleanupCopies(w));
 for(const k of Object.keys(facts)){write({[k]:w.receipt[k]});assert.throws(()=>interruptedAuthorizationCleanupCopies(w));}
});

test('unused expired consent requires the exact predecessor, time window and single-version chain',()=>{
 const p=expiredConsentHistory,prior=interruptedAuthorizationHistory,t=p.I0+1080001;
 assert.equal(p.commandId,7755879202);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(p.restoredId,'5e7d751f-b388-4dab-9557-8ffb2cb8803e');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.notEqual(prior.restoredId,pins.canary.deploymentId);
 assert.equal(isRestoredInstallation(p),true);
 assert.equal(isRestoredInstallation({...p}),false);
 assert.equal('receiptHash' in p,true);
 assert.equal('stateHash' in p,false);
 assert.equal(p.receiptHash,'603cf18a5d8e7016e9987b9b9ef20882c102d496df27e1314091e0e3fc31cc00');
 assert.equal(p.observedAt,1797385690405);
 assert.equal(p.operationDeadline,1797384736960);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  annotations:msg?{'workers/message':'afw-finite-initial-'+msg}:{},versions:[{version_id,percentage:100}]}));
 const version={id:p.connectionVersionId,created_on:p.connectionCreatedOn,urls:[]};
 assert.deepEqual(verifyExpiredConsentChain(rows,version,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyTimedReadChain(rows,version,t));
 assert.throws(()=>verifyExpiredConsentChain(rows,version,t-1));
 assert.throws(()=>verifyExpiredConsentChain(rows,{...version,id:prior.connectionVersionId},t));
 for(const edit of [r=>r[0].id=prior.restoredId,r=>r[1].annotations=r[0].annotations,r=>r[2].id=prior.activationId,
  r=>r[3].id=prior.baselineDeploymentId,r=>r[3].annotations={},r=>r[2].created_on=p.connectionAt,
  r=>r[0].versions[0].percentage=0,r=>r.push(r[0])]){
  const copy=structuredClone(rows);edit(copy);assert.throws(()=>verifyExpiredConsentChain(copy,version,t));
 }
});

for(const p of [expiredConsentHistory,expiredRead226,expiredRead234,unacknowledgedConsent260])test('unused expired request '+p.commandId+' needs its primary witness, exact journal and no grant or monitoring effects',async()=>{
 const scopes=['afw:project:read','afw:evidence:read'];
 const {shared,rows,actorId,enrollmentHash,person,barrier,r,c,authorizationHash,ack,auth,root,sdk,identityHash,reservationHash,send}=sealedReservation(p,scopes);
 const consent={handle_hash:authorizationHash,user_id:person.subject,kind:'authorize',project_id:person.projectId,
  client_id:person.clientId,resource:person.resource,scopes_json:JSON.stringify(scopes),expires_at:new Date(c).toISOString(),consumed_at:''};
 const row={...barrier,...consent,consents:1,grants:0,events:0,tickets:0};
 const primary=(results,proof=p)=>readSpentReservationBarrier({withSession(mode){
  assert.equal(mode,'first-primary');
  return {prepare(sql){
   assert.match(sql,/LEFT JOIN delegated_consent_sessions c ON c.handle_hash=f.authorization_hash/);
   return {bind(...args){assert.deepEqual(args,[p.I0,p.alarmAt]);return {all:async()=>({success:true,results})};}};
  }};
 }},()=>{},proof);
 const original=await primary([row]);
 assert.deepEqual(original,barrier);assert.ok(Object.isFrozen(original));
 await assert.rejects(primary([]));await assert.rejects(primary([row,row]));await assert.rejects(primary([row],{...p}));
 for(const k of ['consents','grants','events','tickets','reserved_at','fenced_at','forward_until','cleanup_until']){
  await assert.rejects(primary([{...row,[k]:row[k]+1}]));
 }
 for(const edit of [{consents:0},{handle_hash:h(8)},{consumed_at:new Date(r).toISOString()},{kind:'other'},
  {expires_at:new Date(c-1).toISOString()},{scopes_json:'["afw:project:read"]'}])await assert.rejects(primary([{...row,...edit}]));
 const linkKey='connection-authorization:'+authorizationHash;
 const link={preconnectionId:shared.preconnectionId,authorizationHash,sourceRevision:p.sourceRevision,
  subjectHash:evidence('subject',{accessRealmHash:h(6),subject:person.subject}),
  projectRef:h(8),clientId:person.clientId,resource:person.resource,issuedAt:r+50,expiresAt:c};
 const read=extra=>reservedReadCopies({proof:p,scan:async prefix=>new Map([...rows].filter(([k])=>k.startsWith(prefix))),
  archive:'test:',capsule:shared,actorId,enrollment:{recordHash:enrollmentHash},pre:{owner:{accessRealmHash:h(6)},expiresAt:c},
  material:{ownerSelection:{...person,project:{projectId:'test',revision:1}}},ticket:{projectRef:h(8)},
  activation:{receiptHash:h(7),completedAt:r-200},barrier:original,...extra});
 if(p===unacknowledgedConsent260){
  const saved=new Map(rows),copies=await read();
  assert.equal(copies.length,10);
  assert.deepEqual(new Map(copies.map(([key,,raw])=>[key,raw])),saved);
  assert.deepEqual(rows,saved);
  await assert.rejects(read({proof:{...p}}));
  await assert.rejects(read({barrier:{...original}}));
  for(const k of ['user_id','project_id','client_id','resource']){
   await assert.rejects(read({barrier:await primary([{...row,[k]:'different'}])}));
  }
  for(const [key,raw] of saved){
   rows.delete(key);await assert.rejects(read());rows.set(key,raw);
  }
  for(const key of [I+shared.preconnectionId+':consume:send',I+shared.preconnectionId+':grant:send',
   S+shared.preconnectionId+':sdk_approve:send','connection-authorization:'+h(9)]){
   rows.set(key,'foreign');await assert.rejects(read());rows.delete(key);
  }
  rows.set(linkKey,encode('AuthorizationLink',link));await assert.rejects(read());rows.delete(linkKey);
  ack('authorization',auth.recordHash,consent,r+40);await assert.rejects(read());
  rows.set(linkKey,encode('AuthorizationLink',link));await assert.rejects(read());
  return;
 }
 ack('authorization',auth.recordHash,consent,r+40);
 rows.set(linkKey,encode('AuthorizationLink',link));
 const copies=await read();
 if(p===expiredRead234){
  const saved=new Map(rows);
  sdk('sdk_approve:send','SdkSend','sdk-send',{rootHash:root.recordHash,operation:'sdk_approve',originalRequestId:u(5),
   originalRequestHash:hash('afw.finite-owner-approved-form.v1',{authorizationHash,scopes:['afw:project:read']}),
   bindingHash:authorizationHash,issuedAt:r+100,deadline:r+500});
  await assert.rejects(read());
  rows.clear();for(const [k,value] of saved)rows.set(k,value);
 }
 if(p===expiredRead226){
  const saved=new Map(rows),chosen=['afw:project:read'];
  const request=hash('afw.finite-owner-approved-form.v1',{authorizationHash,scopes:chosen});
  const approval={rootHash:root.recordHash,operation:'sdk_approve',originalRequestId:u(5),
   originalRequestHash:request,bindingHash:authorizationHash,issuedAt:r+100,deadline:r+500};
  const setApproval=v=>sdk('sdk_approve:send','SdkSend','sdk-send',v);
  setApproval({...approval,bindingHash:h(8)});await assert.rejects(read());
  setApproval({...approval,originalRequestHash:h(7)});await assert.rejects(read());
  const sent=setApproval(approval);
  assert.equal((await read()).length,13);
  const observed={sendHash:sent.recordHash,resultHash:h(9),observedAt:r+150,outcome:'resolved'};
  sdk('sdk_approve:observed','SdkObserved','sdk-observed',{...observed,observedAt:r+500});await assert.rejects(read());
  sdk('sdk_approve:observed','SdkObserved','sdk-observed',observed);
  assert.equal((await read()).length,14);
  const expected={rootHash:root.recordHash,identityHash,reservationHash,authorizationHash,grantId:u(1),
   approvedRequestHash:h(9),scopes:chosen,createdAt:new Date(r+160).toISOString(),expiresAt:new Date(c).toISOString()};
  sdk('grant','ExpectedGrant','expected-grant',{...expected,grantId:u(7)});await assert.rejects(read());
  sdk('grant','ExpectedGrant','expected-grant',expected);
  assert.equal((await read()).length,15);
  send('consume',r+170);
  const archived=await read();assert.equal(archived.length,16);
  for(const [key,,raw] of archived)assert.equal(raw,rows.get(key));
  for(const suffix of ['sdk_approve:send','sdk_approve:observed','grant']){
   const k=S+shared.preconnectionId+':'+suffix,v=rows.get(k);rows.delete(k);await assert.rejects(read());rows.set(k,v);
  }
  rows.set(I+shared.preconnectionId+':consume:ack','foreign');await assert.rejects(read());
  rows.clear();for(const [k,v] of saved)rows.set(k,v);
 }
 assert.equal(copies.length,12);assert.equal(new Set(copies.map(v=>v[1])).size,12);
 for(const [k,,raw] of copies)assert.equal(raw,rows.get(k));
 for(const [k,v] of [...rows]){rows.delete(k);await assert.rejects(read());rows.set(k,v);}
 await assert.rejects(read({barrier:{...original}}));
 await assert.rejects(read({proof:interruptedAuthorizationHistory}));
 for(const k of ['user_id','project_id','client_id','resource']){
  await assert.rejects(read({barrier:await primary([{...row,[k]:'different'}])}));
 }
 for(const k of [I+shared.preconnectionId+':grant:send',S+shared.preconnectionId+':sdk_complete:send','connection-authorization:'+h(9)]){
  rows.set(k,'foreign');await assert.rejects(read());rows.delete(k);
 }
 await assert.rejects(read({ticket:{projectRef:h(7)}}));
 for(const edit of [{subjectHash:h(9)},{authorizationHash:h(9)},{issuedAt:r+39},{expiresAt:c-1}]){
  rows.set(linkKey,encode('AuthorizationLink',{...link,...edit}));await assert.rejects(read());
 }
 rows.set(linkKey,encode('AuthorizationLink',link));
 ack('authorization',auth.recordHash,{...consent,user_id:'wrong'},r+40);await assert.rejects(read());
 ack('authorization',h(9),consent,r+40);await assert.rejects(read());
 ack('authorization',auth.recordHash,consent,auth.deadline);await assert.rejects(read());
});

test('the interrupted December 16 read needs the exact closed chain and no new authority',()=>{
 const p=interruptedReadHistory,prior=expiredConsentHistory,t=p.I0+1080001;
 assert.equal(p.commandId,7772803759);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.restoredId,'f35db5d9-a168-436e-ae59-c7e0548c8203');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.equal(p.stateHash,'d0dbb5d0b02e0e6e4d329991d71c5d40fdfeb2c8dec49c7c9c7e3b308ef44278');
 assert.equal('receiptHash' in p,false);
 assert.equal(isRestoredInstallation(p),false);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  annotations:msg?{'workers/message':'afw-finite-initial-'+msg}:{},versions:[{version_id,percentage:100}]}));
 const version={id:p.connectionVersionId,created_on:p.connectionCreatedOn,urls:[]};
 assert.deepEqual(verifyAckHistory(rows,version,t,p),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyAckHistory(rows,version,t-1,p));
 for(const foreign of [ackHistory,restoredAckHistory,prior,{...p}])assert.throws(()=>verifyAckHistory(rows,version,t,foreign));
 assert.throws(()=>verifyAckHistory(rows,{...version,urls:['unexpected']},t,p));
 for(const edit of [r=>r[0].id=prior.restoredId,r=>r[1].annotations=r[0].annotations,r=>r[2].id=prior.activationId,
  r=>r[3].id=prior.baselineDeploymentId,r=>r[3].annotations={},r=>r[2].created_on=p.connectionAt,
  r=>r[0].versions[0].percentage=0,r=>r.push(r[0])]){
  const copy=structuredClone(rows);edit(copy);assert.throws(()=>verifyAckHistory(copy,version,t,p));
 }
});

test('the two acknowledgments cannot be upgraded into receipts or moved to another plan',()=>{
 const p=interruptedReadHistory,fixture=()=>{
  const x=ackFixture(p);
  Object.assign(x.plan,{baselineVersionId:p.baselineVersionId,baselineDeploymentId:p.baselineDeploymentId});
  x.restoration=null;
  return x;
 };
 const x=fixture(),original=new Map([...x.effects,...x.closure]),copies=ackHistoryCopies(x);
 assert.equal(copies.length,6);
 assert.ok(copies.every(([key,dest,raw])=>original.get(key)===raw&&!dest.includes('receipt')));
 assert.deepEqual(new Map([...x.effects,...x.closure]),original);
 for(const edit of [v=>v.proof={...p},v=>v.restoration={receiptHash:h(6)},v=>v.plan.baselineDeploymentId=u(4),
  v=>v.restoreAck.deploymentId=u(7),v=>v.effects.set('extra:receipt','{}'),v=>v.closure.set('extra','{}'),
  v=>v.effects.delete([...v.effects.keys()][1]),v=>v.ticketUse.consumedAt=p.alarmAt]){
  const y=fixture();edit(y);assert.throws(()=>ackHistoryCopies(y));
 }
});

test('manual safety rollback 7784133464 archives one chain without implying an alarm receipt',()=>{
 const p=manualRead224,prior=inactiveRead222,t=Date.parse(p.recoveredAt)+1;
 assert.ok(Object.isFrozen(p));
 assert.equal(p.commandId,7784133464);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.restoredId,'4a0d9fef-3429-4e82-8191-44e646672e0b');
 assert.equal(p.sourceRevision,'798080f14f46bc43decd544da6b36c711268e7c7');
 assert.equal(p.connectionVersionId,'9ced5595-8c49-4e18-9fd2-2ed04276d8fb');
 assert.equal(p.alarmAt,p.I0+900000);
 assert.equal('receiptHash' in p,false);
 assert.equal(isRestoredInstallation(p),false);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'AFW manual safety rollback 7784133464 to closed 166'],
  [p.connectionId,p.connectionVersionId,p.connectionAt],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'afw-finite-initial-restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  annotations:msg?{'workers/message':msg}:{},versions:[{version_id,percentage:100}]}));
 const version={id:p.connectionVersionId,number:224,created_on:p.connectionCreatedOn,urls:[]};
 assert.deepEqual(verifyManualRead224(rows,version,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyManualRead224(rows,version,t-1));
 assert.throws(()=>verifyManualRead224(rows,version,NaN));
 for(const edit of [{number:223},{id:p.versionId},{created_on:p.createdOn},{urls:['unexpected']}]){
  assert.throws(()=>verifyManualRead224(rows,{...version,...edit},t));
 }
 for(const edit of [r=>r[0].id=prior.restoredId,r=>r[0].annotations={},r=>r[0].annotations['workers/message']='afw-finite-initial-restore-'+p.planHash,
  r=>r[1].annotations=r[0].annotations,r=>r[2].annotations={},r=>r[3].annotations={},
  r=>r[1].versions[0].version_id=p.versionId,r=>r[2].id=prior.activationId,r=>r[3].id=prior.baselineDeploymentId,
  r=>r[2].created_on=p.connectionAt,r=>r[0].versions[0].percentage=0,r=>r[0].strategy='random',
  r=>r[0].versions.push(r[1].versions[0]),r=>r.pop(),r=>r.push(r[0])]){
  const copy=structuredClone(rows);edit(copy);assert.throws(()=>verifyManualRead224(copy,version,t));
 }
});

test('226 closes an unused authorization after a manual predecessor without turning it into an alarm receipt',()=>{
 const p=expiredRead226,t=p.I0+1080001;
 assert.equal(p.commandId,7788053863);
 assert.equal(p.baselineDeploymentId,manualRead224.restoredId);
 assert.equal(p.restoredId,'d96c24ff-b347-47c9-be2f-7ab7a2ac391c');
 assert.equal(p.receiptHash,'52c177ff5aa9726339e098ab58c70683abaf8cbb4478deefbef429ca46b40aef');
 assert.equal(isExpiredConsent(p),true);assert.equal(isRestoredInstallation(p),true);
 for(const other of [manualRead224,{...p},interruptedReadHistory])assert.equal(isExpiredConsent(other),false);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'afw-finite-initial-restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [manualRead224.restoredId,p.baselineVersionId,manualRead224.recoveredAt,'AFW manual safety rollback 7784133464 to closed 166']
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  annotations:msg?{'workers/message':msg}:{},versions:[{version_id,percentage:100}]}));
 const version={id:p.connectionVersionId,created_on:p.connectionCreatedOn,number:226,urls:[]};
 assert.deepEqual(verifyExpiredRead226(rows,version,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyExpiredRead226(rows,version,t-1));
 assert.throws(()=>verifyExpiredRead226(rows,{...version,number:224},t));
 for(const edit of [v=>v[0].id=manualRead224.restoredId,v=>v[1].annotations=v[0].annotations,v=>v[2].annotations={},
  v=>v[3].annotations['workers/message']='afw-finite-initial-restore-'+manualRead224.planHash,v=>v[3].id=p.restoredId,
  v=>v[1].versions[0].percentage=0,v=>v.push(v[0])]){
  const copy=structuredClone(rows);edit(copy);assert.throws(()=>verifyExpiredRead226(copy,version,t));
 }
});

test('228 retires both ACKs only after exact recovery, with no new authority or installation receipt',()=>{
 const p=restoredAck228,prior=expiredRead226,t=p.I0+1080001;
 assert.equal(p.commandId,7806562414);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.receiptHash,'d5792ff36289583f95de28f2b30b6f5437f0a33432757c4babc18bfdfce7ea24');
 assert.equal(p.restoredId,'9be26e85-fa39-405c-8d3f-0b45c592921b');
 assert.equal(isRestoredInstallation(p),false);
 assert.equal(isExpiredConsent(p),false);
 const v={id:p.connectionVersionId,number:228,created_on:p.connectionCreatedOn,urls:[]};
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'afw-finite-initial-restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'afw-finite-initial-restore-'+prior.planHash]
 ].map(([id,version_id,created_on,message])=>({id,created_on,strategy:'percentage',annotations:message?{'workers/message':message}:{},
  versions:[{version_id,percentage:100}]}));
 assert.deepEqual(verifyAckHistory(rows,v,t,p),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyAckHistory(rows,v,t-1,p));
 assert.throws(()=>verifyAckHistory(rows,{...v,number:226},t,p));
 for(const foreign of [prior,{...p},restoredAckHistory,interruptedReadHistory]){
  assert.throws(()=>verifyAckHistory(rows,v,t,foreign));
 }
 for(const mutate of [r=>r[3].id=p.restoredId,r=>r[3].annotations={},r=>r[1].id=p.activationId,
  r=>r[0].versions[0].percentage=0,r=>r[2].created_on=p.connectionAt,r=>r.push(r[0])]){
  const r=structuredClone(rows);mutate(r);assert.throws(()=>verifyAckHistory(r,v,t,p));
 }
 const x=restoredReadFixture(p),before=new Map([...x.closure,...x.effects]),copies=ackHistoryCopies(x);
 assert.equal(copies.length,7);
 assert.deepEqual(new Map(copies.map(([key,,raw])=>[key,raw])),before);
 assert.equal(copies.filter(([,dest])=>dest.includes('receipt')).length,1);
 for(const mutate of [y=>y.restoration=null,y=>y.restoration.observedAt++,y=>y.restoration.receiptHash=prior.receiptHash,
  y=>y.plan.baselineDeploymentId=p.restoredId,y=>y.effects.set('foreign:receipt','{}'),y=>y.closure.delete(y.own+'receipt')]){
  const y=restoredReadFixture(p);mutate(y);assert.throws(()=>ackHistoryCopies(y));
 }
});

test('230 requires the restored 228 baseline and cannot be treated as an unused request',()=>{
 const p=consumedRead230,prior=restoredAck228,t=p.I0+1080001;
 assert.equal(p.commandId,7898086200);
 assert.equal(p.forward,'grant_send');
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.restoredId,'72c16ae5-af2d-4f38-8ae4-ccb109d922da');
 assert.equal(p.consumedAt,'2026-12-21T01:01:57.094Z');
 assert.ok(isRestoredInstallation(p)&&isSealedConsent(p));
 assert.equal(isExpiredConsent(p),false);
 assert.equal(isSealedConsent({...p}),false);
 const v={id:p.connectionVersionId,number:230,created_on:p.connectionCreatedOn,urls:[]};
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'afw-finite-initial-restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'afw-finite-initial-restore-'+prior.planHash]
 ].map(([id,version_id,created_on,message])=>({id,created_on,strategy:'percentage',annotations:message?{'workers/message':message}:{},
  versions:[{version_id,percentage:100}]}));
 assert.deepEqual(verifyConsumedRead230(rows,v,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyConsumedRead230(rows,v,t-1));
 assert.throws(()=>verifyConsumedRead230(rows,{...v,number:228},t));
 assert.throws(()=>verifyExpiredRead226(rows,v,t));
 for(const mutate of [r=>r[3].id=p.restoredId,r=>r[3].annotations={},r=>r[1].id=p.activationId,
  r=>r[0].versions[0].percentage=0,r=>r[2].created_on=p.connectionAt,r=>r.push(r[0])]){
  const r=structuredClone(rows);mutate(r);assert.throws(()=>verifyConsumedRead230(r,v,t));
 }
});

test('230 archives one consumed, fenced form only with the exact issuer prefix and no grant',async()=>{
 const p=consumedRead230,scopes=['afw:project:read','afw:evidence:read'],t=Date.parse(p.consumedAt);
 const {shared,rows,actorId,enrollmentHash,person,barrier,r,c,authorizationHash,ack,auth,root,sdk,identityHash,reservationHash,send,put}=sealedReservation(p,scopes);
 const consent={handle_hash:authorizationHash,user_id:person.subject,kind:'authorize',project_id:person.projectId,
  client_id:person.clientId,resource:person.resource,scopes_json:JSON.stringify(scopes),expires_at:new Date(c).toISOString(),consumed_at:''};
 const current={...consent,consumed_at:p.consumedAt};
 const row={...barrier,...current,consents:1,grants:0,events:0,tickets:0};
 const primary=(results,proof=p)=>readSpentReservationBarrier({withSession(mode){
  assert.equal(mode,'first-primary');
  return {prepare(sql){
   assert.match(sql,/LEFT JOIN delegated_consent_sessions c ON c.handle_hash=f.authorization_hash/);
   return {bind(...args){assert.deepEqual(args,[p.I0,p.alarmAt]);return {all:async()=>({success:true,results})};}};
  }};
 }},()=>{},proof);
 const original=await primary([row]);
 assert.deepEqual(original,barrier);assert.ok(Object.isFrozen(original));
 await assert.rejects(primary([]));await assert.rejects(primary([row,row]));await assert.rejects(primary([row],{...p}));
 for(const edit of [{grants:1},{events:1},{tickets:1},{consents:0},{consumed_at:''},{consumed_at:new Date(t+1).toISOString()},
  {fenced_at:c-1},{reserved_at:r-1},{expires_at:new Date(c+1).toISOString()},{scopes_json:'["afw:project:read"]'}]){
  await assert.rejects(primary([{...row,...edit}]));
 }
 ack('authorization',auth.recordHash,consent,r+40);
 rows.set('connection-authorization:'+authorizationHash,encode('AuthorizationLink',{preconnectionId:shared.preconnectionId,
  authorizationHash,sourceRevision:p.sourceRevision,subjectHash:evidence('subject',{accessRealmHash:h(6),subject:person.subject}),
  projectRef:h(8),clientId:person.clientId,resource:person.resource,issuedAt:r+50,expiresAt:c}));
 const chosen=['afw:project:read'],request=hash('afw.finite-owner-approved-form.v1',{authorizationHash,scopes:chosen});
 const sent=sdk('sdk_approve:send','SdkSend','sdk-send',{rootHash:root.recordHash,operation:'sdk_approve',originalRequestId:u(5),
  originalRequestHash:request,bindingHash:authorizationHash,issuedAt:t-100,deadline:t+500});
 sdk('sdk_approve:observed','SdkObserved','sdk-observed',{sendHash:sent.recordHash,resultHash:h(9),observedAt:t-50,outcome:'resolved'});
 const expected={rootHash:root.recordHash,identityHash,reservationHash,authorizationHash,grantId:u(1),
  approvedRequestHash:h(9),scopes:chosen,createdAt:p.consumedAt,expiresAt:new Date(c).toISOString()};
 const setGrant=v=>sdk('grant','ExpectedGrant','expected-grant',v);
 setGrant(expected);
 const consumed=send('consume',t+10);
 ack('consume',consumed.recordHash,current,t+20);
 const grant={identityHash,reservationHash,operation:'grant',requestId:null,issuedAt:t+30,deadline:consumed.deadline,
  requestHash:hash('afw.finite-owner-issuer-request.v1',{identityHash,operation:'grant'})};
 put('grant:send','Send',grant);
 const read=extra=>reservedReadCopies({proof:p,scan:async prefix=>new Map([...rows].filter(([k])=>k.startsWith(prefix))),
  archive:'test:',capsule:shared,actorId,enrollment:{recordHash:enrollmentHash},pre:{owner:{accessRealmHash:h(6)},expiresAt:c},
  material:{ownerSelection:{...person,project:{projectId:'test',revision:1}}},ticket:{projectRef:h(8)},
  activation:{receiptHash:h(7),completedAt:r-200},barrier:original,...extra});
 const before=new Map(rows),copies=await read();
 assert.deepEqual(rows,before);
 assert.equal(copies.length,18);
 assert.equal(new Set(copies.map(([,key])=>key)).size,rows.size);
 assert.deepEqual(new Map(copies.map(([key,,raw])=>[key,raw])),before);
 await assert.rejects(read({proof:expiredRead226}));
 await assert.rejects(read({barrier:{...original}}));
 for(const k of ['user_id','project_id','client_id','resource']){
  await assert.rejects(read({barrier:await primary([{...row,[k]:'other'}])}));
 }
 for(const [key,v] of before){rows.delete(key);await assert.rejects(read());rows.set(key,v);}
 for(const suffix of ['grant:ack','revoke_grant:send','unknown']){
  const k=I+shared.preconnectionId+':'+suffix;rows.set(k,'unexpected');await assert.rejects(read());rows.delete(k);
 }
 setGrant({...expected,createdAt:new Date(t-1).toISOString()});await assert.rejects(read());setGrant(expected);
 ack('authorization',auth.recordHash,current,r+40);await assert.rejects(read());ack('authorization',auth.recordHash,consent,r+40);
 ack('consume',consumed.recordHash,consent,t+20);await assert.rejects(read());
 ack('consume',consumed.recordHash,current,consumed.deadline);await assert.rejects(read());
 ack('consume',consumed.recordHash,current,t+20);
 for(const change of [{deadline:grant.deadline+1},{issuedAt:t+19},{requestHash:h(2)},{identityHash:h(9)}]){
  put('grant:send','Send',{...grant,...change});await assert.rejects(read());
 }
 put('grant:send','Send',grant);
 assert.equal((await read()).length,copies.length);
});

test('260 accepts only the exact restored pair after 258 and a separate window',()=>{
 const p=unacknowledgedConsent260,prior=installedRead258,t=p.I0+1080001;
 assert.equal(p.commandId,8189551883);
 assert.equal(p.receiptHash,'247ae72edb751a50f1e8fd37fd8cf890e34fcdd5a1371238c115476fd52abdc4');
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.restoredId,'669b7e09-8507-466e-bbc0-3b87e7a9483a');
 assert.notEqual(p.restoredId,prior.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(isExpiredConsent(p),false);
 assert.equal(isSealedConsent(p),true);
 assert.equal(isRestoredInstallation(p),true);
 assert.equal(isSealedConsent({...p}),false);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'afw-finite-initial-restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [prior.restoredId,p.baselineVersionId,prior.recoveredAt,'afw-finite-initial-restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  annotations:msg?{'workers/message':msg}:{},versions:[{version_id,percentage:100}]}));
 const version={id:p.connectionVersionId,created_on:p.connectionCreatedOn,number:260,urls:[]};
 assert.deepEqual(verifyUnacknowledgedConsent260(rows,version,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyUnacknowledgedConsent260(rows,version,t-1));
 for(const edit of [{number:259},{id:p.versionId},{urls:['preview']},{created_on:p.createdOn}])
  assert.throws(()=>verifyUnacknowledgedConsent260(rows,{...version,...edit},t));
 for(const mutate of [r=>r[0].id=prior.restoredId,r=>r[0].annotations={},r=>r[1].annotations=r[0].annotations,
  r=>r[2].annotations={},r=>r[3].annotations=r[0].annotations,r=>r[3].id=p.restoredId,
  r=>r[1].versions[0].percentage=99,r=>r.push(r[0])]){
  const copy=structuredClone(rows);mutate(copy);assert.throws(()=>verifyUnacknowledgedConsent260(copy,version,t));
 }
});

test('262 accepts only the exact restored pair after 260 and a separate window',()=>{
 const p=exchangedRead262,prior=unacknowledgedConsent260,t=p.I0+1080001;
 assert.equal(p.commandId,8196975937);
 assert.equal(p.receiptHash,'447e47109aca99472e4a0d737ca2c513b53829cca66a9e870eab1b64694978d1');
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.restoredId,'1c8c5a92-a10b-4703-b49c-29d95b54fb37');
 assert.notEqual(p.restoredId,prior.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(isExpiredConsent(p),false);
 assert.equal(isSealedConsent(p),true);
 assert.equal(isRestoredInstallation(p),true);
 assert.equal(isSealedConsent({...p}),false);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'afw-finite-initial-restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [prior.restoredId,p.baselineVersionId,prior.recoveredAt,'afw-finite-initial-restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  annotations:msg?{'workers/message':msg}:{},versions:[{version_id,percentage:100}]}));
 const version={id:p.connectionVersionId,created_on:p.connectionCreatedOn,number:262,urls:[]};
 assert.deepEqual(verifyExchangedRead262(rows,version,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyExchangedRead262(rows,version,t-1));
 for(const edit of [{number:261},{id:p.versionId},{urls:['preview']},{created_on:p.createdOn}])
  assert.throws(()=>verifyExchangedRead262(rows,{...version,...edit},t));
 for(const mutate of [r=>r[0].id=prior.restoredId,r=>r[0].annotations={},r=>r[1].annotations=r[0].annotations,
  r=>r[2].annotations={},r=>r[3].annotations=r[0].annotations,r=>r[3].id=p.restoredId,
  r=>r[1].versions[0].percentage=99,r=>r.push(r[0])]){
  const copy=structuredClone(rows);mutate(copy);assert.throws(()=>verifyExchangedRead262(copy,version,t));
 }
});

test('265 accepts only the exact restored pair after 263 and a separate window',()=>{
 const p=exchangedRead265,prior=expiredForm263,t=p.I0+1080001;
 assert.equal(p.commandId,8231092516);
 assert.equal(p.receiptHash,'ce6fc297ec327538ca61d5264c2f1e4c1cfd63127bdef78ba3d8f96ab9c70a87');
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.restoredId,'eb0592fa-1b43-4e66-a2d7-cc456e7e0c69');
 assert.notEqual(p.restoredId,prior.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(isExpiredConsent(p),false);
 assert.ok(isExchangedRead(p)&&isExchangedRead(exchangedRead262));
 for(const other of [{...p},prior,null,undefined,{commandId:p.commandId}])assert.equal(isExchangedRead(other),false);
 assert.equal(isSealedConsent(p),true);
 assert.equal(isRestoredInstallation(p),true);
 assert.equal(isSealedConsent({...p}),false);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'afw-finite-initial-restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [prior.restoredId,p.baselineVersionId,prior.recoveredAt,'afw-finite-initial-restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  annotations:msg?{'workers/message':msg}:{},versions:[{version_id,percentage:100}]}));
 const version={id:p.connectionVersionId,created_on:p.connectionCreatedOn,number:265,urls:[]};
 assert.deepEqual(verifyExchangedRead265(rows,version,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyExchangedRead265(rows,version,t-1));
 for(const edit of [{number:264},{number:262},{id:p.versionId},{urls:['preview']},{created_on:p.createdOn}])
  assert.throws(()=>verifyExchangedRead265(rows,{...version,...edit},t));
 for(const mutate of [r=>r[0].id=prior.restoredId,r=>r[0].annotations={},r=>r[1].annotations=r[0].annotations,
  r=>r[2].annotations={},r=>r[3].annotations=r[0].annotations,r=>r[3].id=p.restoredId,
  r=>r[1].versions[0].percentage=99,r=>r.push(r[0])]){
  const copy=structuredClone(rows);mutate(copy);assert.throws(()=>verifyExchangedRead265(copy,version,t));
 }
});

test('272 accepts only the exact restored pair after 270 and a separate window',()=>{
 const p=exchangedRead272,prior={"restoredId":"3e8cac40-d5dc-44a1-a9cb-0934fa8a0c38","recoveredAt":"2026-12-31T01:05:32.765904Z","planHash":"110638ba87a30671c4e5b7935a2dabbd76bef6a063bf829c826cf1db1f3c1c51"},t=p.I0+1080001;
 assert.equal(p.commandId,8258476365);
 assert.equal(p.receiptHash,'ac47130d1071d4aa2ca1622995c0e220b4cae91df364db921526941f5b1a6ba5');
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.restoredId,'1cb2f741-4021-4f6a-aa33-4164a19255e2');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.notEqual(p.restoredId,prior.restoredId);
 assert.equal(p.baselineVersionId,pins.canary.id);
 assert.equal(isExpiredConsent(p),false);
 assert.ok(isExchangedRead(p)&&isExchangedRead(exchangedRead262)&&isExchangedRead(exchangedRead265));
 for(const other of [{...p},prior,null,undefined,{commandId:p.commandId}])assert.equal(isExchangedRead(other),false);
 assert.equal(isSealedConsent(p),true);
 assert.equal(isRestoredInstallation(p),true);
 assert.equal(isSealedConsent({...p}),false);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'afw-finite-initial-restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [prior.restoredId,p.baselineVersionId,prior.recoveredAt,'afw-finite-initial-restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  annotations:msg?{'workers/message':msg}:{},versions:[{version_id,percentage:100}]}));
 const version={id:p.connectionVersionId,created_on:p.connectionCreatedOn,number:272,urls:[]};
 assert.deepEqual(verifyExchangedRead272(rows,version,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyExchangedRead272(rows,version,t-1));
 for(const edit of [{number:271},{number:265},{number:262},{id:p.versionId},{urls:['preview']},{created_on:p.createdOn}])
  assert.throws(()=>verifyExchangedRead272(rows,{...version,...edit},t));
 for(const mutate of [r=>r[0].id=prior.restoredId,r=>r[0].annotations={},r=>r[1].annotations=r[0].annotations,
  r=>r[3].id=exchangedRead265.restoredId,r=>r[3].created_on=exchangedRead265.recoveredAt,
  r=>r[2].annotations={},r=>r[3].annotations=r[0].annotations,r=>r[3].id=p.restoredId,
  r=>r[1].versions[0].percentage=99,r=>r.push(r[0])]){
  const copy=structuredClone(rows);mutate(copy);assert.throws(()=>verifyExchangedRead272(copy,version,t));
 }
});

test('234 accepts only the exact restored pair after 232 and a separate window',()=>{
 const p=expiredRead234,prior=expiredForm232,t=p.I0+1080001;
 assert.equal(p.commandId,7915722380);
 assert.equal(p.receiptHash,'7a1543d375704dc11e8b917107469b13ed64b1e849d6e4ef6290f332b1180055');
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.restoredId,'ca56d9b4-6a5b-4a16-ab5c-85eb62f016a2');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(isExpiredConsent(p),true);
 assert.equal(isSealedConsent(p),true);
 assert.equal(isRestoredInstallation(p),true);
 assert.equal(isExpiredConsent({...p}),false);
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'afw-finite-initial-restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [prior.restoredId,p.baselineVersionId,prior.recoveredAt,'afw-finite-initial-restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  annotations:msg?{'workers/message':msg}:{},versions:[{version_id,percentage:100}]}));
 const version={id:p.connectionVersionId,created_on:p.connectionCreatedOn,number:234,urls:[]};
 assert.deepEqual(verifyExpiredRead234(rows,version,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyExpiredRead234(rows,version,t-1));
 for(const edit of [{number:233},{id:p.versionId},{urls:['preview']},{created_on:p.createdOn}])
  assert.throws(()=>verifyExpiredRead234(rows,{...version,...edit},t));
 for(const mutate of [r=>r[0].id=prior.restoredId,r=>r[0].annotations={},r=>r[1].annotations=r[0].annotations,
  r=>r[2].annotations={},r=>r[3].annotations=r[0].annotations,r=>r[3].id=p.restoredId,
  r=>r[1].versions[0].percentage=99,r=>r.push(r[0])]){
  const copy=structuredClone(rows);mutate(copy);assert.throws(()=>verifyExpiredRead234(copy,version,t));
 }
});

test('236 has an upload ACK only and requires the exact 234 → 235 → 166 deployment history',()=>{
 const p=inactiveUpload236,prior=expiredRead234,before=p.I0+1080001;
 assert.equal(p.commandId,7920732381);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.restoredId,'c05cbadf-3b29-436c-bd3a-f12e5522a74f');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.equal(p.connectionId,undefined);
 const initial={id:p.versionId,number:235,created_on:p.createdOn,urls:[]};
 const uploaded={id:p.inactiveVersionId,number:236,created_on:p.inactiveCreatedOn,urls:[]};
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  versions:[{version_id,percentage:100}],annotations:{'workers/message':'afw-finite-initial-'+msg}}));
 const verify=(r,a,b,t)=>verifyInactiveUpload236(r,a,b,t);
 assert.deepEqual(verify(rows,initial,uploaded,before),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyUnacknowledgedRead(rows,uploaded,before,p));
 assert.throws(()=>verify(rows,initial,uploaded,before-1));
 assert.throws(()=>verify(rows.slice(0,2),initial,uploaded,before));
 for(const patch of [{id:'other'},{number:99},{created_on:p.endedAt},{urls:['preview']}]){
  assert.throws(()=>verify(rows,{...initial,...patch},uploaded,before));
  assert.throws(()=>verify(rows,initial,{...uploaded,...patch},before));
 }
 for(const idx of [0,1,2])for(const mutate of [d=>d.id='foreign',d=>d.created_on=p.endedAt,
  d=>d.versions[0].version_id=p.inactiveVersionId,d=>d.versions[0].percentage=99,d=>d.annotations={},
  d=>d.versions.push({version_id:p.inactiveVersionId,percentage:1})]){
  const copy=structuredClone(rows);mutate(copy[idx]);assert.throws(()=>verify(copy,initial,uploaded,before));
 }
 const bad=witness();bad.effects.set('afw.finite-policy-effect.v1:activation:send','unexpected');
 assert.throws(()=>retiredUploadCopies(bad));
});

test('custody 51351314138 pins the unserved 239 to 237 → 238 → 166 and rejects mixed histories',()=>{
 const p=inactiveUpload239,prior=expiredForm237,before=p.I0+1080001;
 assert.equal(p.commandId,7992852425);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.restoredId,'6e47b079-cd88-4554-af43-f818ad477600');
 assert.equal(inactiveUploadFor(p.commandId),p);
 assert.equal(inactiveUploadFor(inactiveUpload236.commandId),inactiveUpload236);
 for(const id of [undefined,prior.commandId,String(p.commandId),p.commandId+1])assert.equal(inactiveUploadFor(id),null);
 assert.equal(p.connectionId,undefined);
 const initial={id:p.versionId,number:238,created_on:p.createdOn,urls:[]};
 const uploaded={id:p.inactiveVersionId,number:239,created_on:p.inactiveCreatedOn,urls:[]};
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',
  versions:[{version_id,percentage:100}],annotations:{'workers/message':'afw-finite-initial-'+msg}}));
 const verify=(r,a,b,t)=>verifyInactiveUpload(r,a,b,t,p);
 for(const pin of [null,undefined,{...p},inactiveUpload236,prior]){
  assert.throws(()=>verifyInactiveUpload(rows,initial,uploaded,before,pin));
 }
 assert.throws(()=>verifyInactiveUpload236(rows,initial,uploaded,before));
 assert.deepEqual(verify(rows,initial,uploaded,before),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyUnacknowledgedRead(rows,uploaded,before,p));
 assert.throws(()=>verify(rows,initial,uploaded,before-1));
 assert.throws(()=>verify(rows.slice(0,2),initial,uploaded,before));
 for(const patch of [{id:'other'},{number:99},{created_on:p.endedAt},{urls:['preview']}]){
  assert.throws(()=>verify(rows,{...initial,...patch},uploaded,before));
  assert.throws(()=>verify(rows,initial,{...uploaded,...patch},before));
 }
 for(const idx of [0,1,2])for(const mutate of [d=>d.id='foreign',d=>d.created_on=p.endedAt,
  d=>d.versions[0].version_id=p.inactiveVersionId,d=>d.versions[0].percentage=99,d=>d.annotations={},
  d=>d.versions.push({version_id:p.inactiveVersionId,percentage:1})]){
  const copy=structuredClone(rows);mutate(copy[idx]);assert.throws(()=>verify(copy,initial,uploaded,before));
 }
});

test('custody 50943930308 links 237 to the restoration of 235 without serving 236',()=>{
 const p=expiredForm237,before=p.I0+1080001,previous=inactiveUpload236;
 assert.equal(p.commandId,7930560701);
 assert.equal(p.sourceRevision,'06135c3786bba1085b5f0b42ce895277e354b78e');
 assert.equal(p.baselineDeploymentId,previous.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(p.restoredId,'d7151088-0b82-452f-aa69-2cbb3caccd72');
 assert.equal(p.receiptHash,'b70ab86010fbebe351cc88a097a9e5db71f77c56e115132904547109249df955');
 assert.equal(p.operationDeadline,Date.parse('2026-12-21T23:40:56.712Z')+30000);
 assert.equal(p.alarmAt,p.I0+900000);
 assert.notEqual(p.versionId,previous.inactiveVersionId);
 assert.equal(Object.isFrozen(p),true);
 // Independent Cloudflare deployment order, not derived from the proof under test.
 const rows=[
  ["d7151088-0b82-452f-aa69-2cbb3caccd72","2607abae-cec3-4e35-89eb-8b8572262b54","2026-12-21T23:56:01.057194Z","afw-finite-initial-restore-416984060e1449c2abaf350348921e2d8f6c297dcfdf1508b635490922beaec8"],
  ["47feb593-c8f9-45ce-b45d-010c2a509119","c83885d2-882b-4745-9b63-d451420b791d","2026-12-21T23:41:15.280571Z","afw-finite-initial-activate-416984060e1449c2abaf350348921e2d8f6c297dcfdf1508b635490922beaec8"],
  ["c05cbadf-3b29-436c-bd3a-f12e5522a74f","2607abae-cec3-4e35-89eb-8b8572262b54","2026-12-21T17:44:12.28168Z","afw-finite-initial-restore-d438be9217e1f0f81a4268a34cf03c3a7385786532a963fda0991b2b009575b6"]
 ].map(([id,version_id,created_on,message])=>({id,created_on,strategy:'percentage',
  versions:[{version_id,percentage:100}],annotations:{'workers/message':message}}));
 assert.deepEqual(verifyExpiredFormChain(rows,before,p),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 for(const other of [expiredForm232,expiredRead234,previous,{...p},null])assert.throws(()=>verifyExpiredFormChain(rows,before,other));
 for(const early of [p.observedAt,before-1,NaN])assert.throws(()=>verifyExpiredFormChain(rows,early,p));
 for(const mutate of [r=>r.shift(),r=>r.reverse(),r=>r.push(r[0]),r=>r[0].id=previous.restoredId,
  r=>r[1].versions[0].version_id=previous.inactiveVersionId,r=>r[1].created_on=p.createdOn,
  r=>r[2].id=expiredRead234.restoredId,r=>r[2].annotations={},r=>r[0].versions[0].percentage=99,
  r=>r[1].versions.push(r[0].versions[0]),r=>r[0].annotations=r[1].annotations]){
  const copy=structuredClone(rows);mutate(copy);assert.throws(()=>verifyExpiredFormChain(copy,before,p));
 }
});

test('closed observation 51437637413 links the unused form on 240 only to the observed restoration after 239',()=>{
 const p=expiredForm240,previous=inactiveUpload239,before=p.I0+1080001;
 assert.equal(Object.isFrozen(p),true);
 assert.equal(p.commandId,8007401242);
 assert.equal(p.sourceRevision,'4a10218b3a49d3724bac6a4e67e97073f4f1c228');
 assert.equal(p.entryHash,'0b332d62e4b6f5b81614b483911bf71e2d5c1ddc3c6efdbbade563657d929e49');
 assert.equal(p.operationDeadline,1798057141745);
 assert.equal(p.receiptHash,'273d010a87ad006efa445bac8760ebb28898b8489f2bbff9fabca5ef7fbd25d6');
 assert.equal(p.baselineDeploymentId,previous.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.notEqual(p.versionId,previous.inactiveVersionId);
 assert.equal(p.alarmAt,p.I0+900000);
 // Primary Cloudflare chronology checked independently of the custody output.
 const rows=[
  ["b8f2a0c0-d4cb-44b3-943b-6f08be9e01bc","2607abae-cec3-4e35-89eb-8b8572262b54","2026-12-23T20:33:35.977678Z","afw-finite-initial-restore-f20d85bb8254970d8d273098b6f3ae94263f23da986767c10f30d26f31048776"],
  ["29b3ff9d-041b-4c2b-8eea-f4c209abddac","ab06f4b4-479f-43ce-aba9-26b3e4797e1f","2026-12-23T20:18:49.665311Z","afw-finite-initial-activate-f20d85bb8254970d8d273098b6f3ae94263f23da986767c10f30d26f31048776"],
  ["6e47b079-cd88-4554-af43-f818ad477600","2607abae-cec3-4e35-89eb-8b8572262b54","2026-12-23T12:53:24.696128Z","afw-finite-initial-restore-c215c9e4d659d003396fa4ac5e91ee9deecd1c5cfe4ff955401afaa80234ea1a"]
 ].map(([id,version_id,created_on,message])=>({id,created_on,strategy:'percentage',
  versions:[{version_id,percentage:100}],annotations:{'workers/message':message}}));
 assert.deepEqual(verifyExpiredFormChain(rows,before,p),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 for(const proof of [previous,expiredForm237,expiredForm232,{...p},null])assert.throws(()=>verifyExpiredFormChain(rows,before,proof));
 for(const t of [p.observedAt,before-1,NaN])assert.throws(()=>verifyExpiredFormChain(rows,t,p));
 for(const edit of [r=>r.shift(),r=>r.reverse(),r=>r.push(r[0]),r=>r[0].id=previous.restoredId,
  r=>r[1].versions[0].version_id=previous.inactiveVersionId,r=>r[1].created_on=p.createdOn,
  r=>r[2].id=expiredForm237.restoredId,r=>r[2].annotations={},r=>r[0].versions[0].percentage=99,
  r=>r[1].versions.push(r[0].versions[0]),r=>r[0].annotations=r[1].annotations]){
  const copy=structuredClone(rows);edit(copy);assert.throws(()=>verifyExpiredFormChain(copy,before,p));
 }
});

test('closed observation 51461948781 binds spent form 241 to 240, without admitting a replay',()=>{
 const p=spentForm241,before=p.I0+1080001;
 assert(Object.isFrozen(p));
 assert.equal(p.commandId,8010554878);
 assert.equal(p.entryHash,'e4313db09dc28573fa9aa782b310f770fbc1dc10d9257c46482d441c0246a494');
 assert.equal(p.sourceRevision,'56bb846b86579a3287f814c50f32efb40c3ec192');
 assert.equal(p.operationDeadline,1798063422698);
 assert.equal(p.receiptHash,'457a52453c88feffa1afe766193cfd9597cf7f699bc097ca085a843cddea2611');
 assert.equal(p.baselineDeploymentId,expiredForm240.restoredId);
 assert.notEqual(p.restoredId,expiredForm240.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.notEqual(p.versionId,expiredForm240.versionId);
 const rows=[
  ["7040d619-f37a-4957-8ab9-d7ad73ee5d5c","2607abae-cec3-4e35-89eb-8b8572262b54","2026-12-23T22:18:17.513749Z","afw-finite-initial-restore-2217910d71b8b86f53ded5f301e06267ab3202d0535a4757529674332e99490f"],
  ["f07a9227-9c1e-4de1-b108-30881ecfaa30","2cd2e7ad-b715-4e2f-9179-4529b717f79c","2026-12-23T22:03:29.397966Z","afw-finite-initial-activate-2217910d71b8b86f53ded5f301e06267ab3202d0535a4757529674332e99490f"],
  ["b8f2a0c0-d4cb-44b3-943b-6f08be9e01bc","2607abae-cec3-4e35-89eb-8b8572262b54","2026-12-23T20:33:35.977678Z","afw-finite-initial-restore-f20d85bb8254970d8d273098b6f3ae94263f23da986767c10f30d26f31048776"]
 ].map(([id,version_id,created_on,message])=>({id,created_on,strategy:'percentage',
  versions:[{version_id,percentage:100}],annotations:{'workers/message':message}}));
 assert.deepEqual(verifyExpiredFormChain(rows,before,p),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 for(const proof of [expiredForm240,expiredForm237,{...p},null])assert.throws(()=>verifyExpiredFormChain(rows,before,proof));
 for(const t of [p.observedAt,before-1,NaN])assert.throws(()=>verifyExpiredFormChain(rows,t,p));
 for(const edit of [r=>r.shift(),r=>r.reverse(),r=>r.push(r[0]),r=>r[0].id=expiredForm240.restoredId,
  r=>r[1].versions[0].version_id=expiredForm240.versionId,r=>r[1].created_on=p.createdOn,
  r=>r[2].id=expiredForm237.restoredId,r=>r[2].annotations={},r=>r[0].versions[0].percentage=99,
  r=>r[1].versions.push(r[0].versions[0]),r=>r[0].annotations=r[1].annotations]){
  const copy=structuredClone(rows);edit(copy);assert.throws(()=>verifyExpiredFormChain(copy,before,p));
 }
});

test('243 retires both ACKs only after exact recovery, with no new authority or installation receipt',()=>{
 const p=restoredAck243,prior=spentForm241,t=p.I0+1080001;
 assert.equal(p.commandId,8033286930);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.receiptHash,'c9ba46ff961bdf27dac40bcd07124a278074da4cdd25a6939fab726fd5411a2a');
 assert.equal(p.restoredId,'d4cb0925-2a55-46d1-ac77-924a15c8211d');
 assert.equal(isRestoredInstallation(p),false);
 assert.equal(isExpiredConsent(p),false);
 const v={id:p.connectionVersionId,number:243,created_on:p.connectionCreatedOn,urls:[]};
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'afw-finite-initial-restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'afw-finite-initial-restore-'+prior.planHash]
 ].map(([id,version_id,created_on,message])=>({id,created_on,strategy:'percentage',annotations:message?{'workers/message':message}:{},
  versions:[{version_id,percentage:100}]}));
 assert.deepEqual(verifyAckHistory(rows,v,t,p),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyAckHistory(rows,v,t-1,p));
 assert.throws(()=>verifyAckHistory(rows,{...v,number:242},t,p));
 for(const foreign of [prior,{...p},restoredAck228,restoredAckHistory,interruptedReadHistory]){
  assert.throws(()=>verifyAckHistory(rows,v,t,foreign));
 }
 for(const mutate of [r=>r[3].id=p.restoredId,r=>r[3].annotations={},r=>r[1].id=p.activationId,
  r=>r[0].versions[0].percentage=0,r=>r[2].created_on=p.connectionAt,r=>r.push(r[0])]){
  const r=structuredClone(rows);mutate(r);assert.throws(()=>verifyAckHistory(r,v,t,p));
 }
 const x=restoredReadFixture(p),before=new Map([...x.closure,...x.effects]),copies=ackHistoryCopies(x);
 assert.equal(copies.length,7);
 assert.deepEqual(new Map(copies.map(([key,,raw])=>[key,raw])),before);
 assert.equal(copies.filter(([,dest])=>dest.includes('receipt')).length,1);
 assert.ok(x.restoreAck.acknowledgedAt>=p.alarmAt&&x.restoreAck.acknowledgedAt<=x.receipt.observedAt&&x.receipt.observedAt<p.observedAt);
 for(const mutate of [y=>y.restoration=null,y=>y.restoration.observedAt++,y=>y.restoration.receiptHash=prior.receiptHash,
  y=>y.restoreAck.acknowledgedAt=y.receipt.observedAt+1,
  y=>y.closure.set(y.own+'receipt',cleanup('Receipt',seal('Receipt',{...y.receipt,observedAt:p.observedAt+1}))),
  y=>y.plan.baselineDeploymentId=p.restoredId,y=>y.effects.set('foreign:receipt','{}'),y=>y.closure.delete(y.own+'receipt')]){
  const y=restoredReadFixture(p);mutate(y);assert.throws(()=>ackHistoryCopies(y));
 }
});

for(const [number,p,prior,verify,command] of [
 [245,installedRead245,restoredAck243,verifyInstalledRead245,8036942734],
 [250,installedRead250,expiredForm248,verifyInstalledRead250,8131787692],
 [252,installedRead252,installedRead250,verifyInstalledRead252,8151753259],
 [274,installedRead274,exchangedRead272,verifyInstalledRead274,8261735481],
 [258,installedRead258,inactiveUpload256,verifyInstalledRead258,8165805529]
])test(number+' requires the observed installation and the entire closed predecessor chain',()=>{
 const t=p.I0+1080001;
 assert.equal(p.commandId,command);
 assert.ok(Object.isFrozen(p));
 assert.throws(()=>approvedReadRecovery({...p,entryHash:prior.entryHash}));
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.baselineVersionId,prior.baselineVersionId);
 assert.notEqual(p.entryHash,prior.entryHash);
 assert.notEqual(p.receiptHash,prior.receiptHash);
 assert.equal(isRestoredInstallation(p),true);
 assert.equal(isRestoredInstallation({...p}),false);
 assert.equal(isExpiredConsent(p),false);
 const v={id:p.connectionVersionId,number,created_on:p.connectionCreatedOn,urls:[]};
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'afw-finite-initial-restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'afw-finite-initial-restore-'+prior.planHash]
 ].map(([id,version_id,created_on,message])=>({id,created_on,strategy:'percentage',annotations:message?{'workers/message':message}:{},
  versions:[{version_id,percentage:100}]}));
 assert.deepEqual(verify(rows,v,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verify(rows,v,t-1));
 for(const patch of [{number:number-1},{number:number+1},{id:(prior.connectionVersionId??prior.versionId)},{created_on:p.createdOn},{urls:['unexpected']}]){
  assert.throws(()=>verify(rows,{...v,...patch},t));
 }
 for(const edit of [r=>r[0].id=prior.restoredId,r=>r[0].created_on=p.connectionAt,r=>r[0].versions[0].percentage=0,
  r=>r[1].id=p.activationId,r=>r[1].versions[0].version_id=(prior.connectionVersionId??prior.versionId),r=>r[1].annotations=r[0].annotations,
  r=>r[2].annotations={},r=>r[3].id=prior.baselineDeploymentId,r=>r[3].annotations={},
  r=>r[3].versions.push(r[3].versions[0]),r=>r.pop(),r=>r.reverse()]){
  const changed=structuredClone(rows);edit(changed);assert.throws(()=>verify(changed,v,t));
 }
});

test('247 binds the closed deployment to its exact predecessor and restoration',()=>{
 const p=revokedRead247,prior=installedRead245,t=p.I0+1080001;
 assert.equal(p.commandId,8042075488);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 assert.equal(p.baselineVersionId,prior.baselineVersionId);
 assert.notEqual(p.entryHash,prior.entryHash);
 assert.equal(p.forward,'complete_observed');assert.equal(Object.hasOwn(p,'receiptHash'),false);
 assert.equal(isRestoredInstallation(p),false);
 assert.equal(isRestoredInstallation({...p}),false);
 assert.equal(isExpiredConsent(p),false);
 const v={id:p.connectionVersionId,number:247,created_on:p.connectionCreatedOn,urls:[]};
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'afw-finite-initial-restore-'+p.planHash],
  [p.connectionId,p.connectionVersionId,p.connectionAt,null],
  [p.activationId,p.versionId,p.activationAt,'afw-finite-initial-activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'afw-finite-initial-restore-'+prior.planHash]
 ].map(([id,version_id,created_on,message])=>({id,created_on,strategy:'percentage',annotations:message?{'workers/message':message}:{},
  versions:[{version_id,percentage:100}]}));
 assert.deepEqual(verifyRevokedRead247(rows,v,t),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 assert.throws(()=>verifyRevokedRead247(rows,v,t-1));
 for(const patch of [{number:246},{number:248},{id:prior.connectionVersionId},{created_on:p.createdOn},{urls:['unexpected']}]){
  assert.throws(()=>verifyRevokedRead247(rows,{...v,...patch},t));
 }
 for(const edit of [r=>r[0].id=prior.restoredId,r=>r[0].created_on=p.connectionAt,r=>r[0].versions[0].percentage=0,
  r=>r[1].id=p.activationId,r=>r[1].versions[0].version_id=prior.connectionVersionId,r=>r[1].annotations=r[0].annotations,
  r=>r[2].annotations={},r=>r[3].id=prior.baselineDeploymentId,r=>r[3].annotations={},
  r=>r[3].versions.push(r[3].versions[0]),r=>r.pop(),r=>r.reverse()]){
  const changed=structuredClone(rows);edit(changed);assert.throws(()=>verifyRevokedRead247(changed,v,t));
 }
});

test('the 8042075488 installation cannot supply a missing alarm receipt or accept another deployment',()=>{
 const p=revokedRead247;
 const body=JSON.stringify({strategy:'percentage',versions:[{version_id:p.baselineVersionId,percentage:100}],
  annotations:{'workers/message':'afw-finite-initial-restore-'+p.planHash}});
 const issuedAt=Date.parse(p.recoveredAt)-1000;
 const send=initialCleanup('RestoreSend',{issuedAt,deadline:issuedAt+5000,planHash:p.planHash,
  activationCompletionHash:h(2),annotation:'afw-finite-initial-restore-'+p.planHash,
  bodyHash:createHash('sha256').update(body).digest('hex')});
 const ack=initialCleanup('RestoreAck',{deploymentId:p.restoredId,sendHash:send.recordHash,
  planHash:p.planHash,acknowledgedAt:issuedAt+1500});
 const identity=seal('Identity',{purpose:'afw.finite-owner-cleanup-identity.v1',planHash:p.planHash,
  capsuleHash:p.capsuleHash,enrollmentHash:h(5),preconnectionId:h(6),actorId:h(7),sourceRevision:p.sourceRevision,
  qaVersionId:p.qaVersionId,I0:p.I0,C0:p.alarmAt,C1:p.I0+1080000});
 const x={proof:p,restoreSend:send,restoreAck:ack,restoration:null,
  closure:new Map([[owner+identity.preconnectionId+':identity',cleanup('Identity',identity)]])};
 assert.doesNotThrow(()=>verifyPreparedReadAck(x));
 for(const change of [{proof:{...p}},{restoration:{}},{closure:new Map()},
  {closure:new Map([['identity',1],['grant',1]])},{restoreSend:{...send,bodyHash:h(5)}},
  {restoreSend:{...send,issuedAt:p.alarmAt-1}},{restoreAck:{...ack,sendHash:h(4)}},
  {restoreAck:{...ack,acknowledgedAt:send.deadline}},{restoreAck:{...ack,deploymentId:p.baselineDeploymentId}}]){
  assert.throws(()=>verifyPreparedReadAck({...x,...change}));
 }
});

function empty247(calls=[]){return {AFW_FINITE_OWNER_OAUTH_KV:{list:async q=>{calls.push(q);return {keys:[],list_complete:true};}}};}

test('247 needs the same primary read-only grant, revoked and never exchanged',async()=>{
 const p=revokedRead247;
 assert.equal(isSealedConsent(p),true);
 assert.equal(isSealedConsent({...p}),false);
 assert.equal(isExpiredConsent(p),false);
 const f=sealedReservation(p,['afw:project:read','afw:evidence:read']);
 const {person,barrier,authorizationHash}=f;
 const primary=(results,env=empty247(),mark,check=()=>{})=>readSpentReservationBarrier({withSession(mode){
  assert.equal(mode,'first-primary');
  return {prepare(sql){
   assert.match(sql,/LEFT JOIN delegated_access_grants g ON g.id=f.grant_id/);
   assert.match(sql,/g.exchanged_at AS issued_exchanged_at/);
   return {bind(...args){assert.deepEqual(args,[p.I0,p.alarmAt]);return {all:async()=>({success:true,results})};}};
  }};
 }},check,p,env,mark);
 const row={...barrier,handle_hash:authorizationHash,user_id:person.subject,kind:'authorize',project_id:person.projectId,
  client_id:person.clientId,resource:person.resource,scopes_json:'["afw:project:read","afw:evidence:read"]',
  expires_at:new Date(p.alarmAt).toISOString(),consumed_at:p.consumedAt,consents:1,grants:1,events:0,tickets:0,
  issued_id:barrier.grant_id,issued_user_id:person.subject,issued_project_id:person.projectId,issued_client_id:person.clientId,
  issued_resource:person.resource,issued_scopes_json:'["afw:project:read"]',issued_created_at:p.consumedAt,
  issued_expires_at:new Date(p.alarmAt).toISOString(),issued_revoked_at:p.revokedAt,issued_exchanged_at:''};
 const seen=[],parsed=await primary([row],empty247(seen));
 assert.deepEqual(seen,[{prefix:'grant:test:',limit:100},{prefix:'token:test:',limit:100}]);
 for(const terminal of ['grant','token','both']){
  const calls=[],phases=[];
  const env={AFW_FINITE_OWNER_OAUTH_KV:{list:async q=>{
   calls.push(q);
   return {keys:[],list_complete:true,...terminal==='both'||q.prefix.startsWith(terminal+':')?{cursor:''}:{}};
  }}};
  const closed=await primary([row],env,stage=>phases.push(stage));
  assert.deepEqual(closed,barrier);assert.ok(Object.isFrozen(closed));
  assert.deepEqual(calls,seen);
  assert.deepEqual(phases,['actor_previous_grant_list','actor_previous_grant_page','actor_previous_grant_cursor',
   'actor_previous_token_list','actor_previous_token_page','actor_previous_token_cursor','actor_previous_barrier']);
 }
 for(const kind of ['grant','token'])for(const bad of [{keys:[{}],list_complete:true},{keys:[],list_complete:false},
  {keys:[{}],list_complete:true,cursor:''},{keys:[],list_complete:false,cursor:''},{keys:[],cursor:''},
  ...[null,false,0,' ','incomplete'].map(cursor=>({keys:[],list_complete:true,cursor})),null]){
  const calls=[],phases=[];
  const env={AFW_FINITE_OWNER_OAUTH_KV:{list:async q=>{
   calls.push(q);return q.prefix.startsWith(kind+':')?bad:{keys:[],list_complete:true,cursor:''};
  }}};
  await assert.rejects(primary([row],env,stage=>phases.push(stage)));
  assert.deepEqual(calls,seen.slice(0,kind==='grant'?1:2));
  const phase=bad?.keys?.length?'present':bad?.list_complete===true?'cursor':'page';
  assert.equal(phases.at(-1),'actor_previous_'+kind+'_'+phase);
 }
 // KV can omit expired keys on an intermediate page. Exhaust each
 // prefix independently. A key on ANY page still blocks admission.
 const partial=cursor=>({keys:[],list_complete:false,cursor});
 const complete={keys:[],list_complete:true,cursor:''};
 for(const kind of ['grant','token']){
  const run=async(pages,stage,expected)=>{
   const calls=[],phases=[];
   const env={AFW_FINITE_OWNER_OAUTH_KV:{list:async q=>{
    calls.push(q);
    return q.prefix===kind+':test:'?pages.shift():complete;
   }}};
   const work=primary([row],env,s=>phases.push(s));
   if(stage){
    await assert.rejects(work,/Closed reservation history unavailable/);
    assert.equal(phases.at(-1),'actor_previous_'+kind+'_'+stage);
   }else{
    assert.deepEqual(await work,barrier);
    assert.equal(phases.at(-1),'actor_previous_barrier');
   }
   const q=seen[kind==='grant'?0:1],sequence=[q,...expected.map(cursor=>({...q,cursor}))];
   assert.deepEqual(calls,kind==='token'?[seen[0],...sequence]:stage?sequence:[...sequence,seen[1]]);
   assert.equal(pages.length,0);
  };
  await run([partial('a'),complete],null,['a']);
  await run([partial('a'),partial('b'),partial('c'),complete],null,['a','b','c']);
  await run([partial('a'),{keys:[{}],list_complete:true}],'present',['a']);
  await run([{keys:[{}],list_complete:false,cursor:'a'}],'present',[]);
  await run([partial('a'),partial('b'),partial('a')],'cursor',['a','b']);
  await run([partial('a'),partial('b'),partial('c'),partial('d')],'budget',['a','b','c']);
  for(const bad of [' ',null,false,0,'x'.repeat(1025),'x\ny']){
   await run([partial(bad)],'page',[]);
  }
  for(const bad of [{keys:[],list_complete:0,cursor:'next'},{keys:{length:0},list_complete:true},null]){
   await run([partial('a'),bad],'page',['a']);
  }
 }
 // Model a KV scan that advances across expired positions even though it
 // returns no live keys. The cursor is opaque to the reader. A single
 // remaining key is enough to block, even on the last permitted page.
 for(const kind of ['grant','token']){
  const prefix=kind+':test:';
  const scan=async(positions,live,expectedCalls,rejection)=>{
   const pages=new Map(),stages=[];
   let calls=0,offset=0,inspected=false;
   const env={AFW_FINITE_OWNER_OAUTH_KV:{list:async q=>{
    if(q.prefix!==prefix)return complete;
    assert.equal(q.limit,100);
    assert.equal(q.cursor===undefined?0:pages.get(q.cursor),offset);
    calls++;
    const end=Math.min(positions,offset+q.limit);
    const keys=live>offset&&live<=end?[{get name(){inspected=true;throw Error('unexpected key access');}}]:[];
    offset=end;
    if(end===positions)return {keys,list_complete:true};
    const cursor='next-'+calls;
    pages.set(cursor,end);
    return {keys,list_complete:false,cursor};
   }}};
   const work=primary([row],env,s=>stages.push(s));
   if(rejection){
    await assert.rejects(work,/Closed reservation history unavailable/);
    assert.equal(stages.at(-1),'actor_previous_'+kind+'_'+rejection);
   }else{
    assert.deepEqual(await work,barrier);
    assert.equal(stages.at(-1),'actor_previous_barrier');
   }
   assert.equal(calls,expectedCalls);
   assert.equal(inspected,false);
  };
  await scan(5,null,1);
  await scan(101,null,2);
  await scan(400,null,4);
  await scan(401,null,4,'budget');
  await scan(400,400,4,'present');
  await scan(401,101,2,'present');
 }
 const both=[];
 await primary([row],{AFW_FINITE_OWNER_OAUTH_KV:{list:async q=>{
  both.push(q);return q.cursor===undefined?partial('same'):complete;
 }}});
 assert.deepEqual(both,seen.flatMap(q=>[q,{...q,cursor:'same'}]));
 const mutated=empty247(),trace=[];
 mutated.AFW_FINITE_OWNER_OAUTH_KV.list=async()=>{
  mutated.AFW_FINITE_OWNER_OAUTH_KV.list=async()=>complete;
  return partial('a');
 };
 // The lease guard also checks holders. Preserve the more precise
 // diagnostic even when it would reject the same changed method.
 const originalList=mutated.AFW_FINITE_OWNER_OAUTH_KV.list;
 await assert.rejects(primary([row],mutated,s=>trace.push(s),()=>{
  if(mutated.AFW_FINITE_OWNER_OAUTH_KV.list!==originalList)throw Error('lease holder changed');
 }),/Closed reservation history unavailable/);
 assert.equal(trace.at(-1),'actor_previous_grant_binding');
 let reads=0,expired=false;
 const deadline={AFW_FINITE_OWNER_OAUTH_KV:{list:async()=>{
  reads++;expired=true;return partial('next');
 }}};
 await assert.rejects(primary([row],deadline,undefined,()=>{if(expired)throw Error('deadline');}),/deadline/);
 assert.equal(reads,1);
 await assert.rejects(primary([row],{}));
 const changed=empty247();changed.AFW_FINITE_OWNER_OAUTH_KV.list=async()=>{
  changed.AFW_FINITE_OWNER_OAUTH_KV=empty247().AFW_FINITE_OWNER_OAUTH_KV;return {keys:[],list_complete:true};
 };
 await assert.rejects(primary([row],changed));
 assert.deepEqual(parsed,barrier);assert.ok(Object.isFrozen(parsed));
 await assert.rejects(primary([]));await assert.rejects(primary([row,row]));
 for(const edit of [{grants:0},{grants:2},{tickets:1},{events:1},{consents:0},{issued_revoked_at:''},
  {issued_revoked_at:p.consumedAt},{issued_exchanged_at:p.consumedAt},{issued_exchanged_at:null},
  {issued_id:u(8)},{issued_project_id:'different'},{issued_client_id:'different'},{issued_user_id:'different'},
  {issued_resource:'different'},{issued_scopes_json:row.scopes_json},{issued_created_at:''},{issued_expires_at:''},
  {consumed_at:''},{fenced_at:p.fencedAt+1}])await assert.rejects(primary([{...row,...edit}]));
});

for(const p of [revokedRead247,exchangedRead262,exchangedRead265,exchangedRead272])test((p===exchangedRead272?'272':p===exchangedRead265?'265':p===exchangedRead262?'262':'247')+' accepts the exact spent OAuth prefix only with grant revocation and an intact receipt',async()=>{
 const exchanged=isExchangedRead(p),scopes=['afw:project:read','afw:evidence:read'],t=Date.parse(p.consumedAt);
 const {shared,rows,actorId,enrollmentHash,person,barrier,r,c,authorizationHash,ack,auth,root,sdk,identity,identityHash,reservationHash,send,put}=sealedReservation(p,scopes);
 const consent={handle_hash:authorizationHash,user_id:person.subject,kind:'authorize',project_id:person.projectId,
  client_id:person.clientId,resource:person.resource,scopes_json:JSON.stringify(scopes),expires_at:new Date(c).toISOString(),consumed_at:''};
 const current={...consent,consumed_at:p.consumedAt};
 const issued={id:barrier.grant_id,user_id:person.subject,project_id:person.projectId,client_id:person.clientId,
  resource:person.resource,scopes_json:'["afw:project:read"]',created_at:p.consumedAt,expires_at:consent.expires_at,
  revoked_at:'',exchanged_at:''};
 const revoked={...issued,revoked_at:p.revokedAt,exchanged_at:p.exchangedAt??''};
 const row={...barrier,...current,consents:1,grants:1,events:0,tickets:0,
  ...Object.fromEntries(Object.entries(revoked).map(([key,value])=>['issued_'+key,value]))};
 const primary=(results,proof=p)=>readSpentReservationBarrier({withSession(mode){
  assert.equal(mode,'first-primary');
  return {prepare(sql){
   assert.match(sql,/LEFT JOIN delegated_consent_sessions c ON c.handle_hash=f.authorization_hash/);
   return {bind(...args){assert.deepEqual(args,[p.I0,p.alarmAt]);return {all:async()=>({success:true,results})};}};
  }};
 }},()=>{},proof,empty247());
 const original=await primary([row]);
 if(exchanged){
  for(const bad of [{issued_exchanged_at:''},{issued_exchanged_at:p.consumedAt},{issued_exchanged_at:p.revokedAt},
   {issued_revoked_at:''},{issued_scopes_json:'["afw:evidence:read"]'},{events:1},{tickets:1},{grants:2}]){
   await assert.rejects(primary([{...row,...bad}]));
  }
  await assert.rejects(primary([row],{...p}));
 }
 ack('authorization',auth.recordHash,consent,r+40);
 rows.set('connection-authorization:'+authorizationHash,encode('AuthorizationLink',{preconnectionId:shared.preconnectionId,
  authorizationHash,sourceRevision:p.sourceRevision,subjectHash:evidence('subject',{accessRealmHash:h(6),subject:person.subject}),
  projectRef:h(8),clientId:person.clientId,resource:person.resource,issuedAt:r+50,expiresAt:c}));
 const chosen=['afw:project:read'],request=hash('afw.finite-owner-approved-form.v1',{authorizationHash,scopes:chosen});
 const sent=sdk('sdk_approve:send','SdkSend','sdk-send',{rootHash:root.recordHash,operation:'sdk_approve',originalRequestId:u(5),
  originalRequestHash:request,bindingHash:authorizationHash,issuedAt:t-100,deadline:t+500});
 sdk('sdk_approve:observed','SdkObserved','sdk-observed',{sendHash:sent.recordHash,resultHash:h(9),observedAt:t-50,outcome:'resolved'});
 const expected={rootHash:root.recordHash,identityHash,reservationHash,authorizationHash,grantId:u(1),
  approvedRequestHash:h(9),scopes:chosen,createdAt:p.consumedAt,expiresAt:new Date(c).toISOString()};
 const setGrant=v=>sdk('grant','ExpectedGrant','expected-grant',v);
 const expectedRecord=setGrant(expected);
 const consumed=send('consume',t+10);
 ack('consume',consumed.recordHash,current,t+20);
 const grant={identityHash,reservationHash,operation:'grant',requestId:null,issuedAt:t+30,deadline:consumed.deadline,
  requestHash:hash('afw.finite-owner-issuer-request.v1',{identityHash,operation:'grant'})};
 const grantSend=put('grant:send','Send',grant);
 ack('grant',grantSend.recordHash,issued,t+40);
 const barrierHash=hash('afw.finite-preparation-issuer-row.v1',barrier),at=Date.parse(p.revokedAt);
 const revoke={operation:'revoke_grant',identityHash,reservationHash,requestId:u(7),issuedAt:at-50,deadline:at+100,
  requestHash:hash('afw.finite-owner-cleanup-grant-request.v1',{identityHash,barrierHash,
   expectedGrant:{scopes:chosen,createdAt:p.consumedAt,expiresAt:issued.expires_at}})};
 const write=edit=>put('revoke_grant:send','Send',{...revoke,...edit});
 const revocation=write();
 const observe=(record=revocation,result=revoked,seen=at+1)=>ack('revoke_grant',record.recordHash,result,seen);
 observe();

 const prefix='connection-preparation:'+shared.preconnectionId+':',grantHash=createHash('sha256').update(u(1)).digest('hex');
 const client={projectId:person.projectId,clientId:person.clientId,subject:person.subject,resource:person.resource};
 const pair={preconnectionId:shared.preconnectionId,connectionRef:h(2),grantHash,linkedAt:t+53};
 const connection={connectionRef:pair.connectionRef,...client,grantId:u(1),issuedAt:pair.linkedAt,expiresAt:c};
 const link={preconnectionId:shared.preconnectionId,authorizationHash,grantHash,grantId:u(1),acceptedAt:t+51};
 rows.set(prefix+'grant',encode('GrantLink',link));
 rows.set(prefix+'connection',encode('PreconnectionConnection',pair));
 const ref='owner-connection-ref:'+pair.connectionRef;
 rows.set(ref,encode('ConnectionRef',connection));
 const complete=sdk('sdk_complete:send','SdkSend','sdk-send',{rootHash:root.recordHash,operation:'sdk_complete',
  originalRequestId:u(9),originalRequestHash:h(9),bindingHash:expectedRecord.recordHash,issuedAt:t+60,deadline:t+400});
 const completed={sendHash:complete.recordHash,resultHash:h(8),observedAt:t+61,outcome:'resolved'};
 const writeObserved=edit=>sdk('sdk_complete:observed','SdkObserved','sdk-observed',{...completed,...edit});
 const completedRecord=writeObserved();
 const correlationHash=finiteOwnerSdkCleanupCorrelation({root,expectedGrant:expectedRecord,completeSend:complete,identity});
 const reference={rootHash:root.recordHash,expectedGrantHash:expectedRecord.recordHash,completeSendHash:complete.recordHash,
  completeObservedHash:completedRecord.recordHash,correlationHash,sdkGrantId:'ExampleGrant0123',
  createdAt:Math.floor(complete.issuedAt/1000),expiresAt:null,observedAt:t+62};
 const writeReference=edit=>sdk('reference','SdkGrantReference','sdk-reference',{...reference,...edit});
 const restored=Date.parse(p.recoveredAt),own=owner+shared.preconnectionId+':',closure=new Map();
 const retirement={plan:{recordHash:p.planHash,baselineVersionId:p.baselineVersionId},closure,
  restoreSend:{recordHash:h(8)},restoreAck:{recordHash:h(9),deploymentId:p.restoredId,acknowledgedAt:restored+10},
  restoration:{observedAt:p.observedAt,receiptHash:p.receiptHash}};
 const save=(label,kind,fields)=>{
  const value=seal(kind,{purpose:'afw.finite-owner-cleanup-'+kind.toLowerCase()+'.v1',...fields});
  closure.set(own+label,cleanup(kind,value));return value;
 };
 const finish=({request={},result={},receipt={}}={})=>{
  const id=save('identity','Identity',{...shared,planHash:p.planHash});
  const sent=save('sdk_revoke:send','Send',{identityHash:id.recordHash,operation:'sdk_revoke',requestId:u(8),
   requestHash:hash('afw.finite-owner-cleanup-sdk-request.v1',{identityHash,selector:reference.sdkGrantId,subject:person.subject,correlationHash}),
   issuedAt:restored+50,deadline:restored+300,...request});
  const seen=save('sdk_revoke:observed','Observed',{sendHash:sent.recordHash,resultHash:h(4),outcome:'returned',observedAt:restored+100,...result});
  const fact=(kind,body)=>hash('afw.finite-owner-cleanup-'+kind+'-facts.v1',body);
  save('receipt','Receipt',{identityHash:id.recordHash,planHash:p.planHash,fenceHash:fact('fence',{status:'fenced',row:barrier,rowHash:barrierHash}),
   grantFactHash:fact('grant',{status:'revoked',row:revoked}),noticeFactHash:fact('notice',{status:'no_original_consent',barrierHash}),
   sdkSendHash:sent.recordHash,sdkObservedHash:seen.recordHash,restoreSendHash:h(8),restoreAckHash:h(9),
   baselineVersionId:p.baselineVersionId,baselineDeploymentId:p.restoredId,finalFactsHash:h(6),observedAt:restored+200,
   businessAccessClosed:true,sdkReductionReturned:true,globalNativeDrainVerified:false,sdkNamespaceEmptyVerified:false,...receipt});
 };
 if(exchanged){writeReference();finish();}
 const base=['source','record','connection:approval'].map(k=>[prefix+k,'verified-by-parent']);
 const read=extra=>reservedReadCopies({proof:p,retirement:exchanged?retirement:null,scan:async prefix=>new Map([...base,...rows].filter(([k])=>k.startsWith(prefix))),
  archive:'test:',capsule:shared,actorId,enrollment:{recordHash:enrollmentHash},pre:{preconnectionId:shared.preconnectionId,owner:{accessRealmHash:h(6),accessExpiresAt:c},expiresAt:c},
  material:{ownerSelection:{...person,project:{projectId:'test',revision:1}}},ticket:{projectRef:h(8)},
  activation:{receiptHash:h(7),completedAt:r-200},barrier:original,...extra});
 const before=new Map(rows),all=new Map([...rows,...closure]),copies=await read();
 assert.deepEqual(rows,before);
 assert.equal(copies.length,exchanged?31:26);
 assert.equal(new Set(copies.map(([,key])=>key)).size,all.size);
 assert.deepEqual(new Map(copies.map(([key,,raw])=>[key,raw])),all);
 if(exchanged){
  await assert.rejects(read({retirement:null}));
  // The reader can predict the SQL row, but only the writer has the primary,
  // frozen barrier. Both must honor the two original acknowledgement windows.
  const pair={...retirement,
   restoreSend:{...retirement.restoreSend,planHash:p.planHash,issuedAt:at+200,deadline:restored+500},
   restoreAck:{...retirement.restoreAck,planHash:p.planHash,sendHash:h(8)},
   restoration:{...retirement.restoration,planHash:p.planHash,capsuleHash:p.capsuleHash,deploymentId:p.restoredId}};
  const checkJournal=async(recovery=pair)=>{
   const journal=new Map([...rows,...closure]);
   const tx={get:async keys=>new Map(keys.filter(k=>journal.has(k)).map(k=>[k,journal.get(k)])),
    list:async({prefix})=>new Map([...journal].filter(([k])=>k.startsWith(prefix)))};
   return inspectOAuthJournalKeys(tx,shared.preconnectionId,()=>{},p,p,recovery);
  };
  const tag='sdk_reference/close_ack/receipt/22';
  assert.equal(await checkJournal(),tag+'V');
  observe(revocation,revoked,at-1);
  assert.equal(await checkJournal(null),tag+'E');
  assert.equal(await checkJournal(),tag+'C');
  const spent=new Map([...rows,...closure]);
  const preserved=await read({retirement:pair});
  assert.deepEqual(new Map(preserved.map(([k,,v])=>[k,v])),spent);
  assert.deepEqual(new Map([...rows,...closure]),spent);
  for(const [key,edit] of [
   ['restoreSend',{issuedAt:at-1}],['restoreAck',{sendHash:h(4)}],['restoreAck',{acknowledgedAt:restored+500}],
   ['restoration',{receiptHash:h(5)}],['restoration',{deploymentId:u(5)}],['restoration',{observedAt:p.observedAt+1}],
   ['restoration',{planHash:h(2)}],['restoration',{capsuleHash:h(1)}]
  ]){
   const bad={...pair,[key]:{...pair[key],...edit}};
   assert.equal(await checkJournal(bad),tag+'E');
   await assert.rejects(read({retirement:bad,recovery:pair}));
  }
  finish({receipt:{sdkObservedHash:h(1)}});
  await assert.rejects(read({retirement:pair}));
  finish();
  observe(revocation,issued,at-1);
  assert.equal(await checkJournal(),tag+'H');
  await assert.rejects(read({retirement:pair}));
  observe(revocation,revoked,at-51);
  assert.equal(await checkJournal(),tag+'E');
  await assert.rejects(read({retirement:pair}));
  observe();
  for(const [key,raw] of [...closure]){closure.delete(key);await assert.rejects(read());closure.set(key,raw);}
  closure.set(own+'foreign','other');await assert.rejects(read());closure.delete(own+'foreign');
  for(const field of ['rootHash','completeObservedHash','completeSendHash','expectedGrantHash','correlationHash']){
   writeReference({[field]:h(6)});await assert.rejects(read());
  }
  writeReference({sdkGrantId:'ExampleGrant9876'});await assert.rejects(read());
  writeReference({observedAt:complete.deadline});await assert.rejects(read());
  writeReference();
  for(const request of [{identityHash:h(6)},{operation:'monitoring_revoke'},{requestHash:h(5)},{issuedAt:restored}]){
   finish({request});await assert.rejects(read());
  }
  for(const result of [{sendHash:h(1)},{observedAt:restored+49},{observedAt:restored+300},{outcome:'applied'}]){
   finish({result});await assert.rejects(read());
  }
  for(const receipt of [{sdkSendHash:h(6)},{sdkObservedHash:h(6)},{grantFactHash:h(5)},{noticeFactHash:h(8)},
   {sdkReductionReturned:false,sdkSendHash:null,sdkObservedHash:null},{observedAt:restored+99}]){
   finish({receipt});await assert.rejects(read());
  }
  finish();
 }
 for(const [key,v] of before){rows.delete(key);await assert.rejects(read());rows.set(key,v);}
 for(const key of [I+shared.preconnectionId+':unrelated',S+shared.preconnectionId+':unexpected']){
  rows.set(key,'other');await assert.rejects(read());rows.delete(key);
 }
 await assert.rejects(read({barrier:{...original}}));
 await assert.rejects(read({proof:consumedRead230}));
 for(const edit of [{identityHash:h(7)},{reservationHash:h(9)},{requestId:u(2)},{issuedAt:at+1},{requestHash:h(8)}]){
  const changed=write(edit);observe(changed);await assert.rejects(read());
 }
 write();observe(revocation,issued);await assert.rejects(read());
 observe(revocation,revoked,at-1);await assert.rejects(read());
 observe(revocation,revoked,at+100);await assert.rejects(read());
 observe();
 ack('grant',grantSend.recordHash,revoked,t+40);await assert.rejects(read());
 ack('grant',grantSend.recordHash,issued,t+40);
 for(const [key,kind,record] of [[prefix+'grant','GrantLink',{...link,authorizationHash:h(9)}],
   [prefix+'connection','PreconnectionConnection',{...pair,grantHash:h(9)}],[ref,'ConnectionRef',{...connection,grantId:u(8)}]]){
  rows.set(key,encode(kind,record));await assert.rejects(read());rows.set(key,before.get(key));
 }
 for(const key of ['owner-connection-ref:'+h(9),S+shared.preconnectionId+':reference',prefix+'notice']){
  rows.set(key,'more');await assert.rejects(read());if(before.has(key))rows.set(key,before.get(key));else rows.delete(key);
 }
 writeObserved({sendHash:h(5)});await assert.rejects(read());
 writeObserved({observedAt:complete.deadline});await assert.rejects(read());writeObserved();
 assert.deepEqual(await read(),copies);
});

test('one recovery selector binds distinct closed runs without treating a command as approval',()=>{
 assert.equal(approvedReadRecovery(undefined),null);
 assert.equal(approvedReadRecovery({...revokedRead247,commandId:1}),null);
 for(const [proof,verify,inactiveNumber] of [
  [installedRead245,verifyInstalledRead245,244],[revokedRead247,verifyRevokedRead247,246],
  [installedRead250,verifyInstalledRead250,249],
  [installedRead252,verifyInstalledRead252,251],
  [installedRead274,verifyInstalledRead274,273],
  [installedRead258,verifyInstalledRead258,257],
  [unacknowledgedConsent260,verifyUnacknowledgedConsent260,259],
  [exchangedRead262,verifyExchangedRead262,261],
  [exchangedRead265,verifyExchangedRead265,264],
  [exchangedRead272,verifyExchangedRead272,271]
 ]){
  const result=approvedReadRecovery({...proof});
  assert.equal(result.proof,proof);
  assert.equal(result.verify,verify);
  assert.equal(result.inactiveNumber,inactiveNumber);
  assert(Object.isFrozen(result));
  for(const key of ['sourceRevision','entryHash','initialInstanceId','qaVersionId','I0','operationDeadline']){
   if(Object.hasOwn(proof,key))assert.throws(()=>approvedReadRecovery({...proof,[key]:null}));
  }
  assert.throws(()=>approvedReadRecovery({commandId:proof.commandId}));
 }
 assert.throws(()=>approvedReadRecovery({...revokedRead247,commandId:installedRead245.commandId}));
});

test('closed custody 52130623808 binds the unused 248 form only to the exact post-247 chain',()=>{
 const p=expiredForm248,before=p.I0+1080001;
 assert.ok(Object.isFrozen(p));
 assert.equal(p.commandId,8108299045);
 assert.equal(p.entryHash,'82eeff5b7c59e7115e90fce14f3da196db5457057e71a1732abf2ab4efd162be');
 assert.equal(p.receiptHash,'335f733af259577d5d1ec9e610b0985e918ad79a3c58e8ad0fc6b59ec23d234c');
 assert.equal(p.baselineDeploymentId,revokedRead247.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(p.restoredId,'e65ade49-363e-40d1-b872-b55b1377c44c');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.equal(p.alarmAt,p.I0+900000);
 const rows=[
 [
  "e65ade49-363e-40d1-b872-b55b1377c44c",
  "2607abae-cec3-4e35-89eb-8b8572262b54",
  "2026-12-27T01:27:08.469225Z",
  "afw-finite-initial-restore-f3b7335dd7c25b20774c9d2c380e45f615f2c82aeb06d182e62484f8375d151c"
 ],
 [
  "21c3c0ea-747b-42c9-9320-4d2c257de87b",
  "bc178093-35b5-44d7-9ba3-a293da097306",
  "2026-12-27T01:12:20.623695Z",
  "afw-finite-initial-activate-f3b7335dd7c25b20774c9d2c380e45f615f2c82aeb06d182e62484f8375d151c"
 ],
 [
  "0b2361be-bf9f-41cb-bcef-48a7e94f90e3",
  "2607abae-cec3-4e35-89eb-8b8572262b54",
  "2026-12-24T18:23:16.562807Z",
  "afw-finite-initial-restore-cf44d09d399144d51a57e532184fc482c2877526796911ec4870f2d889041280"
 ]
].map(([id,version_id,created_on,message])=>({
  id,created_on,strategy:'percentage',versions:[{version_id,percentage:100}],annotations:{'workers/message':message}
 }));
 assert.deepEqual(verifyExpiredFormChain(rows,before,p),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 for(const proof of [revokedRead247,expiredForm240,spentForm241,{...p},null])assert.throws(()=>verifyExpiredFormChain(rows,before,proof));
 for(const t of [p.observedAt,before-1,NaN])assert.throws(()=>verifyExpiredFormChain(rows,t,p));
 for(const edit of [r=>r.shift(),r=>r.reverse(),r=>r.push(r[0]),r=>r[0].id=revokedRead247.restoredId,
  r=>r[1].versions[0].version_id=p.baselineVersionId,r=>r[1].created_on=p.createdOn,
  r=>r[2].annotations['workers/message']=r[0].annotations['workers/message'],r=>r[0].versions[0].percentage=99]){
  const copy=structuredClone(rows);edit(copy);assert.throws(()=>verifyExpiredFormChain(copy,before,p));
 }
});

test('closed run 52386399319 accepts only restored 255 and rejects serving the read upload 256',()=>{
 const p=inactiveUpload256,prior=revokedRead254,before=p.I0+1080001;
 assert.equal(p.commandId,8162648930);
 assert.equal(inactiveUploadFor(p.commandId),p);
 assert.equal(inactiveUploadFor(String(p.commandId)),null);
 assert.equal(inactiveUploadFor(prior.commandId),null);
 assert.equal(p.baselineDeploymentId,prior.restoredId);
 const start={id:p.versionId,number:255,created_on:p.createdOn,urls:[]};
 const read={id:p.inactiveVersionId,number:256,created_on:p.inactiveCreatedOn,urls:[]};
 const rows=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ].map(([id,version_id,created_on,msg])=>({id,created_on,strategy:'percentage',versions:[{version_id,percentage:100}],annotations:{'workers/message':'afw-finite-initial-'+msg}}));
 const verify=(r=rows,a=start,b=read,t=before,pin=p)=>verifyInactiveUpload(r,a,b,t,pin);
 assert.deepEqual(verify(),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 for(const pin of [{...p},inactiveUpload239,inactiveUpload236,prior,null])assert.throws(()=>verify(rows,start,read,before,pin));
 assert.throws(()=>verify(rows,start,read,before-1));
 for(const patch of [{id:prior.versionId},{number:239},{created_on:p.endedAt},{urls:['foreign']}]){
  assert.throws(()=>verify(rows,{...start,...patch}));
  assert.throws(()=>verify(rows,start,{...read,...patch}));
 }
 for(const i of [0,1,2])for(const change of [d=>d.id='other',d=>d.versions[0].version_id=p.inactiveVersionId,
  d=>d.versions.push({version_id:p.inactiveVersionId,percentage:1}),d=>d.annotations={},d=>d.created_on=p.endedAt]){
  const altered=structuredClone(rows);change(altered[i]);assert.throws(()=>verify(altered));
 }
 assert.throws(()=>verify([rows[0],rows[1],rows[1],rows[2]]));
});

test('closed custody 52782710225 binds the unused 263 form only to the exact post-262 chain',()=>{
 const p=expiredForm263,before=p.I0+1080001;
 assert.ok(Object.isFrozen(p));
 assert.equal(p.commandId,8205793417);
 assert.equal(p.entryHash,'ef6ab01fa756048538ffa5c5bbb2fac43403cc729b91580f293fc41b5b63ae13');
 assert.equal(p.receiptHash,'eed79d2409daa26163c19f0ab1a08ef64f61f286cc57db1c0e29f902282e7a71');
 assert.equal(p.baselineDeploymentId,exchangedRead262.restoredId);
 assert.equal(p.baselineVersionId,archive.canary.id);
 assert.equal(p.restoredId,'ec2c968a-d003-4158-9652-cd6446aaaeeb');
 assert.notEqual(p.restoredId,pins.canary.deploymentId);
 assert.equal(p.alarmAt,p.I0+900000);
 const rows=[
 [
  "ec2c968a-d003-4158-9652-cd6446aaaeeb",
  "2607abae-cec3-4e35-89eb-8b8572262b54",
  "2026-12-30T01:28:34.567341Z",
  "afw-finite-initial-restore-1d8e8189bcbfac66dcba139c344e6bd4908f130aa896d4bfd2117bb6a26b515c"
 ],
 [
  "1ad18888-8d68-4ea3-9368-257c4cdbed7a",
  "1291afe2-2802-4f75-8e7e-a4cf07448c20",
  "2026-12-30T01:13:45.463863Z",
  "afw-finite-initial-activate-1d8e8189bcbfac66dcba139c344e6bd4908f130aa896d4bfd2117bb6a26b515c"
 ],
 [
  "1c8c5a92-a10b-4703-b49c-29d95b54fb37",
  "2607abae-cec3-4e35-89eb-8b8572262b54",
  "2026-12-29T19:32:27.65535Z",
  "afw-finite-initial-restore-3a3c68db64da40f498f684f1070d0c4a4749f7c129864741637cd490847a417e"
 ]
].map(([id,version_id,created_on,message])=>({
  id,created_on,strategy:'percentage',versions:[{version_id,percentage:100}],annotations:{'workers/message':message}
 }));
 assert.deepEqual(verifyExpiredFormChain(rows,before,p),{deploymentId:p.restoredId,versionId:p.baselineVersionId});
 for(const proof of [exchangedRead262,expiredForm240,spentForm241,{...p},null])assert.throws(()=>verifyExpiredFormChain(rows,before,proof));
 for(const t of [p.observedAt,before-1,NaN])assert.throws(()=>verifyExpiredFormChain(rows,t,p));
 for(const edit of [r=>r.shift(),r=>r.reverse(),r=>r.push(r[0]),r=>r[0].id=exchangedRead262.restoredId,
  r=>r[1].versions[0].version_id=p.baselineVersionId,r=>r[1].created_on=p.createdOn,
  r=>r[2].annotations['workers/message']=r[0].annotations['workers/message'],r=>r[0].versions[0].percentage=99]){
  const copy=structuredClone(rows);edit(copy);assert.throws(()=>verifyExpiredFormChain(copy,before,p));
 }
});
