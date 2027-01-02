import {neverIssuedCleanupCopies} from './mcp-qa-finite-retired-upload.mjs';
import {createHash} from 'node:crypto';
import {initialHash} from './mcp-qa-finite-initial-material-records.mjs';
import {hashFinitePolicyEffectIdentity as effectId,decodeFinitePreparationRecord as decode,hashFinitePreparationRecord as digest} from './mcp-qa-finite-preparation-records.mjs';
import {decodeFiniteOwnerCleanupRecord as cleanup,FINITE_OWNER_CLEANUP_PREFIX as owner} from './mcp-qa-finite-owner-cleanup-records.mjs';
import {qualifyFiniteOwnerInstalledStage} from './mcp-qa-finite-owner-stage-facts.mjs';

// Closed observation 49063036017. This is NOT an alarm receipt. The
// historical alarm exhausted all three deliveries without sending.
export const recoveredPreparation=Object.freeze({
 commandId:7663201222,sourceRevision:'a42c6cefd690515fd4b45be2fe1fec9266c8cd08',I0:1797123361000,
 entryHash:'5902c9e86094092519a0c9a10a29f0dcf01cceaab15b6eeb3c5421df850d0299',
 materialHash:'44d822f0fb09962920a802705c06cf1adab34125b65d7c54ab79818421436fd5',
 claimHash:'cf031068fb70b7cb9ee7c90965ba2ac5ddbe6a1c3dee2081b734fa8300892d35',
 planHash:'7a3401f75885fe798a5c0d44e96b92d17ae2bcaf5e1ca295b08023ab1ba04bff',
 capsuleHash:'6ff44aa9f2b4945b92eb5b9df51de945e2fde9f49b77bb989f7e1345fb5b1830',
 stateHash:'962e536ba8437af37a07fcbf34bc4361f85a0008028477e1820faee7163adb34',
 baselineVersionId:'2607abae-cec3-4e35-89eb-8b8572262b54',baselineDeploymentId:'cb7871bc-0956-456d-a985-8d56afc06b13',
 activationId:'dfcacb70-2b64-4525-a949-55bc6b8ea5d4',versionId:'875cd516-2583-4425-b47c-c56f04e69775',
 createdOn:'2026-12-13T00:56:16.504261Z',endedAt:'2026-12-13T00:56:23.713Z',
 connectionId:'dc824653-82e8-4cc4-95a4-2bec34b2d501',connectionVersionId:'be64913f-e587-43f4-8767-81ff9505c65f',
 connectionCreatedOn:'2026-12-13T00:57:16.091485Z',
 restoredId:'00bbd225-baf1-4806-8660-9a6cc0d82d06',recoveredAt:'2026-12-13T01:14:17.155732Z'
});
// Closed custody 49113969144. The original alarm restored the initial
// preparation after connection installation, before any owner grant.
export const alarmPreparation=Object.freeze({
 commandId:7672041228,
 initialInstanceId:'afw-finite-initial-f5ef0c9f48ebcdacd2edd937d92f34239f09be06cbb2a1ebf4fa2f8b78a8420e',
 sourceRevision:'d09e8afca2ca81db2878fbb77e5255e5f2b0b68a',
 I0:1797164269000,
 entryHash:'3d1c2dff1cf40e8170c95bafa4eaabd8e47ef8481f03d09ccabd9bcadb46228b',
 materialHash:'42e25d6c04645cabb71b1cdd78aaae7697d0aae0837512ceb7c602fdf53bb380',
 planHash:'921e9604eaf24d176c2a17b66b3090e6014241427803c0a756ae29ca8c56e759',
 baselineVersionId:'2607abae-cec3-4e35-89eb-8b8572262b54',
 baselineDeploymentId:'00bbd225-baf1-4806-8660-9a6cc0d82d06',
 activationId:'f3fa0436-c6af-42e3-84e4-bc48ebb36088',
 versionId:'fdf24321-4255-4f6e-95c3-818ace19cc2d',
 createdOn:'2026-12-13T12:18:11.238548Z',
 endedAt:'2026-12-13T12:18:18.067Z',
 connectionId:'0db521a1-cbc0-47be-ada7-c31fd9fb3e14',
 connectionVersionId:'ec0d5f4e-3636-4f03-8442-f1e7d9d62101',
 connectionCreatedOn:'2026-12-13T12:19:07.152966Z',
 restoredId:'6934e45d-a03a-4216-957b-56a0450c0b7f',
 recoveredAt:'2026-12-13T12:33:04.609373Z',
 claimHash:'327df58fe679486fbb0b474dd6ab9bffec8f42fee166c1e03c3eb61d5bca0548',
 capsuleHash:'48e195ebb2b14f02e29630bdc0db8d04422245f782a0041c26578811f6714edb',
 receiptHash:'79ed93c4801233919bc2b2dceea0db95dc0ef94f18cb52f0c2b6ad9db8733965',
 observedAt:1797165257730
});
const fail=()=>{throw Error('Independent recovery evidence unavailable');};
const p=recoveredPreparation;

// A newer pointer alone, even to the same bytes, cannot retire this history.
export function verifyIndependentChain(rows,connection,before){
 if(Date.parse(p.recoveredAt)<=p.I0+1080000)fail();
 return verifyChain(rows,connection,before,p,'AFW independent safety restore 7663201222 a42c6ce',
  '2026-12-13T00:57:21.682496Z','2026-12-13T00:56:22.480248Z','2026-12-12T21:56:33.425625Z');
}

export function verifyAlarmChain(rows,connection,before){
 const a=alarmPreparation,at=Date.parse(a.recoveredAt);
 if(at<a.I0+900000||at>a.observedAt||a.observedAt>=a.I0+1080000||before<=a.I0+1080000)fail();
 return verifyChain(rows,connection,before,a,'afw-finite-initial-restore-'+a.planHash,
  '2026-12-13T12:19:12.237269Z','2026-12-13T12:18:16.762703Z','2026-12-13T01:14:17.155732Z');
}

function verifyChain(rows,connection,before,p,message,connectionAt,activationAt,baselineAt){
 const expected=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt],
  [p.connectionId,p.connectionVersionId,connectionAt],
  [p.activationId,p.versionId,activationAt],
  [p.baselineDeploymentId,p.baselineVersionId,baselineAt]
 ];
 if(!Number.isSafeInteger(before)||before<=Date.parse(p.recoveredAt)||
    connection?.id!==p.connectionVersionId||connection.created_on!==p.connectionCreatedOn||
    !Array.isArray(connection.urls)||connection.urls.length||!Array.isArray(rows)||rows.length!==4||
    rows[0]?.annotations?.['workers/message']!==message)fail();
 for(const [i,[id,version,at]] of expected.entries()){
  const d=rows[i];
  if(d?.id!==id||d.created_on!==at||d.strategy!=='percentage'||!Array.isArray(d.versions)||
     d.versions.length!==1||d.versions[0]?.version_id!==version||d.versions[0].percentage!==100)fail();
 }
 return {deploymentId:p.restoredId,versionId:p.baselineVersionId};
}

// Strictly a read projection. The transaction must separately reject all
// issuer, permission, monitoring and trial records before moving any bytes.
export function installedChoiceCopies({archive,capsule:c,plan,actorId,proof,enrollment,ack,
 preconnection,stageApproval,approval,snapshot,ticket,use,effects,closure}){
 const {preconnectionId,sourceRevision}=c;
 const alarmed=isRestoredInstallation(proof);
 if(!enrollment||!ack||effects.size!==6||(alarmed?closure.size!==(isExchangedRead(proof)?4:2):closure.size>1))fail();
 const copies=[],prefix='afw.finite-policy-effect.v1:';
 const take=(key,label,rows=effects)=>{
  if(!rows.has(key))fail();
  const raw=rows.get(key);
  copies.push([key,archive+'spent-'+label,raw]);return raw;
 };
 const id=effect=>effectId({kind:'connection',preconnectionId,sourceRevision,stage:'connection',effect});
 const journal=effect=>{
  const key=prefix+id(effect)+':',installed=effect==='activation';
  return {state:installed?'installed':'acknowledged',
   send:decode('ConnectionSend',take(key+'send',effect+'-send')),
   ack:decode('ConnectionAck',take(key+'ack',effect+'-ack')),
   receipt:installed?decode('ConnectionReceipt',take(key+'receipt','activation-receipt')):null};
 };
 const upload=journal('upload'),activation=journal('activation');
 const receipt=qualifyFiniteOwnerInstalledStage({source:snapshot.source,preconnection,sourceSnapshot:snapshot,
  initialTicket:ticket,connection:null,stage:'connection',stageApproval,approval,ticket,ticketUse:use,
  upload,activation,predecessors:[],grantLink:null,noticeLink:null,observedAt:activation.receipt.completedAt});
 if(receipt.versionId!==proof.connectionVersionId||receipt.deploymentId!==proof.connectionId||
    receipt.moduleHash!==c.moduleHash||receipt.completedAt>=c.C0||upload.send.issuedAt<ack.acknowledgedAt||
    take(prefix+'writer-head','writer-head')!==JSON.stringify({identityHash:id('activation'),sendHash:digest('ConnectionSend',activation.send)}))fail();
 // The failed alarm can stop before or after appending identity. Neither
 // branch admits a cleanup send, an ACK, or a fabricated restoration receipt.
 if(!alarmed&&closure.size){
  if(proof===revokedRead247&&!closure.has(owner+preconnectionId+':identity'))fail();
  const record=cleanup('Identity',take(owner+preconnectionId+':identity','owner-identity',closure));
  const expected={planHash:plan.recordHash,capsuleHash:c.capsuleHash,enrollmentHash:enrollment.recordHash,
   preconnectionId,sourceRevision,qaVersionId:c.qaVersionId,actorId,I0:c.I0,C0:c.C0,C1:c.C1};
  if(Object.entries(expected).some(([k,v])=>record[k]!==v))fail();
 }
 return copies;
}

// One expired read form. No connection installation, grant or trial is
// inferred from a restored physical deployment.
export const readPreparation=Object.freeze({
 "commandId": 7673889384,
 "initialInstanceId": "afw-finite-initial-39379ec58feecdeddca0ae53fb807fa9f45675cf34bbb4040a51c67f8b66d2cf",
 "sourceRevision": "af6d0b8236c68c9342c44c885270eee86c513204",
 "I0": 1797171317000,
 "entryHash": "06b14e28bedd9f0fbbe9c11f16706deb58be757ff71a5d11e88435a1867295e2",
 "materialHash": "21379fc29fc0990497bfba31c2b953850557eccee49adf7bcc957b0ec126c449",
 "planHash": "c447a26308d36cd93dbfe43bdbebac9aed4d673383563f1b8a664f46655bf5e3",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "6934e45d-a03a-4216-957b-56a0450c0b7f",
 "activationId": "d4788f5d-03e9-491e-9cb9-59d3df0ab896",
 "versionId": "5ad8f999-2d78-423c-8a3f-454426852baa",
 "createdOn": "2026-12-13T14:15:38.901862Z",
 "alarmAt": 1797172217000,
 "restoredId": "62ccd574-1302-4324-adf7-b96472cc19c5",
 "recoveredAt": "2026-12-13T14:30:31.719527Z",
 "claimHash": "b1199d5a67d4b1df790cf71d8c9c73bf0afb7b458f191ab59393db76cf8f3391",
 "receiptHash": "1290e3574c1e6f412c8b791025cde7551f90e58d432ab2b8f6514cdbd51809f8",
 "capsuleHash": "1e7f57ee3b05ff6d9274bdbf353701daccecf1c67800f8a82d8466b93ec99cc2",
 "observedAt": 1797172240745,
 "endedAt": "2026-12-13T14:15:47.553Z"
});
export function verifyReadChain(rows,before){
 const p=readPreparation;
 if(!Number.isSafeInteger(before)||before<=p.observedAt||!Array.isArray(rows)||rows.length!==3)fail();
 const expected=[
  [p.restoredId,p.recoveredAt,p.baselineVersionId,'afw-finite-initial-restore-'+p.planHash],
  [p.activationId,'2026-12-13T14:15:46.380474Z',p.versionId,'afw-finite-initial-activate-'+p.planHash],
  [p.baselineDeploymentId,'2026-12-13T12:33:04.609373Z',p.baselineVersionId,'afw-finite-initial-restore-921e9604eaf24d176c2a17b66b3090e6014241427803c0a756ae29ca8c56e759']
 ];
 for(const [i,[id,at,version,message]] of expected.entries()){
  const d=rows[i];
  if(d?.id!==id||d.created_on!==at||d.strategy!=='percentage'||d.annotations?.['workers/message']!==message||
     !Array.isArray(d.versions)||d.versions.length!==1||d.versions[0]?.version_id!==version||d.versions[0].percentage!==100)fail();
 }
 return {deploymentId:p.restoredId,versionId:p.baselineVersionId};
}

// Closed custody 49135279724. Both writes were acknowledged, neither
// completion receipt survived. This descriptor cannot be used as a receipt.
export const ackHistory=Object.freeze({
 "commandId": 7675473998,
 "operation": "finite_initial_preparation",
 "qaVersionId": "192e9c95-d779-48cc-b76d-c100ae3393c4",
 "sourceRevision": "27d05dd9a8d467c9d4548d222bf8ffd802424135",
 "initialInstanceId": "afw-finite-initial-c60f07e322688b6315fa98b0701d729df79d482b266b91e13b92030e237f3990",
 "I0": 1797177480000,
 "entryHash": "b4c15fdd78f462b283ec81e406f865bf497df5d2770ccea020b2210fe3559af8",
 "materialHash": "0088fb64e015574ad16b2aa53a7cd96d84fba2b4642d09ab006fd0617a21bad9",
 "planHash": "ef75b64f70fc27825a0af7aeb45fb1244fb7ee106214b7a86ffafd17ff06c6cc",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "62ccd574-1302-4324-adf7-b96472cc19c5",
 "activationId": "95d382e6-34db-4f1a-b8ed-505ad6f44843",
 "versionId": "16d41d13-7b26-4034-ae96-f1546382d4b8",
 "createdOn": "2026-12-13T15:58:19.203104Z",
 "alarmAt": 1797178380000,
 "connectionId": "3c26b3bb-01fa-4d29-a322-328e60ef8cbe",
 "connectionVersionId": "9ca88485-052c-4f36-bf0f-058af90870c1",
 "connectionCreatedOn": "2026-12-13T16:05:44.421904Z",
 "endedAt": "2026-12-13T15:58:26.527Z",
 "restoredId": "02493734-679b-4977-b2db-a8077241d5ff",
 "recoveredAt": "2026-12-13T16:13:27.482318Z",
 "claimHash": "cbae5691382624ee61e62447aff1ad24bc36c4c71243b39dfc39a14441799856",
 "capsuleHash": "695bae531e8aee989ecb1730ef7cef56dd8901cd12373d95a82b8859cf6ef1aa",
 "stateHash": "9c955b5a3417f4acae6bb1b21689b17971bf064ccaee82127e8f5b1892614d35",
 "activationAt": "2026-12-13T15:58:25.26821Z",
 "connectionAt": "2026-12-13T16:05:51.401546Z"
});
// Closed custody 49168491964. An alarm receipt closes the infrastructure
// only. The read activation still has no connection completion receipt.
export const restoredAckHistory=Object.freeze({
 "commandId": 7679445544,
 "operation": "finite_initial_preparation",
 "qaVersionId": "a54d5833-2bda-460f-9fb8-a9052749cf33",
 "sourceRevision": "c3aa8292d8c4fd2106fedf6c41a166482e5e2dea",
 "initialInstanceId": "afw-finite-initial-33eba35321f5f5a65f7a534a4ad755939424ca58cb463c1a2b11bb592d8bdff4",
 "I0": 1797192391000,
 "entryHash": "657ccb2ce0dee8aa515137ccd6a82b0ed75996e6747a82f19f858dcbea056549",
 "materialHash": "b87c7e07ade33fda3d2b55c1cb8dcc239e440c6ebdb219c7b1c9aeec2247cc04",
 "planHash": "ee47e0b2199dcfcfe3bed5413b2bc90ff4c2c49216aa302418eab0f990f81ed9",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "02493734-679b-4977-b2db-a8077241d5ff",
 "activationId": "0083906a-aa6d-42d0-a7ed-84b4aaa7eaf6",
 "versionId": "152134b1-a308-4f56-a1b1-d1aa345a0c47",
 "createdOn": "2026-12-13T20:06:49.079778Z",
 "alarmAt": 1797193291000,
 "connectionId": "6c61064d-a2a5-47c5-a06b-8b7de13d1806",
 "connectionVersionId": "e604a927-be33-48f9-a819-bc151aaad3d8",
 "connectionCreatedOn": "2026-12-13T20:07:41.199768Z",
 "endedAt": "2026-12-13T20:06:56.893Z",
 "restoredId": "bec8f241-b306-44bb-af71-c6b9a1a43a91",
 "recoveredAt": "2026-12-13T20:21:47.33807Z",
 "claimHash": "020433562f519eeb0cd71aeb8c4fd0d3667cc106aeb8c4fc244ab433e3dd3c10",
 "capsuleHash": "fca5eb477a4498054a67e2d21995b9bdbc41a087393b8fe46cc911adaaaab6f6",
 "receiptHash": "72ec6762721cab87d383230ca4f2b442fdb53dce7a8b1eb10173875e689c3be1",
 "observedAt": 1797193374691,
 "activationAt": "2026-12-13T20:06:55.583269Z",
 "connectionAt": "2026-12-13T20:07:46.143113Z"
});
// Closed custody 49833842867 saw both provider ACKs but neither final receipt.
// This identifies spent evidence for archival only. Never retry either write.
export const interruptedReadHistory=Object.freeze({
 "entryHash": "92c5e392ac6acf6d41a8022d781ec0a533297bfc0d8c80036128183e2a2bf42b",
 "commandId": 7772803759,
 "sourceRevision": "6f6046c7fa266fb54d5b5d2cd306ba6ae799499b",
 "initialInstanceId": "afw-finite-initial-e6cc61a65a5513fe890da1815fc756c193f01d00161a082d16f312e13f37099b",
 "I0": 1797428729000,
 "operationDeadline": 1797428762642,
 "qaVersionId": "534d452f-1ceb-4937-af22-641a76829fde",
 "materialHash": "d5f113a35cc10997cab1737ace994296ff1569420e4c32e921610799f15186ea",
 "claimHash": "46bf04c6ba00db8c1b897618b71b6d561dce44b3c03fc2ec87269d608be7c498",
 "planHash": "9829f30003a59aa5d0fcbf98d81fad177b1efd5d5cf822f6ea440892c0bbcd13",
 "capsuleHash": "0294c2c12ad877c24467fc34cee0235817f6e937317595e60978d6b04c8343f8",
 "stateHash": "d0dbb5d0b02e0e6e4d329991d71c5d40fdfeb2c8dec49c7c9c7e3b308ef44278",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "5e7d751f-b388-4dab-9557-8ffb2cb8803e",
 "activationId": "c541d8aa-c290-487a-9455-136e52fb0762",
 "activationAt": "2026-12-16T13:45:53.972556Z",
 "versionId": "f9717997-6395-432d-93ef-503bc837cef7",
 "createdOn": "2026-12-16T13:45:45.009724Z",
 "alarmAt": 1797429629000,
 "connectionId": "519ffd70-cb12-4059-b0f6-fe8a5971cec8",
 "connectionVersionId": "61d3f030-9717-402f-8a71-1da338ec8b5b",
 "connectionCreatedOn": "2026-12-16T13:47:23.232868Z",
 "connectionAt": "2026-12-16T13:47:29.806634Z",
 "endedAt": "2026-12-16T13:45:55.701Z",
 "restoredId": "f35db5d9-a168-436e-ae59-c7e0548c8203",
 "recoveredAt": "2026-12-16T14:00:55.504954Z"
});

export function verifyAckHistory(rows,connection,before,p=ackHistory){
 if(p===restoredAck243){
  if(connection?.number!==243||p.commandId<=spentForm241.commandId||
     !(p.I0<p.operationDeadline&&Date.parse(p.endedAt)<p.operationDeadline&&
       Date.parse(p.recoveredAt)<=p.observedAt&&p.observedAt<p.I0+1080000))fail();
  return verifyReadSuccessor(rows,connection,before,p,spentForm241);
 }
 if(p===restoredAck228){
  if(connection?.number!==228||p.commandId<=expiredRead226.commandId||
     !(p.I0<p.operationDeadline&&Date.parse(p.endedAt)<p.operationDeadline&&
       Date.parse(p.recoveredAt)<=p.observedAt&&p.observedAt<p.I0+1080000))fail();
  return verifyReadSuccessor(rows,connection,before,p,expiredRead226);
 }
 if(p===interruptedReadHistory){
  if(!(p.commandId>expiredConsentHistory.commandId&&p.I0<p.operationDeadline&&
       Date.parse(p.endedAt)<p.operationDeadline))fail();
  return verifyReadSuccessor(rows,connection,before,p,expiredConsentHistory);
 }
 const prior=p===restoredAckHistory?ackHistory:readPreparation;
 if(p!==restoredAckHistory&&p!==ackHistory)fail();
 if(p===restoredAckHistory&&(Date.parse(p.recoveredAt)>p.observedAt||p.observedAt>=p.I0+1080000))fail();
 if(before<=p.I0+1080000||Date.parse(p.recoveredAt)<p.alarmAt||
    Date.parse(p.recoveredAt)>=p.I0+1080000||p.baselineDeploymentId!==prior.restoredId||
    rows?.[1]?.annotations?.['workers/message']!=null||
    rows?.[2]?.annotations?.['workers/message']!=='afw-finite-initial-activate-'+p.planHash||
    rows?.[3]?.annotations?.['workers/message']!=='afw-finite-initial-restore-'+prior.planHash)fail();
 return verifyChain(rows,connection,before,p,'afw-finite-initial-restore-'+p.planHash,
  p.connectionAt,p.activationAt,prior.recoveredAt);
}

// Call only after validating the immutable entry, interrupted alarm, provider
// chain and spent choice. Any extra effect or outstanding identity blocks archival.
export function ackHistoryCopies({proof,archive,capsule:c,plan,actorId,enrollment,ack,
 preconnection,stageApproval,approval,ticketUse,effects,closure,restoreSend,restoreAck,restoration}){
 const p=proof,unconfirmed=isUnconfirmedRead(p),closed=unconfirmed||p===restoredAckHistory||p===restoredAck228||p===restoredAck243;
 const interrupted=p===interruptedReadHistory;
 if(interrupted&&(restoration!==null||plan.baselineVersionId!==p.baselineVersionId||
    plan.baselineDeploymentId!==p.baselineDeploymentId))fail();
 if((!closed&&!interrupted&&p!==ackHistory)||!enrollment||!ack||effects.size!==(unconfirmed?4:5)||closure.size!==(closed?2:1)||
    (closed&&(restoration?.receiptHash!==p.receiptHash||restoration.deploymentId!==p.restoredId||
     restoration.observedAt!==p.observedAt||restoration.planHash!==p.planHash||restoration.capsuleHash!==p.capsuleHash||
     plan.baselineVersionId!==p.baselineVersionId||plan.baselineDeploymentId!==p.baselineDeploymentId))||
    c.sourceRevision!==p.sourceRevision||c.capsuleHash!==p.capsuleHash||plan.recordHash!==p.planHash||
    c.activatedVersionId!==p.versionId||c.activatedDeploymentId!==p.activationId||
    c.qaVersionId!==p.qaVersionId||c.I0!==p.I0||c.C0!==p.alarmAt||c.C1!==c.C0+180000)fail();
 const body=JSON.stringify({strategy:'percentage',versions:[{version_id:p.baselineVersionId,percentage:100}],
  annotations:{'workers/message':'afw-finite-initial-restore-'+p.planHash}});
 if(restoreSend.bodyHash!==createHash('sha256').update(body).digest('hex')||
    restoreAck.deploymentId!==p.restoredId||restoreAck.sendHash!==restoreSend.recordHash||
    restoreAck.acknowledgedAt<c.C0||restoreAck.acknowledgedAt>=c.C1)fail();
 const {preconnectionId,sourceRevision}=c;
 const identityKey=owner+preconnectionId+':identity',identity=cleanup('Identity',closure.get(identityKey));
 const expected={planHash:p.planHash,capsuleHash:c.capsuleHash,enrollmentHash:enrollment.recordHash,
  preconnectionId,sourceRevision,qaVersionId:c.qaVersionId,actorId,I0:c.I0,C0:c.C0,C1:c.C1};
 if(Object.entries(expected).some(([k,v])=>identity[k]!==v))fail();
 const copies=closed?neverIssuedCleanupCopies({archive,capsule:c,plan,actorId,enrollment,restoreSend,restoreAck,restoration,closure}):
  [[identityKey,archive+'spent-owner-identity',closure.get(identityKey)]];
 const context=initialHash('afw.finite-connection-context.v1',{preconnection,stageApproval,predecessors:[],grant:null,notice:null});
 const prefix='afw.finite-policy-effect.v1:';
 let earliest=Math.max(ack.acknowledgedAt,approval.approvedAt,ticketUse.consumedAt),head;
 for(const [effect,resource] of [['upload',p.connectionVersionId],['activation',p.connectionId]]){
  const identityHash=effectId({kind:'connection',preconnectionId,sourceRevision,stage:'connection',effect});
  const key=prefix+identityHash+':';
  const send=decode('ConnectionSend',effects.get(key+'send'));
  const sendHash=digest('ConnectionSend',send);
  if(send.preconnectionId!==preconnectionId||send.sourceRevision!==sourceRevision||
     send.stage!=='connection'||send.effect!==effect||send.contextHash!==context||
     send.baselineVersionId!==p.versionId||send.baselineDeploymentId!==p.activationId||
     !Number.isSafeInteger(earliest)||send.issuedAt<earliest||send.deadline-send.issuedAt>5000||
     send.deadline>Math.min(c.C0,preconnection.expiresAt,preconnection.owner.accessExpiresAt,approval.expiresAt))fail();
  if(unconfirmed&&effect==='activation'){
   // Bind the exact historical request. Never submit or infer an ACK from a SEND.
   const expectedHash=p===unacknowledgedRead?'81ed7a4df76edc4da9df5903016a3c7283d7449d47d0a7686a44c6fe9a0d6525':
    '2807875b54131cc7b05d08fdf4053958425b7f7333dda31e40f39d9e10fd97a7';
   if(effects.has(key+'ack')||send.requestHash!==expectedHash)fail();
   head=JSON.stringify({identityHash,sendHash});
   copies.push([key+'send',archive+'spent-activation-send',effects.get(key+'send')]);
   continue;
  }
  const received=decode('ConnectionAck',effects.get(key+'ack'));
  if(received.sendHash!==sendHash||received.resourceId!==resource||received.acknowledgedAt<send.issuedAt||
     received.acknowledgedAt>=send.deadline)fail();
  earliest=received.acknowledgedAt;
  head=JSON.stringify({identityHash,sendHash});
  for(const k of ['send','ack'])copies.push([key+k,archive+'spent-'+effect+'-'+k,effects.get(key+k)]);
 }
 if(effects.get(prefix+'writer-head')!==head)fail();
 copies.push([prefix+'writer-head',archive+'spent-writer-head',head]);
 return copies;
}

// Closed observation 49178036225. A completed connection installation
// is not a grant. The owner's cleanup receipt must still prove never_issued.
const firstInstalledReadHistory=Object.freeze({
 "commandId": 7681682778,
 "qaVersionId": "37c658da-7c12-40b8-bc27-ce4dc865704c",
 "sourceRevision": "91c74b7b2a1a5b44a670d6db6f079662c04f8e2b",
 "initialInstanceId": "afw-finite-initial-00deb524680181a18d0580347e6895dce545f4aaa630c950338d341054088198",
 "I0": 1797200958000,
 "entryHash": "9c4625f01f8ec12ceac6e045add078c9e18f65925f1790c704d2755d0e2a1d37",
 "materialHash": "8a46b5b7dc2ce55f4039c6ff51e68739807936bbd0638c8bcc3045657515285b",
 "planHash": "3b2caba29bcae8a8206b03c5873ad95120025567d316e707a5b709d99929b7a8",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "bec8f241-b306-44bb-af71-c6b9a1a43a91",
 "activationId": "e32a069a-99cf-41e8-8434-df9f1cab07b2",
 "versionId": "6d9b9be9-8704-43c8-846d-746aee881167",
 "createdOn": "2026-12-13T22:29:47.527397Z",
 "alarmAt": 1797201858000,
 "connectionId": "e5890c9c-3389-400b-b0e8-ea0054e1dcb1",
 "connectionVersionId": "d2bc8032-d752-4e5b-8cdb-c1510f6c8fed",
 "connectionCreatedOn": "2026-12-13T22:30:58.015827Z",
 "endedAt": "2026-12-13T22:29:54.397Z",
 "restoredId": "26b6cda9-f034-40ab-98cf-cf992bb3bb38",
 "recoveredAt": "2026-12-13T22:44:29.833758Z",
 "claimHash": "f915dd027ca3f7bfbec3ecbefd0fbaac500c7275fc847ba76153c11f22ed2d5e",
 "capsuleHash": "36165c5326900f95c9ea08572815efd6c5f24febd68e4254df1842e4064cb1bd",
 "receiptHash": "65721e9e84bf52967911bfff94e7ac0dd70e296f62396041a2a2164f6cfc1248",
 "observedAt": 1797201887737,
 "activationAt": "2026-12-13T22:29:53.404482Z",
 "connectionAt": "2026-12-13T22:31:04.808968Z"
});
// Closed observation 49189416909. Only the immediate predecessor is
// eligible for archival. Older history is evidence, never current authority.
export const previousInstalledReadHistory=Object.freeze({
 "commandId": 7682993586,
 "qaVersionId": "95908c41-e911-4afa-98a2-6938e7db5f14",
 "sourceRevision": "d6bba54e83dadadb0032139c1dcf1da77a64e53c",
 "initialInstanceId": "afw-finite-initial-7f6cc7aacb2e8d15c3199c7929bb9f5ef0cffa1decaff246406031391c579be5",
 "I0": 1797206142000,
 "entryHash": "fc89788070dfa2041ec409e774dd86c3df21abfc13b13ff5ccb471707ad5b9b9",
 "materialHash": "b969a92560b5baa29dfe1f68767a99583597340cea7111a2bfb14c45dcb5e74e",
 "planHash": "18c290ae009fcbd6020d32da4e737fb0eb6b3cc10790c236d5c1f5d560f9afe6",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "26b6cda9-f034-40ab-98cf-cf992bb3bb38",
 "activationId": "a179da45-d385-4b94-8f61-e9118f9cac21",
 "versionId": "d8422133-f136-4d45-be88-3203ae78db9d",
 "createdOn": "2026-12-13T23:56:05.01067Z",
 "alarmAt": 1797207042000,
 "connectionId": "699995f5-567c-42ce-837b-7517f7f8c58f",
 "connectionVersionId": "68169043-edf8-49fd-904d-bba4a200234f",
 "connectionCreatedOn": "2026-12-13T23:56:50.867597Z",
 "endedAt": "2026-12-13T23:56:12.581Z",
 "restoredId": "9c2318d9-f185-4401-b663-769f4f546df8",
 "recoveredAt": "2026-12-14T00:10:55.572128Z",
 "claimHash": "b973c271174c862472e8e21c65aba6c7ae04ba9825adf7eb719c039ba803241c",
 "capsuleHash": "375341d041f0f9f2ee63b0af26458e923737de561868080312b3a2f27bcd64eb",
 "receiptHash": "f7be9ec0e2bd2b7b1047f4064d8bbd1837733692025241dda8a60bde06fc1daa",
 "observedAt": 1797207128367,
 "activationAt": "2026-12-13T23:56:11.634507Z",
 "connectionAt": "2026-12-13T23:56:55.284022Z"
});
// Terminal activation, never a grant. The previous records only link the
// closed history. Only the most recent exact installation is selectable.
export const installedReadHistory=Object.freeze({
 "commandId": 7684918239,
 "qaVersionId": "08445908-92ae-4af5-ba97-47d1e6685a42",
 "sourceRevision": "e5eec789bea4f271c5a852e217629b7a41cbd6a1",
 "initialInstanceId": "afw-finite-initial-04c9a58dae31150c03223ce100d0a7cc2b0edd4bfe4c4a345b9a7bc84f3ff053",
 "I0": 1797212939000,
 "entryHash": "550d32598af2459e98ed380dbc35e4a92b4ce6e74ed45f77a730a478ee7a708d",
 "materialHash": "7b6b3c942203ada38e830c45edbefb1a1895727a3381b5fd8183e39d5ee46480",
 "planHash": "ac921fab65eaba26ea13747d1b30d666215f974285df57e0f7b607a1845b28e2",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "9c2318d9-f185-4401-b663-769f4f546df8",
 "activationId": "e3706033-d0d0-4c41-ae3e-5d7d7c5f17c6",
 "versionId": "195918b4-ef5a-49c1-b23e-289c961c59b2",
 "createdOn": "2026-12-14T01:49:23.827559Z",
 "alarmAt": 1797213839000,
 "connectionId": "e91a604e-3ba5-4ac6-924a-92106b4f0e14",
 "connectionVersionId": "eb4b7ed1-e8fe-463f-82b4-19f306b22ee8",
 "connectionCreatedOn": "2026-12-14T01:50:29.005022Z",
 "endedAt": "2026-12-14T01:49:31.508Z",
 "restoredId": "361e4061-3cc7-4263-8572-d2d419256ddd",
 "recoveredAt": "2026-12-14T02:04:15.089183Z",
 "claimHash": "c56edf8949728d7aa4d2f0bac1095eae94e85bdc6bfda6f7f43155f5929c76d7",
 "capsuleHash": "19b3185367f92342a0dd7eca2fceb6ae900fd72589acb9bac890df1d427009e4",
 "receiptHash": "6aa4ec3116d9f14c996463f25eed187db33be9b83ca9ec4524157d2693816549",
 "observedAt": 1797213987472,
 "activationAt": "2026-12-14T01:49:30.303088Z",
 "connectionAt": "2026-12-14T01:50:35.302557Z"
});
export function isRestoredInstallation(proof){
 return proof===installedRead274||proof===installedRead258||proof===installedRead252||proof===installedRead250||proof===installedRead245||proof===alarmPreparation||proof===installedReadHistory||proof===reconnectHistory||proof===timedReadHistory||proof===interruptedAuthorizationHistory||(proof!==revokedRead247&&isSealedConsent(proof));
}
export function verifyInstalledReadChain(rows,connection,before){
 const p=installedReadHistory,prior=previousInstalledReadHistory,at=Date.parse(p.recoveredAt);
 const history=[firstInstalledReadHistory,prior,p];
 let previous=restoredAckHistory;
 for(const row of history){
  if(row.baselineDeploymentId!==previous.restoredId||row.baselineVersionId!==previous.baselineVersionId||
     row.I0<=previous.I0+1080000||row.alarmAt!==row.I0+900000||
     !(row.alarmAt<=Date.parse(row.recoveredAt)&&Date.parse(row.recoveredAt)<=row.observedAt&&row.observedAt<row.I0+1080000))fail();
  previous=row;
 }
 for(const key of ['commandId','initialInstanceId','entryHash','receiptHash','claimHash','materialHash','restoredId']){
  if(new Set(history.map(row=>row[key])).size!==history.length)fail();
 }
 if(p.alarmAt!==p.I0+900000||at<p.alarmAt||at>p.observedAt||p.observedAt>=p.I0+1080000||
    before<=p.I0+1080000||p.baselineDeploymentId!==prior.restoredId||p.baselineVersionId!==prior.baselineVersionId||
    rows?.[1]?.annotations?.['workers/message']!=null||
    rows?.[2]?.annotations?.['workers/message']!=='afw-finite-initial-activate-'+p.planHash||
    rows?.[3]?.annotations?.['workers/message']!=='afw-finite-initial-restore-'+prior.planHash)fail();
 return verifyChain(rows,connection,before,p,'afw-finite-initial-restore-'+p.planHash,
  p.connectionAt,p.activationAt,prior.recoveredAt);
}

// Closed observation 49311414741. Activation was journaled, but never
// acknowledged. This frozen predecessor can only be archived, never replayed.
export const unacknowledgedRead=Object.freeze({
 "entryHash": "68e7dcc43e1af7b8001a450ffed7c0e5e3b9103bf9c8c44ace4b7dbfc3650929",
 "commandId": 7700218800,
 "sourceRevision": "8c796607a24a0fc74947397826baac3a7e7f5297",
 "initialInstanceId": "afw-finite-initial-6742b3f819ed7d17406bb9d0a535389eba322977051cc5cc663ff09b5e81c4a7",
 "I0": 1797254314000,
 "qaVersionId": "7b924751-eef3-45ce-ab0a-fc649ac125c3",
 "materialHash": "54ac35f27d6f3089b3e8e386ea14d0b023264560aa1408a3102cb24a0bada85b",
 "claimHash": "885bcb110d69ce0ae26d41da341760c389b356b2b91436a5fc0d4ac943547499",
 "planHash": "16ca0fd81b92b12c6432d4b31e1b5b18e03c55c4f0285b6eca5529d1652dbd0f",
 "capsuleHash": "a39afc565241372c563096812c04520880acf57eaa9a65f2c2f3ecd50e84c1d0",
 "receiptHash": "dc1b7c4966abcb9ecf184cba8b5e6c5afc0e6f8cd2f891cc2c00eafb069a6691",
 "observedAt": 1797255303287,
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "361e4061-3cc7-4263-8572-d2d419256ddd",
 "activationId": "87441863-3c24-437c-bf33-066f1ece6034",
 "activationAt": "2026-12-14T13:19:10.01483Z",
 "versionId": "f2aa8124-5014-4e2b-9427-7e1a1035621e",
 "createdOn": "2026-12-14T13:19:02.574036Z",
 "alarmAt": 1797255214000,
 "connectionVersionId": "900a3a41-beb4-4db3-8bf5-f58bfd7abb86",
 "connectionCreatedOn": "2026-12-14T13:20:22.306407Z",
 "endedAt": "2026-12-14T13:19:11.540Z",
 "restoredId": "f53ee77d-e2a5-4a62-b48b-99b1ccc0527c",
 "recoveredAt": "2026-12-14T13:33:48.992629Z"
});
// Closed observation 49881653649. Version 222 was uploaded, never served.
// Only the initial restoration has a receipt. Neither permission nor activation
// can be reconstructed from these historical pins.
export const inactiveRead222=Object.freeze({
 "entryHash": "d3d293b9190b06d73a773877f39339a41f4b0f9ac1ffa30a730588e736c6db75",
 "commandId": 7779470084,
 "sourceRevision": "dc86883f338e7a25c262c7844ece5f806ed0d6fb",
 "initialInstanceId": "afw-finite-initial-0bf9bd426a09291a829a8b5382352442b837a722c1d73bc7b6522cadd81525a5",
 "I0": 1797441629000,
 "operationDeadline": 1797441663611,
 "qaVersionId": "f75ef29b-86fa-4e28-bb98-f3d020152c4e",
 "materialHash": "fa8d7c4bf9f551361eda5a665f2d087775bd300277577d0cfc75fd3118387409",
 "claimHash": "3508112dc39fbb5c0beee16393114b1f21e80061c0a242afd972f263717bb68a",
 "planHash": "fbbdad652df1443511b4ca6c165643564861f600a2ab545ec9cea33835c9fcce",
 "capsuleHash": "42c30753a70de2f5f2ab0659e255908b69602b7a5bd1d135475a70e1cbc90225",
 "receiptHash": "a5cd48a519412cfdb7b182c816f4ea59d27c87f9637f7b396defdb21bd189569",
 "observedAt": 1797442618800,
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "f35db5d9-a168-436e-ae59-c7e0548c8203",
 "activationId": "727e8e18-3f17-4c6e-b0bc-6f4faa9e5ff5",
 "activationAt": "2026-12-16T17:20:57.355743Z",
 "versionId": "52961fb9-1e83-43a7-b2c4-ef5e24800976",
 "createdOn": "2026-12-16T17:20:47.34758Z",
 "alarmAt": 1797442529000,
 "connectionVersionId": "3d117105-60ce-4882-b124-66a5537fefc4",
 "connectionCreatedOn": "2026-12-16T17:22:25.0082Z",
 "endedAt": "2026-12-16T17:20:59.162Z",
 "restoredId": "cbfa9bae-96a7-48a1-b574-4db78848b281",
 "recoveredAt": "2026-12-16T17:35:49.550302Z"
});
export function isUnconfirmedRead(p){
 return p===unacknowledgedRead||p===inactiveRead222;
}
export function verifyUnacknowledgedRead(rows,connection,before,p=unacknowledgedRead){
 if(!isUnconfirmedRead(p))fail();
 const prior=p===inactiveRead222?interruptedReadHistory:installedReadHistory;
 return verifyUnservedChain(rows,connection,before,p,prior,p.connectionVersionId,p.connectionCreatedOn,p===inactiveRead222);
}

// Closed observation 50915698357. The upload ACK was durable.
// There was no activation SEND and no traffic for 236. The earlier
// restoration of 234 is a predecessor, never a current deployment.
export const inactiveUpload236=Object.freeze({
  "entryHash": "fd560199ec98ac66e63894c5b544096d4692e7e0b7afde524dbe59744de6b94c",
  "commandId": 7920732381,
  "sourceRevision": "d21d98e9e81a1de305f9e1adbc944387c43aa8d3",
  "initialInstanceId": "afw-finite-initial-2f95ad5ccc21cd5c6fdc0ffc1878ed7f2981acf07967fc901db19a75f4aae882",
  "I0": 1797874140000,
  "operationDeadline": 1797874174454,
  "qaVersionId": "7abf6f07-0573-4b8e-9623-241ac60946e4",
  "materialHash": "e5f2d5258819b424f56569b502f72f5a2ff72c88c7566810f2c49d80d1df477f",
  "claimHash": "d9356cbf0bc8fcb7434406c843914fbd06dbf5c0a3314f42d4ab25d39dd02b75",
  "planHash": "d438be9217e1f0f81a4268a34cf03c3a7385786532a963fda0991b2b009575b6",
  "capsuleHash": "736de8d65d332d6c26b7eb7571fed8e32535d0d1de81f0aec98f937e0e13e428",
  "receiptHash": "fb731d9f3ff0dba4d6499705773e165969ba3b947bf41e93598bb9c320a3377a",
  "observedAt": 1797875072022,
  "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
  "baselineDeploymentId": "ca56d9b4-6a5b-4a16-ab5c-85eb62f016a2",
  "activationId": "9445b29a-a7c3-4f19-8155-2b273b3f382a",
  "activationAt": "2026-12-21T17:29:20.891803Z",
  "versionId": "091cadf4-d0ec-4b6f-8394-d7c1cb3e3e2f",
  "createdOn": "2026-12-21T17:29:14.974956Z",
  "alarmAt": 1797875040000,
  "endedAt": "2026-12-21T17:29:22.035Z",
  "restoredId": "c05cbadf-3b29-436c-bd3a-f12e5522a74f",
  "recoveredAt": "2026-12-21T17:44:12.28168Z",
  "inactiveVersionId": "844102df-4f2a-44f9-ac92-c0fa52305578",
  "inactiveCreatedOn": "2026-12-21T17:31:40.278745Z"
});
// Closed custody run 51351314138 saw an upload ACK for 239, no activation
// send, and the independent restoration of the baseline after serving 238.
export const inactiveUpload239=Object.freeze({
  "entryHash": "37beb526bff72c96e7adc9713fa406d4c38b900062eb54a9763072cf8913abd5",
  "commandId": 7992852425,
  "sourceRevision": "d8404775c0a2c4982ee0591216992edc091ff1c6",
  "initialInstanceId": "afw-finite-initial-f30cba1029871e3755361a708da03d697f4407c215aa71a33156a1c6f8ccd1e0",
  "I0": 1798029491000,
  "operationDeadline": 1798029526010,
  "qaVersionId": "c21efc13-4865-47e0-a1e1-6460ee8f6805",
  "materialHash": "0da1308bbb80e23f2a1b0e9a377ad4823643e923e588fd41dd3f807ed4b5e904",
  "claimHash": "3ccf3378b7f969dff20fe4b652cc166af85a585d34d13b706d6f6123037f6f7f",
  "planHash": "c215c9e4d659d003396fa4ac5e91ee9deecd1c5cfe4ff955401afaa80234ea1a",
  "capsuleHash": "ed3253489bbad083103e937838513ba001ce0151cfd2cd6572c5ef07bcb03fd1",
  "receiptHash": "7969069fc520bd7a130487e08b03e9cafa6a45c11003a91a7764fb0f9af2fd0c",
  "observedAt": 1798030423627,
  "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
  "baselineDeploymentId": "d7151088-0b82-452f-aa69-2cbb3caccd72",
  "activationId": "ea6a69ca-39ad-43fc-9bcc-9e0bb75e5a29",
  "activationAt": "2026-12-23T12:38:34.131227Z",
  "versionId": "a7940b3c-59e5-4539-91be-79ba822de8eb",
  "createdOn": "2026-12-23T12:38:27.355367Z",
  "alarmAt": 1798030391000,
  "endedAt": "2026-12-23T12:38:35.810Z",
  "restoredId": "6e47b079-cd88-4554-af43-f818ad477600",
  "recoveredAt": "2026-12-23T12:53:24.696128Z",
  "inactiveVersionId": "0dbcbace-6d3c-4aca-8e8a-e9fc9673f0bc",
  "inactiveCreatedOn": "2026-12-23T12:40:24.444382Z"
});

// Closed run 52386399319 recorded the 256 upload ACK and no activation SEND.
// Retain the entire 254 → 255 → 166 chain and reject any traffic to 256.
export const inactiveUpload256=Object.freeze({
  "entryHash": "00fa432cda2b38a4ca6cf1c9ceac428b7a2c20ce5029837cae03c65fb1fb6f5f",
  "commandId": 8162648930,
  "sourceRevision": "5953f99970f7a5df60eec1855522610e68da31f0",
  "initialInstanceId": "afw-finite-initial-01b0e12d09aa6e34afe8a32619098364329327f9fa894e3c03e30a9bbbf5a333",
  "I0": 1798488124000,
  "operationDeadline": 1798488157401,
  "qaVersionId": "4bb68046-112a-41a8-a6fc-97a44ce3659a",
  "materialHash": "b403e41ca2e8b3ebd1b7d1553215befaa9076d37c98bbb48fc3a561b4b2a711f",
  "claimHash": "d5b6d2c9c8fef46e9ed7b375199a1851598c42ed591000e1b588cd2d92587d9b",
  "planHash": "8064981953a03c538980de148055993a8487bc07a9fda8c74ace1c47dc774ca9",
  "capsuleHash": "4f0cd56ea6611af8479c0986e3898371065aa6f920c5edb675e4dbe6af1897fc",
  "receiptHash": "7a6d7907dafca051fbdde4644f4f66b8f844690c28092d2c87be56e25cd683f2",
  "observedAt": 1798489062208,
  "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
  "baselineDeploymentId": "5225f825-af55-4519-b60b-28d080c7aabe",
  "activationId": "34b6c782-f885-4aa1-a3b0-f14c96ec3eeb",
  "activationAt": "2026-12-28T20:02:29.007697Z",
  "versionId": "5504dc18-3980-4ced-b948-a3aa9fafbd79",
  "createdOn": "2026-12-28T20:02:21.395493Z",
  "alarmAt": 1798489024000,
  "endedAt": "2026-12-28T20:02:30.566Z",
  "restoredId": "244500f5-bba7-4038-b802-87128bcf9574",
  "recoveredAt": "2026-12-28T20:17:20.061753Z",
  "inactiveVersionId": "ce9ca929-383c-4363-b40f-28553fa41944",
  "inactiveCreatedOn": "2026-12-28T20:04:04.176922Z"
});

export function inactiveUploadFor(commandId){
 if(commandId===inactiveUpload256.commandId)return inactiveUpload256;
 if(commandId===inactiveUpload239.commandId)return inactiveUpload239;
 if(commandId===inactiveUpload236.commandId)return inactiveUpload236;
 return null;
}

export function verifyInactiveUpload(rows,initial,connection,before,p){
 const prior=p===inactiveUpload256?revokedRead254:p===inactiveUpload239?expiredForm237:p===inactiveUpload236?expiredRead234:null;
 if(!prior)fail();
 const uploaded=p===inactiveUpload256?256:p===inactiveUpload239?239:236;
 if(initial?.number!==uploaded-1||initial.id!==p.versionId||initial.created_on!==p.createdOn||
    !Array.isArray(initial.urls)||initial.urls.length||connection?.number!==uploaded||
    new Set([p.baselineVersionId,p.versionId,p.inactiveVersionId,p.qaVersionId]).size!==4)fail();
 return verifyUnservedChain(rows,connection,before,p,prior,p.inactiveVersionId,p.inactiveCreatedOn,true);
}

export function verifyInactiveUpload236(rows,initial,connection,before){
 return verifyInactiveUpload(rows,initial,connection,before,inactiveUpload236);
}

function verifyUnservedChain(rows,connection,before,p,prior,versionId,createdOn,strict){
 if(strict&&!(p.commandId>prior.commandId&&p.I0<Date.parse(p.createdOn)&&
    Date.parse(p.createdOn)<Date.parse(p.activationAt)&&Date.parse(p.activationAt)<=Date.parse(p.endedAt)&&
    Date.parse(p.endedAt)<p.operationDeadline&&p.operationDeadline<p.alarmAt&&
    Date.parse(p.endedAt)<Date.parse(createdOn)))fail();
 if(!Number.isSafeInteger(before)||before<=p.I0+1080000||p.I0<=prior.I0+1080000||
    p.baselineDeploymentId!==prior.restoredId||p.baselineVersionId!==prior.baselineVersionId||
    p.alarmAt!==p.I0+900000||!(Date.parse(p.activationAt)<Date.parse(createdOn)&&
    Date.parse(createdOn)<p.alarmAt&&p.alarmAt<=Date.parse(p.recoveredAt)&&
    Date.parse(p.recoveredAt)<=p.observedAt&&p.observedAt<p.I0+1080000)||
    connection?.id!==versionId||connection.created_on!==createdOn||
    !Array.isArray(connection.urls)||connection.urls.length||!Array.isArray(rows)||rows.length!==3)fail();
 // No intervening deployment of the read version, even for one percent.
 const expected=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ];
 for(const [i,[id,version,at,msg]] of expected.entries()){
  const d=rows[i];
  if(d?.id!==id||d.created_on!==at||d.strategy!=='percentage'||d.annotations?.['workers/message']!=='afw-finite-initial-'+msg||
     !Array.isArray(d.versions)||d.versions.length!==1||d.versions[0]?.version_id!==version||d.versions[0].percentage!==100)fail();
 }
 return {deploymentId:p.restoredId,versionId:p.baselineVersionId};
}

// Closed custody 49352481159. Historical only. A fresh owner decision is required.
export const expiredFormHistory=Object.freeze({
 "commandId": 7707032609,
 "initialInstanceId": "afw-finite-initial-eceba0a1157c33f073a563060f25fed875d40d4b089b63976606e63f1e2e9ad9",
 "sourceRevision": "24873b7209afeaf756e76c59dcb0cfa9b13b1408",
 "qaVersionId": "6eef9436-bffa-4377-8100-38ffd30c0934",
 "I0": 1797267603000,
 "entryHash": "005a6873389d7581e8eba05bbbdf9c07e66c80ee66676f6f6c1d6f40f29c2a15",
 "materialHash": "511c167ef12bd24bf746830b70662ecd1c6c41c785ffe553e3613ad8f5451dd9",
 "planHash": "aefe4c5877d2eed6ad7c42556e97126468a7b530a58686c54eb3b13289abeef7",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "f53ee77d-e2a5-4a62-b48b-99b1ccc0527c",
 "activationId": "4abce6cd-ecd5-49ca-ac3e-ecad00073226",
 "activationAt": "2026-12-14T17:00:46.579702Z",
 "versionId": "42ff90d7-c5f5-40ca-8575-fc937e4fdafd",
 "createdOn": "2026-12-14T17:00:37.434876Z",
 "endedAt": "2026-12-14T17:00:48.442Z",
 "alarmAt": 1797268503000,
 "restoredId": "793fccdb-1a49-4996-9eb1-f1c086f0b0b7",
 "recoveredAt": "2026-12-14T17:15:19.74701Z",
 "claimHash": "111b0c3e7cdc29df3c605af02e16dea9a5e6b91a5e1d4f4185a634af3db9267f",
 "receiptHash": "5f3c32b919cf8cdf1a1daf605cb2e0456b2b53a446812fada1d0a9d59074127a",
 "capsuleHash": "bd6ad017fd04e549d2e7ac65239f167a6cb4ec09f47b0c08971d04878b49a6d0",
 "observedAt": 1797268527282
});
// Closed custody 50745425091, canary 231. Its restoration ended the preparation,
// never a grant. Check the unused GET records again inside the storage transaction.
export const expiredForm231=Object.freeze({
 "entryHash": "7d79e6b0fe566c3ab96ad57a38e0848b420038535c2c19167a717aac86c327d6",
 "commandId": 7901094052,
 "sourceRevision": "e4b84484f6a40fa637c9a841ae3dab93ced591d7",
 "initialInstanceId": "afw-finite-initial-5cd7b2ec41f701c8e60570b464641f6ec6103740d11de8eebaa89bce9748f31a",
 "I0": 1797825570000,
 "operationDeadline": 1797825603147,
 "qaVersionId": "6f0ed64c-13f0-488b-ac18-6b8d190ae6e3",
 "claimHash": "ba19bf62c29fe0e75bf4e23210aa95e521f3b842b70bb90eca8b6727dcecc561",
 "materialHash": "f0b36ab851fbd21ab4e306606b319e43a08edd8c762d7b136ce57a7661d4fb1b",
 "planHash": "c7832779f64f957c833fb01ce9a4a5a247fb469144c5de5f1fb70d3c84f64f6b",
 "capsuleHash": "2eb642eadb7dcbde17033a567d0d083cfdec435d1c812c4cc20de095b2a41fba",
 "receiptHash": "27ce4bca11418a6a7a9f05b53604042e94318376e5644bf397b027e0366dcf96",
 "observedAt": 1797826484158,
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "72c16ae5-af2d-4f38-8ae4-ccb109d922da",
 "activationId": "b88ae40e-3875-4d51-bd25-a636334255f2",
 "activationAt": "2026-12-21T03:59:47.669333Z",
 "versionId": "4aa338c7-25f8-4fda-abc9-7bf9b3d1588e",
 "createdOn": "2026-12-21T03:59:42.089559Z",
 "alarmAt": 1797826470000,
 "endedAt": "2026-12-21T03:59:48.705Z",
 "restoredId": "1324d4c8-6ddf-4215-9ebb-7266949e1e8c",
 "recoveredAt": "2026-12-21T04:14:38.159656Z"
});
// Closed custody 50814716222. The two expired forms are distinct.
// Recheck ticket, project and source together. Neither GET is consent.
export const expiredForm232=Object.freeze({
 "entryHash": "3a72ae428b5d0b521873c266e1aec51682a207b134e179f0a8f1f5773ce377e5",
 "commandId": 7905108381,
 "sourceRevision": "3bee901b8fe37c552f247cb48c0484c6dcb9a30b",
 "initialInstanceId": "afw-finite-initial-d118b08c0de6e64909991b619cc8dc42347f3fe8a051414c5ba305e21279a58d",
 "I0": 1797838562000,
 "operationDeadline": 1797838595643,
 "qaVersionId": "ffc99d87-dd2b-487b-826f-9b52b66d84e7",
 "claimHash": "28913daf8e54a035b0cccd8d45cc8ad8f46080e196ef346ea1791360ac1159d8",
 "materialHash": "650eef003c290e9cf7057afe924352d71078c4750bf9230c49fa270bcbd8c91a",
 "planHash": "5ac7bb9074fe6c5194e248ae1881f35a8788609925611e882bfa38fe0f2511cc",
 "capsuleHash": "e6f6d46a4870464bb763fe3ea2697d3494170c1f754bf54bc43fc031d73d2338",
 "receiptHash": "16d9e5f5c49a82283fd3790048e103891e132fa465f05a8f8dad2ae233296aba",
 "observedAt": 1797839476870,
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "1324d4c8-6ddf-4215-9ebb-7266949e1e8c",
 "activationId": "46c4f606-b32f-4629-8c4a-49bea4b8db79",
 "activationAt": "2026-12-21T07:36:19.944152Z",
 "versionId": "b634b2ff-d535-4e94-93ef-1b6766ccbf76",
 "createdOn": "2026-12-21T07:36:14.614358Z",
 "alarmAt": 1797839462000,
 "endedAt": "2026-12-21T07:36:20.899Z",
 "restoredId": "b058c5e7-952e-4467-a35a-df9f0940cd05",
 "recoveredAt": "2026-12-21T07:51:10.484514Z"
});
// Closed custody 50943930308. Linked keys are diagnostic only. The writer
// revalidates all three original rows and rejects any approval or ticket use.
export const expiredForm237=Object.freeze({
  "entryHash": "d6c08ea026254ed8d2084f44f40e5551c30b928b0f5f6a6556cde21d2b08196e",
  "commandId": 7930560701,
  "sourceRevision": "06135c3786bba1085b5f0b42ce895277e354b78e",
  "initialInstanceId": "afw-finite-initial-7efd1700086ac0c86c5a1709c9814705d4dc853223d08261d7a08155a38ee7ef",
  "I0": 1797896453000,
  "operationDeadline": 1797896486712,
  "qaVersionId": "5a32ef87-97a8-4ec3-a880-482851d13e4a",
  "claimHash": "396223844260d2ab89cb580ed99165525c0f7b6219abd0047e44cbadf82dcf76",
  "materialHash": "848ff0f7198e006871468e5eb9a67d921de200c78efd3788e90a74ef7d339849",
  "planHash": "416984060e1449c2abaf350348921e2d8f6c297dcfdf1508b635490922beaec8",
  "capsuleHash": "a9706ad2c50d0f263ad3e2aa9427d451d3e9689d0f564f19f2e99108c895e0d5",
  "receiptHash": "b70ab86010fbebe351cc88a097a9e5db71f77c56e115132904547109249df955",
  "observedAt": 1797897368512,
  "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
  "baselineDeploymentId": "c05cbadf-3b29-436c-bd3a-f12e5522a74f",
  "activationId": "47feb593-c8f9-45ce-b45d-010c2a509119",
  "activationAt": "2026-12-21T23:41:15.280571Z",
  "versionId": "c83885d2-882b-4745-9b63-d451420b791d",
  "createdOn": "2026-12-21T23:41:08.259358Z",
  "alarmAt": 1797897353000,
  "endedAt": "2026-12-21T23:41:17.324Z",
  "restoredId": "d7151088-0b82-452f-aa69-2cbb3caccd72",
  "recoveredAt": "2026-12-21T23:56:01.057194Z"
});
// Closed custody 51437637413. Historical GET only, never an approval for a successor.
export const expiredForm240=Object.freeze({
  "entryHash": "0b332d62e4b6f5b81614b483911bf71e2d5c1ddc3c6efdbbade563657d929e49",
  "commandId": 8007401242,
  "sourceRevision": "4a10218b3a49d3724bac6a4e67e97073f4f1c228",
  "initialInstanceId": "afw-finite-initial-1d80b5b41d685bacffe3d03806843cc47c17c79e1ee9f26047946462b5a64355",
  "I0": 1798057107000,
  "operationDeadline": 1798057141745,
  "qaVersionId": "cac8cb98-aa89-4234-af81-ee27be225aec",
  "claimHash": "2244d4fd4d93aeaba6e0ea16fea09ca8a6402e20195fe0b30cd658c1ad8bcb0c",
  "materialHash": "b6a559ec1cf212fc0c8a30b83665f327165e0f753381182878043ddc934be0fb",
  "planHash": "f20d85bb8254970d8d273098b6f3ae94263f23da986767c10f30d26f31048776",
  "capsuleHash": "c4e72ac2a01f9e917761025af81888fbaa18f2e52919c12e9fe59d3681dca448",
  "receiptHash": "273d010a87ad006efa445bac8760ebb28898b8489f2bbff9fabca5ef7fbd25d6",
  "observedAt": 1798058022818,
  "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
  "baselineDeploymentId": "6e47b079-cd88-4554-af43-f818ad477600",
  "activationId": "29b3ff9d-041b-4c2b-8eea-f4c209abddac",
  "activationAt": "2026-12-23T20:18:49.665311Z",
  "versionId": "ab06f4b4-479f-43ce-aba9-26b3e4797e1f",
  "createdOn": "2026-12-23T20:18:42.411394Z",
  "alarmAt": 1798058007000,
  "endedAt": "2026-12-23T20:18:52.316Z",
  "restoredId": "b8f2a0c0-d4cb-44b3-943b-6f08be9e01bc",
  "recoveredAt": "2026-12-23T20:33:35.977678Z"
});
// Closed inspection 51461948781 found a spent choice on 241 before
// enrollment. The immutable chain is evidence only. Every original row
// must be checked again within a separately admitted successor.
export const spentForm241=Object.freeze({
  "entryHash": "e4313db09dc28573fa9aa782b310f770fbc1dc10d9257c46482d441c0246a494",
  "commandId": 8010554878,
  "sourceRevision": "56bb846b86579a3287f814c50f32efb40c3ec192",
  "initialInstanceId": "afw-finite-initial-7f580babc73687ae1c945675a5112cf2886be7197bde0be51b49c91ffcf3348b",
  "I0": 1798063388000,
  "operationDeadline": 1798063422698,
  "qaVersionId": "96701aad-ce89-419c-84c5-4c8d89eb76e1",
  "claimHash": "671f2fb8e76a0a9365a414efe580f50d21fc30a9c78c5c015fc3fe61eedf9a64",
  "materialHash": "347d0a20ac307fdf0324fa8a647ae39f56f97a9fec7eebdbb2fc1e468a525c93",
  "planHash": "2217910d71b8b86f53ded5f301e06267ab3202d0535a4757529674332e99490f",
  "capsuleHash": "2c1e9445ef9356615d74748ce2399e1d1d3499bf7ee597769968e8ddcb037d69",
  "receiptHash": "457a52453c88feffa1afe766193cfd9597cf7f699bc097ca085a843cddea2611",
  "observedAt": 1798064304206,
  "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
  "baselineDeploymentId": "b8f2a0c0-d4cb-44b3-943b-6f08be9e01bc",
  "activationId": "f07a9227-9c1e-4de1-b108-30881ecfaa30",
  "activationAt": "2026-12-23T22:03:29.397966Z",
  "versionId": "2cd2e7ad-b715-4e2f-9179-4529b717f79c",
  "createdOn": "2026-12-23T22:03:23.957613Z",
  "alarmAt": 1798064288000,
  "endedAt": "2026-12-23T22:03:30.601Z",
  "restoredId": "7040d619-f37a-4957-8ab9-d7ad73ee5d5c",
  "recoveredAt": "2026-12-23T22:18:17.513749Z"
});
export function verifyExpiredFormChain(rows,before,p=expiredFormHistory){
 const prior=p===expiredFormHistory?unacknowledgedRead:p===expiredForm231?consumedRead230:p===expiredForm232?expiredForm231:
  p===expiredForm237?inactiveUpload236:p===expiredForm240?inactiveUpload239:p===spentForm241?expiredForm240:
  p===expiredForm248?revokedRead247:p===expiredForm263?exchangedRead262:null;
 if(!prior)fail();
 if(!Number.isSafeInteger(before)||before<=p.I0+1080000||p.I0<=prior.I0+1080000||
    p.baselineDeploymentId!==prior.restoredId||p.baselineVersionId!==prior.baselineVersionId||
    p.alarmAt!==p.I0+900000||!(p.I0<=Date.parse(p.createdOn)&&Date.parse(p.createdOn)<Date.parse(p.activationAt)&&
    Date.parse(p.activationAt)<=Date.parse(p.endedAt)&&Date.parse(p.endedAt)<p.alarmAt&&p.alarmAt<=Date.parse(p.recoveredAt)&&
    Date.parse(p.recoveredAt)<=p.observedAt&&p.observedAt<p.I0+1080000)||
    !Array.isArray(rows)||rows.length!==3)fail();
 const expected=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt,'restore-'+p.planHash],
  [p.activationId,p.versionId,p.activationAt,'activate-'+p.planHash],
  [prior.restoredId,prior.baselineVersionId,prior.recoveredAt,'restore-'+prior.planHash]
 ];
 for(const [i,[id,version,at,msg]] of expected.entries()){
  const d=rows[i];
  if(d?.id!==id||d.created_on!==at||d.strategy!=='percentage'||d.annotations?.['workers/message']!=='afw-finite-initial-'+msg||
     !Array.isArray(d.versions)||d.versions.length!==1||d.versions[0]?.version_id!==version||d.versions[0].percentage!==100)fail();
 }
 return {deploymentId:p.restoredId,versionId:p.baselineVersionId};
}

// Closed custody run 49376174084. Historical proof only, never an admission or a new grant.
export const preparedReadHistory=Object.freeze({
 "commandId": 7710389993,
 "qaVersionId": "a3f2bc66-2cbb-4a64-aac1-981f9d3eb3e5",
 "sourceRevision": "148c1389dc524ce0b1d830dc43eebb32ad94c7a7",
 "initialInstanceId": "afw-finite-initial-d4fabbcca343702cefb9a2cb715df1a0e18dd0fe526f6b251cbbca88d3d5f7d9",
 "I0": 1797274635000,
 "entryHash": "7c528b1a930c87b3fdcc01062b370161a941327fa06ab72f25d9732675c91cc1",
 "materialHash": "6f83834a1f0f0962dd3e223b93881407752ea26c57fc4bac200e6863f9164227",
 "planHash": "0348a879fdf825874fc7b39a652eefe0b1afaa6607793c39f2d98f673c4840db",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "793fccdb-1a49-4996-9eb1-f1c086f0b0b7",
 "activationId": "a8b3c0f9-ac51-4d67-a754-832e70d0961d",
 "versionId": "8ac87f9a-d69d-4cac-80a6-9106b9923156",
 "createdOn": "2026-12-14T18:57:36.226324Z",
 "alarmAt": 1797275535000,
 "connectionId": "283b1f6b-985d-491f-bdee-5a458e14e5a0",
 "connectionVersionId": "786933c2-ebf6-4ba6-8f0c-9678f3f370aa",
 "connectionCreatedOn": "2026-12-14T18:58:47.694669Z",
 "endedAt": "2026-12-14T18:57:43.566Z",
 "activationAt": "2026-12-14T18:57:42.020776Z",
 "connectionAt": "2026-12-14T18:58:52.423349Z",
 "restoredId": "a6dea87c-9eb9-4687-8186-f95fe75fd5d1",
 "recoveredAt": "2026-12-14T19:12:32.609039Z",
 "claimHash": "178bc4dac1879addfc2676abe0f9b89f339ae074e1c5cf2382d4d627d282ff4e",
 "capsuleHash": "44180d42cc6ef8ded6eaff52d7bba0cb93e4158afcf5e34a19cbd6b16bb94114",
 "stateHash": "45b12b131ed4b4769254520c894e9039347f60d94de9c9a7b37711de83ab586c"
});
// Only a named closed observation may identify the spent predecessor.
// Custody 49404422139. This entry is never a grant or launch instruction.
export const reconnectHistory=Object.freeze({
 "commandId": 7712933622,
 "qaVersionId": "f44e7153-87ab-402d-bf34-1107fa2b7d41",
 "sourceRevision": "fb9cd90ae155fb0d276fccde6c7cd78075238b4e",
 "initialInstanceId": "afw-finite-initial-314fad198414a8ad014b9cd47b1451e145a4fab35610e634ebc11defda24eeb3",
 "I0": 1797280228000,
 "entryHash": "e89522bdf82df3eea1aa4f5bc0250997c3ef53524ae267608a3d82ed07c72941",
 "materialHash": "0524789093c0c73e77391174fbc11c717281a4e0990ebecd393e608dd34c7a6b",
 "planHash": "ecc67c7c13e6708ec1c789b946985011a94b3ae0699d2f3a35ddf575e29612fc",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "a6dea87c-9eb9-4687-8186-f95fe75fd5d1",
 "activationId": "e6e68366-79c5-4e72-9f7e-42dc8fd4b47c",
 "versionId": "dd0f1a6a-e6c9-45f1-a4a9-1ff86a35c1cc",
 "createdOn": "2026-12-14T20:31:40.25653Z",
 "alarmAt": 1797281128000,
 "connectionId": "c062d0b1-63e5-4b22-94ce-75c9e331ca1e",
 "connectionVersionId": "b3289455-8c1a-459b-b7a2-61c89da557f7",
 "connectionCreatedOn": "2026-12-14T20:32:59.340498Z",
 "endedAt": "2026-12-14T20:31:47.970Z",
 "activationAt": "2026-12-14T20:31:46.905738Z",
 "connectionAt": "2026-12-14T20:33:05.836567Z",
 "restoredId": "9fdfc625-6b9b-49d0-9767-1456fce3d8a7",
 "recoveredAt": "2026-12-14T20:45:44.934132Z",
 "claimHash": "9748626f4f2fb3034ca0a84b58214cb00d7c68668f4d474926251bd6ef1e2c9e",
 "capsuleHash": "8678d501d9976009e9acd068fa316fa7c4b0162da0a9765bc5efd5e1f855558c",
 "receiptHash": "c3627a052cf74eca059d9cb4af3bf8857d448b8d820754df8ccbc2d06c1f2fcf",
 "observedAt": 1797281214579
});
export function verifyPreparedReadChain(rows,connection,before){
 return verifyReadSuccessor(rows,connection,before,preparedReadHistory,expiredFormHistory);
}
export function verifyReconnectChain(rows,connection,before){
 const p=reconnectHistory;
 if(p.commandId===preparedReadHistory.commandId||p.initialInstanceId===preparedReadHistory.initialInstanceId||
    p.entryHash===preparedReadHistory.entryHash||p.planHash===preparedReadHistory.planHash||
    !(Date.parse(p.recoveredAt)<=p.observedAt&&p.observedAt<p.I0+1080000))fail();
 return verifyReadSuccessor(rows,connection,before,p,preparedReadHistory);
}
function verifyReadSuccessor(rows,connection,before,p,prior){
 if(!Number.isSafeInteger(before)||before<=p.I0+1080000||p.I0<=prior.I0+1080000||
    p.baselineDeploymentId!==prior.restoredId||p.baselineVersionId!==prior.baselineVersionId||
    p.alarmAt!==p.I0+900000||!(p.I0<=Date.parse(p.createdOn)&&Date.parse(p.createdOn)<Date.parse(p.activationAt)&&
    Date.parse(p.activationAt)<=Date.parse(p.endedAt)&&Date.parse(p.endedAt)<Date.parse(p.connectionCreatedOn)&&
    Date.parse(p.connectionCreatedOn)<Date.parse(p.connectionAt)&&Date.parse(p.connectionAt)<p.alarmAt&&
    p.alarmAt<=Date.parse(p.recoveredAt)&&Date.parse(p.recoveredAt)<p.I0+1080000)||
    rows?.[1]?.annotations?.['workers/message']!=null||
    rows?.[2]?.annotations?.['workers/message']!=='afw-finite-initial-activate-'+p.planHash||
    rows?.[3]?.annotations?.['workers/message']!==(prior===manualRead224?'AFW manual safety rollback 7784133464 to closed 166':'afw-finite-initial-restore-'+prior.planHash))fail();
 return verifyChain(rows,connection,before,p,'afw-finite-initial-restore-'+p.planHash,
  p.connectionAt,p.activationAt,prior.recoveredAt);
}

export function verifyPreparedReadAck({proof,restoreSend:send,restoreAck:ack,restoration,closure}){
 const p=proof===revokedRead247?revokedRead247:proof===spentReadHistory?spentReadHistory:proof===reservedReadHistory?reservedReadHistory:preparedReadHistory;
 const body=JSON.stringify({strategy:'percentage',versions:[{version_id:p.baselineVersionId,percentage:100}],
  annotations:{'workers/message':'afw-finite-initial-restore-'+p.planHash}});
 if(proof!==p||restoration!==null||closure.size!==1||send.planHash!==p.planHash||
    send.bodyHash!==createHash('sha256').update(body).digest('hex')||
    ack.planHash!==p.planHash||ack.sendHash!==send.recordHash||ack.deploymentId!==p.restoredId||
    ![send.issuedAt,send.deadline,ack.acknowledgedAt].every(Number.isSafeInteger)||
    send.issuedAt<p.alarmAt||send.deadline>p.I0+1080000||ack.acknowledgedAt<send.issuedAt||
    ack.acknowledgedAt>=send.deadline)fail();
}

// Closed observation run 49430412699. No OAuth grant or alarm receipt.
export const reservedReadHistory=Object.freeze({
 "entryHash": "658a572efd7f04ab295cd09d1c494f09130138d24f4e7acf25abebac1b9c2cd1",
 "commandId": 7716394160,
 "sourceRevision": "9bdd8ca454602a2cc68715faea31328651b739d5",
 "initialInstanceId": "afw-finite-initial-04a928d654ef727796973cbdf840356263f722963170d388f52db1287467abbe",
 "I0": 1797288231000,
 "qaVersionId": "ea9d458b-6e9d-4d10-b5eb-1e0db1e99de8",
 "materialHash": "522499587dc4f142068f9bfcba71363a4a6420192d4cb7be18661db17068d4ba",
 "claimHash": "3def9246414bc80d2e015c95498fbe18ee2fb811e89fbdbe940306e59c4004a5",
 "planHash": "2a7c9ecabcfa86ff7315f8160c1f9684e2ac354c2a2ca44b2b3d0fae4cbd122f",
 "capsuleHash": "b354039963d22b27bf0d70696f810f25c394c7292d95c07d5a9587052a268878",
 "stateHash": "65b890a799e656053d35a0d8f696818d328f6251198d38a5149232959d554e05",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "9fdfc625-6b9b-49d0-9767-1456fce3d8a7",
 "activationId": "252bb07d-57d3-459a-a7ae-0d2c07cec421",
 "versionId": "51faec3b-1523-4362-81e7-55c9a4b2d0d2",
 "createdOn": "2026-12-14T22:44:07.249674Z",
 "alarmAt": 1797289131000,
 "connectionId": "b2ead519-c004-470b-9156-ebd065bf953c",
 "connectionVersionId": "1340851c-47cb-47ac-9757-010e638239a8",
 "connectionCreatedOn": "2026-12-14T22:46:06.792316Z",
 "endedAt": "2026-12-14T22:44:14.716Z",
 "activationAt": "2026-12-14T22:44:13.214072Z",
 "connectionAt": "2026-12-14T22:46:12.068228Z",
 "restoredId": "f4570ada-b377-4e81-9c19-49a3d39b57bf",
 "recoveredAt": "2026-12-14T22:59:04.745244Z",
 "reservedAt": 1797288427085,
 "fencedAt": 1797289143621
});
export function verifyReservedReadChain(rows,connection,before){
 return verifyReadSuccessor(rows,connection,before,reservedReadHistory,reconnectHistory);
}

// Closed custody 49647733923. The installation completed, the restore was
// acknowledged, and there was no issuer reservation or terminal alarm receipt.
export const spentReadHistory=Object.freeze({
 "entryHash": "d0ea0f6965b78689e8cfa07ee0077f5d2d4c386ce8eac737ac2290db57a7da15",
 "commandId": 7746307911,
 "sourceRevision": "c4101799f1620a1c02af1ba369c0fd071a1ba3f9",
 "initialInstanceId": "afw-finite-initial-3f7d290cc2dfc9fe95c45116360493ea6b6b7e31ead195d903a99a936053efbb",
 "I0": 1797361077000,
 "operationDeadline": 1797361111038,
 "qaVersionId": "9c7d2d5d-987a-401f-9115-99405eae3f26",
 "materialHash": "8cd60c9b0e5bc59eeaea27c35216c26c3f3ab376736ff715dc8aa20f7b7a5515",
 "claimHash": "d96cd71e331d8c975051f35d2108de4ec029925247c23b3386198546aa2c822f",
 "planHash": "5a5068b8d547dea3b4198da4156f9e62bc003683e463a452cdf27f2868897da8",
 "capsuleHash": "04c9faa7d719c4695ffc4fc5eccddb44f157786a317d3dec6f1f67c3f702e38d",
 "stateHash": "ccbc33606672df3ba5d512a408512d12f066dba0ff030bcb53a0676a7c5b6ca5",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "f4570ada-b377-4e81-9c19-49a3d39b57bf",
 "activationId": "d2ac4853-306b-4b4e-9e54-3160fe69e0e7",
 "activationAt": "2026-12-15T18:58:20.429869Z",
 "versionId": "56f0829e-0dd8-4bc7-9459-e339e0f4703e",
 "createdOn": "2026-12-15T18:58:13.42577Z",
 "alarmAt": 1797361977000,
 "connectionId": "beae9a17-2e1b-4075-aff2-52862b556120",
 "connectionVersionId": "040fd8f2-a8f0-4bcb-bf56-7d9f1f62a7d5",
 "connectionCreatedOn": "2026-12-15T18:59:51.215027Z",
 "connectionAt": "2026-12-15T18:59:56.10774Z",
 "endedAt": "2026-12-15T18:58:21.793Z",
 "restoredId": "bdc220b5-e3d5-453c-8fca-e8fd6ac20877",
 "recoveredAt": "2026-12-15T19:13:14.279166Z"
});
export function verifySpentReadChain(rows,connection,before){
 return verifyReadSuccessor(rows,connection,before,spentReadHistory,reservedReadHistory);
}

// Custody 49664065062. The caller timed out after installing the read version.
// Only the closed history is eligible for archival. Neither this pin nor the
// installation receipt supplies consent, a subscription or retry authority.
export const timedReadHistory=Object.freeze({
 "entryHash": "bb08448ad46d29615716aa04d288e622f688d4a78bab5a18e1ed5c88432e5f95",
 "commandId": 7750982193,
 "sourceRevision": "8470142f426dbe07a00cfcb3a8fcc97156f13dd2",
 "initialInstanceId": "afw-finite-initial-bc5b31ac2c32d0a479a647e4fff2f3f3fe8af33360b9ca144f2c5627b04a67f1",
 "I0": 1797371390000,
 "operationDeadline": 1797371423157,
 "qaVersionId": "5a8b9c83-d28a-4988-bd57-7b7c7ba8c46a",
 "materialHash": "40cf26f6062f9bd046d3eb2b38b5052f93b7e663a72ebe0766eeb72debcc1885",
 "claimHash": "b65d586abb210f313f16829684ec77ee2ba948ac222278816734862be60bec46",
 "planHash": "2f0e6b7b2e8b52e9ebb2f8cb889b0ef4ca37a2c76ce5ae4995e63559beb0c2ab",
 "capsuleHash": "704d0148db399013d8aaba59900c427ba59f46e5486fdb346089196f2030567a",
 "receiptHash": "9c51a13a064068f9b476407e960ea5c62e52400024c71cf2333d3e0b1c3ece23",
 "observedAt": 1797372438730,
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "bdc220b5-e3d5-453c-8fca-e8fd6ac20877",
 "activationId": "6648e75d-07f0-47ac-b5a2-e5f226f7207b",
 "activationAt": "2026-12-15T21:50:16.670172Z",
 "versionId": "d2c58765-539d-427c-b767-9c6e653c0df8",
 "createdOn": "2026-12-15T21:50:07.684816Z",
 "alarmAt": 1797372290000,
 "connectionId": "1b098957-8e14-4c91-92c4-4b11bc387e80",
 "connectionVersionId": "4b4deabf-abdf-4a7e-a44b-76d94ac460a8",
 "connectionCreatedOn": "2026-12-15T21:51:19.440531Z",
 "connectionAt": "2026-12-15T21:51:25.44936Z",
 "endedAt": "2026-12-15T21:50:18.366Z",
 "restoredId": "52aa60c1-2628-43aa-b6cc-7e4cbef527ca",
 "recoveredAt": "2026-12-15T22:05:07.725125Z"
});
export function verifyTimedReadChain(rows,connection,before){
 const p=timedReadHistory,previous=spentReadHistory;
 if(!(p.commandId>previous.commandId&&p.I0<p.operationDeadline&&Date.parse(p.endedAt)<p.operationDeadline&&
     Date.parse(p.recoveredAt)<=p.observedAt&&p.observedAt<p.I0+1080000))fail();
 for(const key of ['entryHash','initialInstanceId','planHash','claimHash','materialHash','capsuleHash','restoredId']){
  if(!p[key]||p[key]===previous[key])fail();
 }
 return verifyReadSuccessor(rows,connection,before,p,previous);
}

// Closed custody 49683719611. The authorization was sent but never
// acknowledged. This pin permits archival only, never retry or consent.
export const interruptedAuthorizationHistory=Object.freeze({
 "entryHash": "113a84fd2a88b5426f0c243a5ef7a03bbfdf94dffb6b8a86d1aa82b6fe5c14ab",
 "commandId": 7752967572,
 "sourceRevision": "89c676d981f34d25a2f59a873fdae2f8e37957f3",
 "initialInstanceId": "afw-finite-initial-cbf1f2cf95212b9993d376f9b5add1eece486e0e33afe87e4267c2fe753c3a2d",
 "I0": 1797376333000,
 "operationDeadline": 1797376366967,
 "qaVersionId": "2c25bb33-d1d2-45e4-8421-013df9b54b47",
 "materialHash": "e5e519b5346deb2cef2f07b06483c329eb87315e631a7dc46fad93b46605be00",
 "claimHash": "05c8411034cd0e738dbca0a159c9ca9318331933e94d44e1b5453502358628a6",
 "planHash": "466bafa17214e423c0936144e9e54dd63ea7469fde5934df7c56e2062fc0c359",
 "capsuleHash": "d960a03486f8e8c34b3dfa1a3e6c37ac367bc019a3cbb55cca70bda8a8be9460",
 "receiptHash": "e501bb31b6d0d51d043d1737e90392bbd36ae07aee9eb499d806b62d197b115d",
 "observedAt": 1797377317589,
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "52aa60c1-2628-43aa-b6cc-7e4cbef527ca",
 "activationId": "ea0f5a01-9a41-479e-acab-85f73e81f248",
 "activationAt": "2026-12-15T23:12:33.256404Z",
 "versionId": "24a48bd2-744d-4dbb-8dab-fb3c2c9772a8",
 "createdOn": "2026-12-15T23:12:27.050791Z",
 "alarmAt": 1797377233000,
 "connectionId": "3db68a8e-af3b-47ee-8e26-0cebd4867d4f",
 "connectionVersionId": "e1489d3c-4498-46d6-b83b-067684b67220",
 "connectionCreatedOn": "2026-12-15T23:13:23.110095Z",
 "connectionAt": "2026-12-15T23:13:26.919802Z",
 "endedAt": "2026-12-15T23:12:34.310Z",
 "restoredId": "882f2504-0e4a-4b74-817d-d157f11aef49",
 "recoveredAt": "2026-12-15T23:27:27.458108Z",
 "reservedAt": 1797376575913,
 "fencedAt": 1797377246334
});
export function verifyInterruptedAuthorizationChain(rows,connection,before){
 return verifySealedRequest(rows,connection,before,interruptedAuthorizationHistory,timedReadHistory);
}

// A single unused, expired request survived the original alarm. This
// projection is only for archival, never for reissuing or approving it.
export const expiredConsentHistory=Object.freeze({
 "entryHash": "aa169633459b907ef5e76865eb7301fd9163dc4ce577ca57104931171344a06e",
 "commandId": 7755879202,
 "sourceRevision": "421e574715b0932a0e9aa8d98555f2630df71e6d",
 "initialInstanceId": "afw-finite-initial-9ee7ebbb8c3d1bd60ea39bb60d9d3b3812c8a8dc29751bd9b0e434b40f1133d9",
 "I0": 1797384703000,
 "operationDeadline": 1797384736960,
 "qaVersionId": "3d189c57-8264-4924-88a6-bb12cde09f58",
 "materialHash": "b36f2f0f99d68345e2165f97c0dc50fb20f12a1f589dea24c5f6dae979ee05c3",
 "claimHash": "fe653cfb7030d2e17df37d66b288170fc97ede07ee3a4bccb1b07f27771153b3",
 "planHash": "d87125ea6e2aeebe27404d195fe1fbd01a355497e6ccc94168bc723d970e475d",
 "capsuleHash": "2c870a36a0494c799a889b8744757e7fddcf104f1ef81488403d5617148e50f4",
 "receiptHash": "603cf18a5d8e7016e9987b9b9ef20882c102d496df27e1314091e0e3fc31cc00",
 "observedAt": 1797385690405,
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "882f2504-0e4a-4b74-817d-d157f11aef49",
 "activationId": "3bdda9ff-c19b-46ae-9686-6303450420f2",
 "activationAt": "2026-12-16T01:32:03.974395Z",
 "versionId": "0259ea40-400e-4894-bf38-339cad90965a",
 "createdOn": "2026-12-16T01:31:56.716688Z",
 "alarmAt": 1797385603000,
 "connectionId": "c043cd84-cf6d-46d9-9a4e-b932d1f4bc71",
 "connectionVersionId": "7b135b72-5a6c-4d09-8374-ff8c756b6967",
 "connectionCreatedOn": "2026-12-16T01:33:12.936352Z",
 "connectionAt": "2026-12-16T01:33:18.177038Z",
 "endedAt": "2026-12-16T01:32:06.103Z",
 "restoredId": "5e7d751f-b388-4dab-9557-8ffb2cb8803e",
 "recoveredAt": "2026-12-16T01:47:00.259471Z",
 "reservedAt": 1797385202444,
 "fencedAt": 1797385619332
});

export function verifyExpiredConsentChain(rows,connection,before){
 return verifySealedRequest(rows,connection,before,expiredConsentHistory,interruptedAuthorizationHistory);
}

function verifySealedRequest(rows,connection,before,p,previous){
 if(!(p.commandId>previous.commandId&&p.I0<p.operationDeadline&&Date.parse(p.endedAt)<p.operationDeadline&&
      Date.parse(p.connectionAt)<=p.reservedAt&&p.reservedAt<p.alarmAt&&p.alarmAt<=p.fencedAt&&
      p.fencedAt<=Date.parse(p.recoveredAt)&&Date.parse(p.recoveredAt)<=p.observedAt&&p.observedAt<p.I0+1080000))fail();
 for(const key of ['entryHash','initialInstanceId','planHash','claimHash','materialHash','capsuleHash','receiptHash','restoredId']){
  if(!p[key]||p[key]===previous[key])fail();
 }
 return verifyReadSuccessor(rows,connection,before,p,previous);
}

// Closed observation 49912978039. The last deployment was manual.
// This is an exact archive selector, never an approval or an alarm ACK.
export const manualRead224=Object.freeze({
 "entryHash": "e3292ec148ca815837adc5b545fe3f8ec84a615bc0c659a2ac5016cb27eff94d",
 "commandId": 7784133464,
 "sourceRevision": "798080f14f46bc43decd544da6b36c711268e7c7",
 "initialInstanceId": "afw-finite-initial-bdbbde94a9521d015a04dd9bad9c6c4979710466f41b65630c0c0735ae15c022",
 "I0": 1797451668000,
 "operationDeadline": 1797451702510,
 "qaVersionId": "e63ea1b8-a9bb-4ab7-ae4c-e334dc96919d",
 "materialHash": "a350fa7aad96d4d6500fdcde1bd050265cc6dc7fad7223b468fd67958f31dbca",
 "claimHash": "5162b0d8333c4380a38bea980bf9a490e565bb9c399fd7e6253656e1b96de9c5",
 "planHash": "ad45e2bbe15e635ca049cfc3adc1bb8b1ccb42e3680c614fe95196fa438521a9",
 "capsuleHash": "831dc94a014935b638cf98e4866a3e62abae7ce366e102540f339b50e2506a7b",
 "stateHash": "7b78c2efd04dd9bf8545c65481442976ca11cbae63d23591d3530413b018d2d3",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "cbfa9bae-96a7-48a1-b574-4db78848b281",
 "activationId": "474ad627-3ed9-4f65-9058-7174405c4105",
 "activationAt": "2026-12-16T20:08:11.546127Z",
 "versionId": "69b29870-f053-4688-8318-423c7590236e",
 "createdOn": "2026-12-16T20:08:03.396996Z",
 "alarmAt": 1797452568000,
 "connectionId": "f450cde3-498d-4672-af87-f06d50bd89e3",
 "connectionVersionId": "9ced5595-8c49-4e18-9fd2-2ed04276d8fb",
 "connectionCreatedOn": "2026-12-16T20:17:05.311821Z",
 "connectionAt": "2026-12-16T20:17:10.182072Z",
 "endedAt": "2026-12-16T20:08:12.864Z",
 "restoredId": "4a0d9fef-3429-4e82-8191-44e646672e0b",
 "recoveredAt": "2026-12-16T20:26:20.930185Z"
});
export function verifyManualRead224(rows,connection,before){
 const p=manualRead224,prior=inactiveRead222;
 if(p.baselineDeploymentId!==prior.restoredId||p.baselineVersionId!==prior.baselineVersionId||
    p.I0<=prior.I0+1080000||p.commandId<=prior.commandId||p.alarmAt!==p.I0+900000||
    !(p.I0<Date.parse(p.createdOn)&&Date.parse(p.createdOn)<Date.parse(p.activationAt)&&
      Date.parse(p.activationAt)<=Date.parse(p.endedAt)&&Date.parse(p.endedAt)<Date.parse(p.connectionCreatedOn)&&
      Date.parse(p.connectionCreatedOn)<Date.parse(p.connectionAt)&&Date.parse(p.connectionAt)<p.alarmAt&&
      p.I0+1080000<Date.parse(p.recoveredAt))||connection?.number!==224||
    rows?.[1]?.annotations?.['workers/message']!=null||
    rows?.[2]?.annotations?.['workers/message']!=='afw-finite-initial-activate-'+p.planHash||
    rows?.[3]?.annotations?.['workers/message']!=='afw-finite-initial-restore-'+prior.planHash)fail();
 return verifyChain(rows,connection,before,p,'AFW manual safety rollback 7784133464 to closed 166',
  p.connectionAt,p.activationAt,prior.recoveredAt);
}

// Closed custody 50046634255 and the matching Cloudflare restoration.
// A terminal, unspent request is archival evidence only.
export const expiredRead226=Object.freeze({
 "entryHash": "79dce7a4e524ce0e6023551e6b4d31bf83a8ca0d641fdfaf39a2a2d977ff8c11",
 "commandId": 7788053863,
 "sourceRevision": "2c29a4f1faac2abc2096fe058d8618c0a19eeefe",
 "initialInstanceId": "afw-finite-initial-b15bd5e0ab9992cae74ef27912f7bd4484128a285e72fedfac177992b6a117fd",
 "I0": 1797460634000,
 "operationDeadline": 1797460668096,
 "qaVersionId": "23d55714-9b8b-492c-8560-024fe171a1a7",
 "claimHash": "7b1d174ec7302bb723cca3d4c4c95631c5f66e84cd290bacbddb113befcdb591",
 "materialHash": "916751e13152ab1cd88505cd2cc271c5d6bda155ed2cf51e8b57cbc52ad36ea1",
 "planHash": "c5dd800f9747d029a84546658eda40b623ce004856a8fe1ffe3cc9a354094fdd",
 "capsuleHash": "55cec4104080ffdda794f50c4a58354ac20582c4ccae67e4a3c9b8f0138f05e4",
 "receiptHash": "52c177ff5aa9726339e098ab58c70683abaf8cbb4478deefbef429ca46b40aef",
 "observedAt": 1797461567035,
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "4a0d9fef-3429-4e82-8191-44e646672e0b",
 "activationId": "e53526b0-fc0b-4d97-8700-ccc4a85f4adc",
 "activationAt": "2026-12-16T22:37:35.205862Z",
 "versionId": "35f9d58b-f0e0-40b3-9c69-b79daaf84a76",
 "createdOn": "2026-12-16T22:37:27.876457Z",
 "alarmAt": 1797461534000,
 "connectionId": "069f4590-f8a9-488c-b1e6-4c624134d4ca",
 "connectionVersionId": "22fdc9e9-5a2b-4e60-9f7d-1a51d2ffcd4e",
 "connectionCreatedOn": "2026-12-16T22:41:29.228676Z",
 "connectionAt": "2026-12-16T22:41:33.90421Z",
 "endedAt": "2026-12-16T22:37:36.629Z",
 "restoredId": "d96c24ff-b347-47c9-be2f-7ab7a2ac391c",
 "recoveredAt": "2026-12-16T22:52:26.11376Z",
 "reservedAt": 1797460974905,
 "fencedAt": 1797461545156
});
// Closed custody 50844346244 and primary D1 confirmed a fenced, unspent request.
// Archive only with the matching authorization link and no approval or grant.
export const expiredRead234=Object.freeze({
 "entryHash": "0b80791161969fdca2563d22648c3e95cc42c8b8932ca1addc9a509281e1e88d",
 "commandId": 7915722380,
 "sourceRevision": "09bfb4955e772b25426983dc1b2df97bb7c574e9",
 "initialInstanceId": "afw-finite-initial-cf93d34f86eda851958242521e3015c001288685b1ed9b83f6c3010af01652b7",
 "I0": 1797863846000,
 "operationDeadline": 1797863880720,
 "qaVersionId": "e9dbce2c-3b72-45b9-8495-f851fc46eabf",
 "claimHash": "2df5d5c7bff00d4ae2169caa04640c7d8e2a49dd7c63be74b15fadec5b239245",
 "materialHash": "928a2627fa2fd2c3c62162082aee09a49687c80d423d0eb8f451984288a1b536",
 "planHash": "02fbfdf4da47ffb882ad3c26f17a05baac988c3239163309182a0930de5eef57",
 "capsuleHash": "6a2bd35588304c72f82b77c9c5c7583ca24064f34353e34bead94e24f9148d73",
 "receiptHash": "7a1543d375704dc11e8b917107469b13ed64b1e849d6e4ef6290f332b1180055",
 "observedAt": 1797864778944,
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "b058c5e7-952e-4467-a35a-df9f0940cd05",
 "activationId": "ba085fb1-2f0d-41a7-ab97-399273d6da19",
 "activationAt": "2026-12-21T14:37:48.382299Z",
 "versionId": "05923d8e-73f3-4d19-bec0-06f914e2d941",
 "createdOn": "2026-12-21T14:37:41.256521Z",
 "alarmAt": 1797864746000,
 "connectionId": "99903518-34b1-4fee-a112-2ffbeb2b09fb",
 "connectionVersionId": "a6abe4b6-a98e-4d44-bd40-a8c58fe447ce",
 "connectionCreatedOn": "2026-12-21T14:41:22.093025Z",
 "connectionAt": "2026-12-21T14:41:28.932193Z",
 "endedAt": "2026-12-21T14:37:49.798Z",
 "restoredId": "ca56d9b4-6a5b-4a16-ab5c-85eb62f016a2",
 "recoveredAt": "2026-12-21T14:52:38.94143Z",
 "reservedAt": 1797864204023,
 "fencedAt": 1797864758099
});
export function verifyExpiredRead234(rows,connection,before){
 if(connection?.number!==234)fail();
 return verifySealedRequest(rows,connection,before,expiredRead234,expiredForm232);
}
export function isExpiredConsent(proof){
 return proof===expiredConsentHistory||proof===expiredRead226||proof===expiredRead234;
}
export function verifyExpiredRead226(rows,connection,before){
 if(connection?.number!==226)fail();
 return verifySealedRequest(rows,connection,before,expiredRead226,manualRead224);
}

// Closed QA observation 50696289572: both writes acknowledged, no installation
// receipt. Require the matching never-issued cleanup before archival.
export const restoredAck228=Object.freeze({
 "entryHash": "43c2c5b9e145685871dc9f34de2f4b69c2a6cb3e18167e420c12d5bcab6b5970",
 "commandId": 7806562414,
 "sourceRevision": "feaa02185c317b4b43045f5f1186f3954e4a2a74",
 "initialInstanceId": "afw-finite-initial-977312f2f8b0af54381765c0e3d7fe52f280456839d2d5961adc9e3f458a2303",
 "I0": 1797512014000,
 "operationDeadline": 1797512048370,
 "qaVersionId": "e4a86bfb-1666-4cdd-ba74-20cb6ce8a210",
 "materialHash": "599a8f3fef9bdea3a9b72b40f72025d5ddfd4ad72aca8bc6c4fa7747bb99a8e4",
 "planHash": "9c118fb6090b1251571d465410701db5a5d917b0873be849b675202ab67629d2",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "d96c24ff-b347-47c9-be2f-7ab7a2ac391c",
 "activationId": "cfe8fb99-258a-4623-8ec0-55c178ee67ac",
 "versionId": "da2a5902-c30e-4555-ba20-0a9dd7a41e6a",
 "createdOn": "2026-12-17T12:53:48.769471Z",
 "alarmAt": 1797512914000,
 "connectionId": "cdff0817-c7ac-4295-9171-c1420e8eaa9f",
 "connectionVersionId": "4bbc4801-ab24-4df1-bf97-f497a88fdf81",
 "connectionCreatedOn": "2026-12-17T12:54:58.937131Z",
 "endedAt": "2026-12-17T12:53:55.583Z",
 "restoredId": "9be26e85-fa39-405c-8d3f-0b45c592921b",
 "recoveredAt": "2026-12-17T13:08:47.622735Z",
 "claimHash": "85813dac8396ffe0d6cd43d6780dcfcb4bf001e7a7f21681f4aaad160dead064",
 "capsuleHash": "62e7c8e2affb057fb603c938ea28c9471ef294566269961da15976bc847f9283",
 "receiptHash": "d5792ff36289583f95de28f2b30b6f5437f0a33432757c4babc18bfdfce7ea24",
 "observedAt": 1797512950089,
 "activationAt": "2026-12-17T12:53:54.385387Z",
 "connectionAt": "2026-12-17T12:55:07.300159Z"
});

// Closed observation 50712718230. The POST consumed the original consent.
// No grant existed behind the terminal fence. This is not an unused form.
export const consumedRead230=Object.freeze({
 "entryHash": "0e395d08a8c81f011181c82a14343ba4c66812099efb2105ad145401c6619c53",
 "commandId": 7898086200,
 "sourceRevision": "aab18385cab336b1148ecb22fd712a416e156a2e",
 "initialInstanceId": "afw-finite-initial-6d4a603be5570865535c0169a03c627e695b4288c4439026f995a11ac28d8f2b",
 "I0": 1797814465000,
 "operationDeadline": 1797814498123,
 "qaVersionId": "f6dbb2e0-dc72-45a6-a065-b661a3cc5527",
 "claimHash": "a41baaeede098f28aaf5d3ef01ba58179f4b0479b86e932e445f3a327a03bda7",
 "materialHash": "f10944eac9c60f2109a323556fd969b9013ae01a7551a0a73cb397fcfa96b1f2",
 "planHash": "72f73105476845d5c083b049aa399dbc6cf39d9b717587774825ad2afd650fc9",
 "capsuleHash": "8ead637d0b08bba28ac8d7e49b05bd406986772cc75d9d7a812ebb640c9e93b3",
 "receiptHash": "f02f746e9dfcd34688e07e97d0e099df3d14c637cd1e9f108e2a5eb52baa356a",
 "observedAt": 1797815394721,
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "9be26e85-fa39-405c-8d3f-0b45c592921b",
 "activationId": "0b9305bf-baab-41ad-b7e8-0d2c9914872c",
 "activationAt": "2026-12-21T00:54:41.744523Z",
 "versionId": "7238f6aa-cf63-4a96-abcd-23de594d8ede",
 "createdOn": "2026-12-21T00:54:36.684177Z",
 "alarmAt": 1797815365000,
 "connectionId": "6f23d2e1-2c8d-4575-84ca-e25093582361",
 "connectionVersionId": "47542fb8-ab7c-49b2-8019-7daf7e2a0432",
 "connectionCreatedOn": "2026-12-21T00:56:28.906645Z",
 "connectionAt": "2026-12-21T00:56:32.331039Z",
 "endedAt": "2026-12-21T00:54:43.012Z",
 "restoredId": "72c16ae5-af2d-4f38-8ae4-ccb109d922da",
 "recoveredAt": "2026-12-21T01:09:36.669096Z",
 "reservedAt": 1797814845851,
 "fencedAt": 1797815375872,
 "consumedAt": "2026-12-21T01:01:57.094Z",
 "forward": "grant_send"
});
export function isSealedConsent(proof){
 // A sealed primary row is not proof of delivery or user approval.
 return isExchangedRead(proof)||proof===unacknowledgedConsent260||proof===revokedRead254||proof===revokedRead247||proof===consumedRead230||isExpiredConsent(proof);
}
export function verifyConsumedRead230(rows,connection,before){
 const p=consumedRead230,used=Date.parse(p.consumedAt);
 if(connection?.number!==230||!(p.reservedAt<=used&&used<p.alarmAt))fail();
 return verifySealedRequest(rows,connection,before,p,restoredAck228);
}

// Closed inspection 51598364251. Both sends have an ACK, but the
// connection has no installation receipt. Preserve the spent decision
// only after validating all seven effect and cleanup rows.
export const restoredAck243=Object.freeze({
  "entryHash": "407469155537818a2d71dc2f54b40d500ba655526ef6150e690b85e9740dd27a",
  "commandId": 8033286930,
  "sourceRevision": "c31d58a3f87aa51073bee05cc2aa83ff0ef5b1b0",
  "initialInstanceId": "afw-finite-initial-a7586c5a79836430acbe94598f1fda7875cc3cb96ca4e5a6eaf9cb7763a87b42",
  "I0": 1798116204000,
  "operationDeadline": 1798116238183,
  "qaVersionId": "f870a508-2478-4951-a607-c81b5ff2c869",
  "claimHash": "10ae6fad763de5af05ef6f5a9e117217e59f3ce95e695fe466498654b2a9cf84",
  "materialHash": "da5af86910fb124881f91257dc8abc370c4155200489f6af37edf3a3191b5ade",
  "planHash": "9326a7f0ae6bf613b3d3bfd034e6a94fa8534bdcf2d51507b4d6c0ab0c62e42e",
  "capsuleHash": "42b68663f9edf11ed65f80481588c0e2bfd49710b9f8295af7847fa08df0e6ca",
  "receiptHash": "c9ba46ff961bdf27dac40bcd07124a278074da4cdd25a6939fab726fd5411a2a",
  "observedAt": 1798117133455,
  "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
  "baselineDeploymentId": "7040d619-f37a-4957-8ab9-d7ad73ee5d5c",
  "activationId": "c088d286-2efc-450a-b4ef-b1d935efb42f",
  "activationAt": "2026-12-24T12:43:45.425946Z",
  "versionId": "7d3c12ba-5164-42bd-8640-871ff90d8132",
  "createdOn": "2026-12-24T12:43:39.3283Z",
  "alarmAt": 1798117104000,
  "connectionId": "e2a10dcf-e13c-4b0e-b3c9-1c48ca533d9d",
  "connectionVersionId": "7dcc9a7f-f782-4857-92dc-d5bbf1424d04",
  "connectionCreatedOn": "2026-12-24T12:45:26.092Z",
  "connectionAt": "2026-12-24T12:45:31.610253Z",
  "endedAt": "2026-12-24T12:43:46.893Z",
  "restoredId": "d4cb0925-2a55-46d1-ac77-924a15c8211d",
  "recoveredAt": "2026-12-24T12:58:35.217057Z"
});

// The owner installed the read configuration. Closed inspection found no
// issuer or SDK records. The transaction must independently recheck both
// namespaces, both cleanup rows and every original receipt before archival.
export const installedRead245=Object.freeze({
  "entryHash": "9695b4744b45796f17df4f2ada0e19b53c817eb9673c9e77b649585319ce7a7e",
  "commandId": 8036942734,
  "sourceRevision": "5643d88484f281cf4d72fd70db96fb347ba559f9",
  "initialInstanceId": "afw-finite-initial-fa461e0d0ae02687049ff2f3937d230fecc4cbb96a5562b0f1f06a5f25b5d14d",
  "I0": 1798124066000,
  "operationDeadline": 1798124100411,
  "qaVersionId": "ba3c1a81-51a6-443b-b0c8-d8bf11f70d28",
  "claimHash": "79fa3b376ce9d61809b77704048a5cac25bac530d87efab76edd93642243eba2",
  "materialHash": "cbe9f4803d6091a380f7dff0e6d2d61bef7559f89140ca033f3956c8ecef74d5",
  "planHash": "e4fd4ca457d9190ec95bec5f4cb6bc754cc077273cc4dfc6fb9c85f8f20c5b79",
  "capsuleHash": "b58317c8f875be8b9124bc3bfcca3bbd161f76188a8e80d4d0977d7c0f2671a1",
  "receiptHash": "c9e010f2d0e947aa54c3c85259eacb22ad0271ef805af9a1b900de590f167984",
  "observedAt": 1798124997193,
  "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
  "baselineDeploymentId": "d4cb0925-2a55-46d1-ac77-924a15c8211d",
  "activationId": "ef8148d5-6c38-4230-ae73-b0c0691026ea",
  "activationAt": "2026-12-24T14:54:47.902834Z",
  "versionId": "52206455-f662-4c48-850a-3c4be979b798",
  "createdOn": "2026-12-24T14:54:41.504723Z",
  "alarmAt": 1798124966000,
  "connectionId": "13186eb0-2000-424b-8df2-4d75174f4b89",
  "connectionVersionId": "7587ac91-f6d3-452e-b172-242598e91163",
  "connectionCreatedOn": "2026-12-24T14:56:31.274498Z",
  "connectionAt": "2026-12-24T14:56:36.541527Z",
  "endedAt": "2026-12-24T14:54:49.504Z",
  "restoredId": "29eb12df-35ac-4043-b616-a6dbd354921c",
  "recoveredAt": "2026-12-24T15:09:37.402005Z"
});
export function verifyInstalledRead245(rows,connection,before){
 return verifyInstalledSuccessor(rows,connection,before,installedRead245,restoredAck243,245);
}
function verifyInstalledSuccessor(rows,connection,before,p,prior,number){
 if(connection?.number!==number||p.commandId<=prior.commandId||
    p.initialInstanceId===prior.initialInstanceId||p.entryHash===prior.entryHash||
    p.planHash===prior.planHash||p.receiptHash===prior.receiptHash||
    !(p.I0<p.operationDeadline&&Date.parse(p.endedAt)<p.operationDeadline&&
      Date.parse(p.recoveredAt)<=p.observedAt&&p.observedAt<p.I0+1080000))fail();
 return verifyReadSuccessor(rows,connection,before,p,prior);
}

// Closed QA 51673005961. This preconnection issued a read grant, never
// exchanged it and revoked it. The proof cannot acknowledge missing
// operations. Its full journal and primary row are required in the actor.
export const revokedRead247=Object.freeze({
  "entryHash": "8a9140a1d4ca5431d078c060c3ca51242173e58b407d882a41559707e5beb961",
  "commandId": 8042075488,
  "sourceRevision": "ae3c328b026955c6ea34c5948389a1a651e261fc",
  "initialInstanceId": "afw-finite-initial-075f1f87419c712a2209a8af024904e097f805fd8ad3019fc01fc86726afcb19",
  "I0": 1798135683000,
  "operationDeadline": 1798135717426,
  "qaVersionId": "61c12d5e-4681-49e8-bf93-12ad1acb289a",
  "claimHash": "107453a5752936d3fde0170dcdba9174ce722fa6a9f773f8fbb5d4a862ccc45b",
  "materialHash": "ab1882a08c79efa9ad8f14d50db7c9c3d6960cc8c8254b97d8571dacea26e0b7",
  "planHash": "cf44d09d399144d51a57e532184fc482c2877526796911ec4870f2d889041280",
  "capsuleHash": "6299d65384254364e89d5fa9a73c3091fde28cfd159e52293d5593991b3c107b",
  "stateHash": "0335d91f85a0955089bb444d33a44064401a78febfe6c698b4e8ef93a6932b9a",
  "createdOn": "2026-12-24T18:08:17.821663Z",
  "connectionCreatedOn": "2026-12-24T18:10:23.767555Z",
  "activationId": "fdb9a6d4-bcea-4f3c-ad05-c19ab7594fc0",
  "connectionId": "a1f60f43-210d-4869-ae5a-5d4ac8aa41c5",
  "versionId": "61b2ab21-7cb3-4298-828a-0ff97fe8d730",
  "connectionVersionId": "9aaa9f76-ac5a-4032-bacf-42d24ee99484",
  "activationAt": "2026-12-24T18:08:25.17821Z",
  "connectionAt": "2026-12-24T18:10:27.368703Z",
  "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
  "baselineDeploymentId": "29eb12df-35ac-4043-b616-a6dbd354921c",
  "restoredId": "0b2361be-bf9f-41cb-bcef-48a7e94f90e3",
  "recoveredAt": "2026-12-24T18:23:16.562807Z",
  "endedAt": "2026-12-24T18:08:27.009Z",
  "alarmAt": 1798136583000,
  "reservedAt": 1798135922739,
  "fencedAt": 1798136594939,
  "consumedAt": "2026-12-24T18:12:43.800Z",
  "revokedAt": "2026-12-24T18:23:15.470Z",
  "forward": "complete_observed"
});
export function verifyRevokedRead247(rows,connection,before){
 const p=revokedRead247,prior=installedRead245;
 const used=Date.parse(p.consumedAt),revoked=Date.parse(p.revokedAt);
 if(connection?.number!==247||p.commandId<=prior.commandId||
    p.initialInstanceId===prior.initialInstanceId||p.entryHash===prior.entryHash||
    p.planHash===prior.planHash||p.stateHash===prior.receiptHash||
    !(p.I0<p.operationDeadline&&Date.parse(p.endedAt)<p.operationDeadline&&
      Date.parse(p.connectionAt)<=p.reservedAt&&p.reservedAt<=used&&used<p.alarmAt&&
      p.alarmAt<=p.fencedAt&&p.fencedAt<=revoked&&revoked<=Date.parse(p.recoveredAt)&&
      Date.parse(p.recoveredAt)<p.I0+1080000))fail();
 return verifyReadSuccessor(rows,connection,before,p,prior);
}

// Closed custody 52130623808. Three linked forms expired without approval.
// Historical evidence only. The next admission still requires its own alarm and consent.
export const expiredForm248=Object.freeze({
  "entryHash": "82eeff5b7c59e7115e90fce14f3da196db5457057e71a1732abf2ab4efd162be",
  "commandId": 8108299045,
  "sourceRevision": "6106c2e8848cf8c16533d5c69c3143c3358e5c7e",
  "initialInstanceId": "afw-finite-initial-0ffa813e7ec720505e7d99d867a5efba2db8a3078adab5d68c4e7607c1431aa2",
  "I0": 1798333920000,
  "operationDeadline": 1798333953990,
  "qaVersionId": "6e2518f7-d9cd-468a-9aee-94f804f29e30",
  "claimHash": "f483ddf604eedbef07cd6cff882eca4c80d85121c9ca8c9e03933f2cf359e68a",
  "materialHash": "8a6f2f06908367d3087944d4bc35619726edaeead094abec337a4942c200c9ea",
  "planHash": "f3b7335dd7c25b20774c9d2c380e45f615f2c82aeb06d182e62484f8375d151c",
  "capsuleHash": "507fcbc6f5c0a2477c1e618a72f02579fc8d1ab6b90c0490857249898b25d562",
  "receiptHash": "335f733af259577d5d1ec9e610b0985e918ad79a3c58e8ad0fc6b59ec23d234c",
  "observedAt": 1798334834029,
  "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
  "baselineDeploymentId": "0b2361be-bf9f-41cb-bcef-48a7e94f90e3",
  "activationId": "21c3c0ea-747b-42c9-9320-4d2c257de87b",
  "activationAt": "2026-12-27T01:12:20.623695Z",
  "versionId": "bc178093-35b5-44d7-9ba3-a293da097306",
  "createdOn": "2026-12-27T01:12:14.235827Z",
  "alarmAt": 1798334820000,
  "endedAt": "2026-12-27T01:12:22.294Z",
  "restoredId": "e65ade49-363e-40d1-b872-b55b1377c44c",
  "recoveredAt": "2026-12-27T01:27:08.469225Z"
});

// Closed inspection 52187599878. The owner installed the read configuration.
// Both issuer journals were absent. The receipt and the full chain are
// historical evidence only. The actor still checks its own rows before archival.
export const installedRead250=Object.freeze({
  "entryHash": "0625930ab0c106c72ce2d7e111596b62f576301e3f77e38d261847f4fa6fedd1",
  "commandId": 8131787692,
  "sourceRevision": "fca8178ab251ad6b78a5ced432dd4841a3e82156",
  "initialInstanceId": "afw-finite-initial-67ab2491db6b9c31ecf9fb59b7afa3a7eaf485a43a436496fa1438574aec9c82",
  "I0": 1798409676000,
  "operationDeadline": 1798409710427,
  "qaVersionId": "d6c92959-04f8-43ae-ba5a-207eac4489fa",
  "claimHash": "81c3c787af887805b864899bcc03f4361b94a3ba157be16eef9a443b6943e56e",
  "materialHash": "88428e470e1ec0f3b27e0d0c560a166ea94944ad765df895fb93064b21af938f",
  "planHash": "c69ba8e980c54cfe3cdb9e22018256a0991ef5a53ad3b1cb04514b995175158d",
  "capsuleHash": "9d72054d9e16e7028ee22e6d5ac3bb2bd061fb14f65e87e04e2bb3149ab136dd",
  "receiptHash": "6a036969a1943f84a40fa1fbece360af6efb7dcfea5549035d933c4931b8a68a",
  "observedAt": 1798410608117,
  "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
  "baselineDeploymentId": "e65ade49-363e-40d1-b872-b55b1377c44c",
  "activationId": "44bf80ee-6dd3-45d4-a1ca-846d3f27b35a",
  "activationAt": "2026-12-27T22:14:54.546393Z",
  "versionId": "409f82f7-8864-42c8-a6d1-5ee6fe3cc92b",
  "createdOn": "2026-12-27T22:14:48.928556Z",
  "alarmAt": 1798410576000,
  "connectionId": "5dd6db60-ab8b-4b5e-b952-05b27a600ba3",
  "connectionVersionId": "b56dcb3a-8616-4871-b7e9-5ba42d0adfa8",
  "connectionCreatedOn": "2026-12-27T22:15:45.493481Z",
  "connectionAt": "2026-12-27T22:15:48.45181Z",
  "endedAt": "2026-12-27T22:14:55.542Z",
  "restoredId": "d59db1a2-eaa4-4c66-bd1d-5a6d6c364a12",
  "recoveredAt": "2026-12-27T22:29:46.057123Z"
});
export function verifyInstalledRead250(rows,connection,before){
 return verifyInstalledSuccessor(rows,connection,before,installedRead250,expiredForm248,250);
}

// Closed QA 52330213122. Installed reading configuration, no issuer grant.
// Recheck the full journal and the preceding installation before retiring it.
export const installedRead252=Object.freeze({
  "entryHash": "3da456f7fe15c815423de500781a82f2c28459b66711858e7ea4882967ff01cc",
  "commandId": 8151753259,
  "sourceRevision": "ab5f3e0a315ca13622ce082a918df4fa020f43cb",
  "initialInstanceId": "afw-finite-initial-ee01c7a58797d291e0b9b46dd4d12acbfaa72c3958bf4736318e25fe1b18b2f0",
  "I0": 1798464339000,
  "operationDeadline": 1798464427645,
  "qaVersionId": "a66bd068-bd6f-45a0-a54c-c92bb606f5f9",
  "claimHash": "0b70f188a2cd503b1e094e56154ede2e37cf997d0da3fbc83075ad2c7e670b1c",
  "materialHash": "320e287837e096cee76b416366c217b7d2fb9f9c79e90b6779a47da2f38b50da",
  "planHash": "bc2ee89665dbac3566b45c66ee230423a002d423b2671896d7e0472133e4cd74",
  "capsuleHash": "c6edee8f842b9c06077d8eda0afdd8d82d25f6e7e9409e74a138d8f7790b0053",
  "receiptHash": "364d41bafab7fa519cadffd54d8e90879b034b0f14a9f1d193edcd91ee4b736d",
  "observedAt": 1798465277179,
  "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
  "baselineDeploymentId": "d59db1a2-eaa4-4c66-bd1d-5a6d6c364a12",
  "activationId": "305e7f9b-ba63-4889-bed0-88c39db7c9d3",
  "activationAt": "2026-12-28T13:26:55.584909Z",
  "versionId": "5f0d4523-89b3-4ccb-981c-9b6c3e2c8764",
  "createdOn": "2026-12-28T13:26:48.588836Z",
  "alarmAt": 1798465239000,
  "connectionId": "f225f1bb-3f98-4b7f-a244-5566eec1b23d",
  "connectionVersionId": "26226d11-966e-4766-9168-cdaa6490ac02",
  "connectionCreatedOn": "2026-12-28T13:28:34.164414Z",
  "connectionAt": "2026-12-28T13:28:37.976048Z",
  "endedAt": "2026-12-28T13:26:56.932Z",
  "restoredId": "ec149d4d-bb3c-4159-96bd-fc1096fa1eeb",
  "recoveredAt": "2026-12-28T13:40:54.884869Z"
});
export function verifyInstalledRead252(rows,connection,before){
 return verifyInstalledSuccessor(rows,connection,before,installedRead252,installedRead250,252);
}

// Closed custody 52350405209. SQL recorded the grant, but the issuer
// stopped at grant:send. Neither the grant nor its ACK can be replayed.
// No connection link, SDK completion, monitoring or exchange is admissible.
export const revokedRead254=Object.freeze({
 "entryHash": "bdc70561470bcf34af4ac167931aecb79b24fec4e14da11cbba3bfcdf5162ba3",
 "commandId": 8157231378,
 "sourceRevision": "cc3c872cd82eabda13421eca2b9699f47b78fa75",
 "initialInstanceId": "afw-finite-initial-6dc09930b4e0804a9f0ed9538cb5881d930b198321707785e7933ebe981138cd",
 "I0": 1798476068000,
 "operationDeadline": 1798476105581,
 "qaVersionId": "914bb61f-583d-46e9-ac22-7398b69d87b4",
 "claimHash": "b2cf2382c5a63548b3326dad3c3c605d715410fd717af5b5c4fde1aa96bc1e1d",
 "materialHash": "c6e30945f976f8b056d8868407fc8ab96fabae18d870e93a13c51383aaf31a28",
 "planHash": "c6648ed35e628644f9f1edd6bb0eb0f0aa3a79c23b78e51f39ca74f7f89c2272",
 "capsuleHash": "3e4932e45abc97ccaead2ab023843244328a8fad1f94d3a24d88345f54259648",
 "receiptHash": "98e5418553f8d0d451585ef9dd80ca1bc956722f2c7716e8548894bbe49daac0",
 "observedAt": 1798477007541,
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "ec149d4d-bb3c-4159-96bd-fc1096fa1eeb",
 "activationId": "9a676e85-b496-4c63-a806-da329212cd69",
 "activationAt": "2026-12-28T16:41:35.690205Z",
 "versionId": "f193b3f2-a095-4b60-bab5-30885e5da40f",
 "createdOn": "2026-12-28T16:41:28.52674Z",
 "alarmAt": 1798476968000,
 "connectionId": "ef3d8929-6d51-4067-acda-d0523c37a554",
 "connectionVersionId": "bbdf0ab1-dfd7-4202-a3ca-2acc274d985e",
 "connectionCreatedOn": "2026-12-28T16:43:27.583121Z",
 "connectionAt": "2026-12-28T16:43:30.834533Z",
 "endedAt": "2026-12-28T16:41:37.571Z",
 "restoredId": "5225f825-af55-4519-b60b-28d080c7aabe",
 "recoveredAt": "2026-12-28T16:56:22.562152Z",
 "reservedAt": 1798476275313,
 "fencedAt": 1798476981209,
 "consumedAt": "2026-12-28T16:45:16.040Z",
 "revokedAt": "2026-12-28T16:56:21.763Z",
 "forward": "grant_send"
});
export function verifyRevokedRead254(rows,connection,before){
 const p=revokedRead254,used=Date.parse(p.consumedAt),revoked=Date.parse(p.revokedAt);
 if(connection?.number!==254||!(p.reservedAt<=used&&used<p.alarmAt&&
    p.fencedAt<=revoked&&revoked<=Date.parse(p.recoveredAt)))fail();
 return verifySealedRequest(rows,connection,before,p,installedRead252);
}

// Closed QA 52424951557 recorded a restored installation without a grant.
// Keep the inactive read upload and its preceding rollback as the baseline.
export const installedRead258=Object.freeze({
  "entryHash": "c1233dd15d2dcafa6b38293dc564915a2a1e182fd61358041088666c7aff3415",
  "commandId": 8165805529,
  "sourceRevision": "5dc05026a5286ddc8898d314d8c204d1da176845",
  "initialInstanceId": "afw-finite-initial-a7432ac167a54b6c500d852c75867b056e94519d01a1e52bd2d1c1e14421df43",
  "I0": 1798495549000,
  "operationDeadline": 1798495583552,
  "qaVersionId": "7623ea24-6d15-4ceb-99a0-db9aca6c9bfb",
  "claimHash": "64c3bf1f479023f4cb4364e86c57c341263bc30d1c1a17e367e79f5941922e73",
  "materialHash": "85a697a3f5522eeb7c133e36710a741d5d39ff8b68bd85e9fe4360cf983570d6",
  "planHash": "47f839fce48a10034dbbfa9e0ffedac02075c062a4e7f1338867b1457e966bc3",
  "capsuleHash": "a584952d97f3d66d9e9a1c89950bde34eed978c0cfd75ce0fd3751b7c56fd9a6",
  "receiptHash": "4123f072a6f99c223140d9a12a1ac186badb595953cf91c28eb4c6f374ab3ea7",
  "observedAt": 1798496485605,
  "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
  "baselineDeploymentId": "244500f5-bba7-4038-b802-87128bcf9574",
  "activationId": "ada1813d-31a1-49c1-aaa8-c7b7ca822f2c",
  "activationAt": "2026-12-28T22:06:13.777528Z",
  "versionId": "932a7870-039c-4f2d-a053-95fa624cd054",
  "createdOn": "2026-12-28T22:06:05.647691Z",
  "alarmAt": 1798496449000,
  "connectionId": "942899d8-6817-4265-8098-a9805d223258",
  "connectionVersionId": "a137024f-4e80-47b7-85d9-55effac4af87",
  "connectionCreatedOn": "2026-12-28T22:07:57.031008Z",
  "connectionAt": "2026-12-28T22:08:03.981334Z",
  "endedAt": "2026-12-28T22:06:15.816Z",
  "restoredId": "bf13d9d4-ccfd-4e82-955c-e811a01e8197",
  "recoveredAt": "2026-12-28T22:21:02.325414Z"
});
export function verifyInstalledRead258(rows,connection,before){
 return verifyInstalledSuccessor(rows,connection,before,installedRead258,inactiveUpload256,258);
}

// Closed observation 52566624883. The primary holds an expired, unused
// request. The issuer sent it but recorded neither authorization ACK nor
// approval. This selector can only archive the matching fenced predecessor.
export const unacknowledgedConsent260=Object.freeze({
  "entryHash": "a3035230e887f37f2a481f8b40e96f46aded5708369dcedbc58850cd646dd4d1",
  "commandId": 8189551883,
  "sourceRevision": "15541d7b06bc0688ce0ec447e2c6363948aad1d1",
  "initialInstanceId": "afw-finite-initial-731ca021cf06de331cb9b2550ca94904a9d568ed718003f01d48825aae6f4b14",
  "I0": 1798556176000,
  "operationDeadline": 1798556209761,
  "qaVersionId": "4b37a99a-67c0-4262-9f56-4fdbcf1ebf1c",
  "claimHash": "3a6421ba91b17f426fba58cf68073a626b951952e2bfaa0d6453c426de7968bb",
  "materialHash": "f2bb6d96db9137097e24d1a184b857595b16323886bd2d239b27cb631d755915",
  "planHash": "f45b990317ccab9db6eda938d5f71db1b2ec8dd9464b5257d2ad112b3d636f33",
  "capsuleHash": "a5298fa9a1f25111bd38603fd03d5b3c1cd9a971c832858ef8d11af3b56f8055",
  "receiptHash": "247ae72edb751a50f1e8fd37fd8cf890e34fcdd5a1371238c115476fd52abdc4",
  "observedAt": 1798557115923,
  "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
  "baselineDeploymentId": "bf13d9d4-ccfd-4e82-955c-e811a01e8197",
  "activationId": "33943be5-044f-460c-ae5e-9a6ac23a9c8c",
  "activationAt": "2026-12-29T14:56:42.862328Z",
  "versionId": "53b87586-0ce0-44cb-a093-22b0e74a575b",
  "createdOn": "2026-12-29T14:56:32.483871Z",
  "alarmAt": 1798557076000,
  "connectionId": "c220567f-e8f6-4a81-9fa7-f15ee3257a97",
  "connectionVersionId": "07838583-35c1-445e-bf3c-c2c549a597f9",
  "connectionCreatedOn": "2026-12-29T14:58:34.543974Z",
  "connectionAt": "2026-12-29T14:58:38.282883Z",
  "endedAt": "2026-12-29T14:56:45.880Z",
  "restoredId": "669b7e09-8507-466e-bbc0-3b87e7a9483a",
  "recoveredAt": "2026-12-29T15:11:31.358084Z",
  "reservedAt": 1798556416636,
  "fencedAt": 1798557090312
});
export function verifyUnacknowledgedConsent260(rows,connection,before){
 if(connection?.number!==260)fail();
 return verifySealedRequest(rows,connection,before,unacknowledgedConsent260,installedRead258);
}

// Closed observation 52617252685. Only this exact predecessor exchanged
// a project-read grant and recorded its SDK reference and full cleanup.
// No subject, grant selector or token is part of the public archive pin.
export const exchangedRead262=Object.freeze({
 "entryHash": "4579835dd141a37668215996241898eccc10ddebdef925dfb244d6699b790eb0",
 "commandId": 8196975937,
 "sourceRevision": "6e3395a280b9a148ab8e68df1085531f98347bff",
 "initialInstanceId": "afw-finite-initial-6c5eb98f81dd1d3500f4cab1a3110685de2d32082311b9eae8c09a166fa4f7ca",
 "I0": 1798571827000,
 "qaVersionId": "8ff7b377-6fff-418c-85ca-b87f68c06729",
 "materialHash": "c9af4547c8959f6d563914b7ec0284b10649eea26bdd1be09aa70f4ee56af779",
 "planHash": "3a3c68db64da40f498f684f1070d0c4a4749f7c129864741637cd490847a417e",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "669b7e09-8507-466e-bbc0-3b87e7a9483a",
 "activationId": "e7d093bc-2527-4c93-8e8c-53ea9fc7427d",
 "activationAt": "2026-12-29T19:17:31.739898Z",
 "versionId": "e56dbd58-bc60-44f4-b8cd-6eb899c6078e",
 "createdOn": "2026-12-29T19:17:23.263947Z",
 "alarmAt": 1798572727000,
 "connectionId": "a7ce4b10-a547-4afc-8f2a-431c4deb8d21",
 "connectionVersionId": "aa501bf4-3b27-43cb-a1d3-22d95f030208",
 "connectionCreatedOn": "2026-12-29T19:19:20.109029Z",
 "connectionAt": "2026-12-29T19:19:25.262108Z",
 "endedAt": "2026-12-29T19:17:33.155Z",
 "restoredId": "1c8c5a92-a10b-4703-b49c-29d95b54fb37",
 "recoveredAt": "2026-12-29T19:32:27.65535Z",
 "operationDeadline": 1798571861645,
 "claimHash": "15174c0bc51b85a06fb113baff41d2cc8c5a511861c232c17647bd582970a817",
 "capsuleHash": "56c4baeccf0f1711942e8a371ead4f59c1c8511498a84517441748a70a431970",
 "receiptHash": "447e47109aca99472e4a0d737ca2c513b53829cca66a9e870eab1b64694978d1",
 "observedAt": 1798572772749,
 "reservedAt": 1798572045823,
 "fencedAt": 1798572745542,
 "consumedAt": "2026-12-29T19:21:30.296Z",
 "exchangedAt": "2026-12-29T19:21:59.531Z",
 "revokedAt": "2026-12-29T19:32:26.192Z",
 "forward": "sdk_reference"
});
export function verifyExchangedRead262(rows,connection,before){
 const p=exchangedRead262,used=Date.parse(p.consumedAt),exchanged=Date.parse(p.exchangedAt),revoked=Date.parse(p.revokedAt);
 if(connection?.number!==262||!(p.reservedAt<=used&&used<exchanged&&exchanged<p.alarmAt&&
   p.fencedAt<=revoked&&revoked<=Date.parse(p.recoveredAt)))fail();
 return verifySealedRequest(rows,connection,before,p,unacknowledgedConsent260);
}

// Closed inspection 52827044702. The exchanged read expired and the alarm revoked it.
// The writer must still verify the original primary rows, receipt and provider chain.
export const exchangedRead265=Object.freeze({
 "entryHash": "cf4f0cd178a154462129fdadc7778ce51522f0ecc7bf037c923ba7638bf89259",
 "commandId": 8231092516,
 "sourceRevision": "e893b3f9b13ee1464223b8f2f4c60063586a6f29",
 "initialInstanceId": "afw-finite-initial-d80eef7de447e3f7feda1817470a9b29cc17b69362233c13ac7a45ec29df00c7",
 "I0": 1798656344000,
 "qaVersionId": "610617b2-5ba4-40e4-9856-8f7d786f05c0",
 "materialHash": "7b3579a79cee8f75cc17309582fe9f6cd32fd1b3a73864060414a9d85c08f58a",
 "planHash": "2506e88c8d512f56d7e709b45032d841acadd51249942c1b1d1f990135674bd4",
 "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
 "baselineDeploymentId": "ec2c968a-d003-4158-9652-cd6446aaaeeb",
 "activationId": "eaa46da1-afa2-446f-80c5-e4b2d2f2cafe",
 "activationAt": "2026-12-30T18:46:13.418305Z",
 "versionId": "c25ca1c8-b6e4-4a08-8852-a8b0f5bf3b2a",
 "createdOn": "2026-12-30T18:46:02.187666Z",
 "alarmAt": 1798657244000,
 "connectionId": "f49f9a22-66de-4538-ae5a-cdc4b28c54d4",
 "connectionVersionId": "895456cf-e70e-4569-994a-e867d2ea19ca",
 "connectionCreatedOn": "2026-12-30T18:47:55.193865Z",
 "connectionAt": "2026-12-30T18:47:58.894928Z",
 "endedAt": "2026-12-30T18:46:15.599Z",
 "restoredId": "eb0592fa-1b43-4e66-a2d7-cc456e7e0c69",
 "recoveredAt": "2026-12-30T19:01:01.489674Z",
 "operationDeadline": 1798656378987,
 "claimHash": "0cf42046e30420c20a54301c84c0b5ff3cf4a9e01427216e0a4a4661d39566ce",
 "capsuleHash": "0c2f956c47e3ebb56eaba752d372288ba2ded1eaafbef34cf9d7c5f8b9e11ab6",
 "receiptHash": "ce6fc297ec327538ca61d5264c2f1e4c1cfd63127bdef78ba3d8f96ab9c70a87",
 "observedAt": 1798657289930,
 "reservedAt": 1798656552816,
 "fencedAt": 1798657259221,
 "consumedAt": "2026-12-30T18:49:44.025Z",
 "exchangedAt": "2026-12-30T18:50:21.477Z",
 "revokedAt": "2026-12-30T19:00:59.786Z",
 "forward": "sdk_reference"
});
// Closed observation 53003890774. Only a synthetic, revoked read is eligible for archival.
// The writer rechecks the exact provider chain, sealed journal and primary rows.
// No consent handle, grant ID, subject, issuer reference or credential is included.
const priorReturn270=Object.freeze({
 "commandId": 8239794316,
 "entryHash": "7d3f90bdbc564b8ba7db39c2874cde85ada51bcdc3b2e19d60173edfb275a0ef",
 "initialInstanceId": "afw-finite-initial-0aa2a955cad6a03e55a9045a5a9292174d9a6d76cc430b68e52907c0869df846",
 "I0": 1798678223000,
 "baselineVersionId": "1ee314af-f5f1-464b-8303-e1149c39e988",
 "restoredId": "3e8cac40-d5dc-44a1-a9cb-0934fa8a0c38",
 "recoveredAt": "2026-12-31T01:05:32.765904Z",
 "planHash": "110638ba87a30671c4e5b7935a2dabbd76bef6a063bf829c826cf1db1f3c1c51",
 "claimHash": "e8998c826a56cfc273f2d660900754cd75a5cc46f4eb457c6db60a2173c492a4",
 "materialHash": "b25e8e5c34b0be2f5cbe8547fee1781b8c6b8fd42ecf90f4d8ee934a69249dfb",
 "capsuleHash": "3a03bfa16251cf68b2f49163c0a1a154305c60d595316acddeb64423dfb30656",
 "receiptHash": "60b5dab99c839f43509c6895bcffc439c218efe6b31432d892314bd212c4ed5b"
});
export const exchangedRead272=Object.freeze({
 "entryHash": "85f1470b5bfb6b45256aef7a5d205e50d4ea5b5fc77d9f1b818ac3270dba50cd",
 "commandId": 8258476365,
 "sourceRevision": "2b68d6d6365dca0e02ea7abf4d8fd4ecf904a725",
 "initialInstanceId": "afw-finite-initial-1b72e1b48031083396ac5eaa2d0ac012a9fb207c1c33cf9d4234e7bfc83a1391",
 "I0": 1798731624000,
 "qaVersionId": "a48e65ef-fc0e-48d2-a924-c95b2e681d2c",
 "materialHash": "332d7e23c930c2ea0f5612bf68e3ceed698be590335ecc2c5f5ce4ad956c8b90",
 "planHash": "de62125f2f19998b3f25942f998f9ed4bd8cc4d2916dfb07be3bf3cd45a8d844",
 "baselineVersionId": "1ee314af-f5f1-464b-8303-e1149c39e988",
 "baselineDeploymentId": "3e8cac40-d5dc-44a1-a9cb-0934fa8a0c38",
 "activationId": "0a87ee4c-959e-4ef9-b801-c5670664f5e1",
 "activationAt": "2026-12-31T15:40:45.759013Z",
 "versionId": "8fc49f36-fbe7-4c47-91c7-b0054603ac38",
 "createdOn": "2026-12-31T15:40:37.166112Z",
 "alarmAt": 1798732524000,
 "connectionId": "30044236-43a6-4bc0-a725-a1aa9ab13538",
 "connectionVersionId": "09c09540-8269-4b1a-82c4-f760c1f12c05",
 "connectionCreatedOn": "2026-12-31T15:42:48.907872Z",
 "connectionAt": "2026-12-31T15:42:52.125112Z",
 "endedAt": "2026-12-31T15:40:47.400Z",
 "restoredId": "1cb2f741-4021-4f6a-aa33-4164a19255e2",
 "recoveredAt": "2026-12-31T15:55:36.852567Z",
 "operationDeadline": 1798731657400,
 "claimHash": "9567eff3a54291b8c883e11a467fbe3a58be7fe9be81b139b5601a623c7fc642",
 "capsuleHash": "3aa38d5f410ddb3ca227bd11845205c121436a914487beba9f030e2b84d036d6",
 "receiptHash": "ac47130d1071d4aa2ca1622995c0e220b4cae91df364db921526941f5b1a6ba5",
 "observedAt": 1798732557885,
 "reservedAt": 1798731878456,
 "fencedAt": 1798732535367,
 "consumedAt": "2026-12-31T15:45:17.963Z",
 "exchangedAt": "2026-12-31T15:45:42.865Z",
 "revokedAt": "2026-12-31T15:55:35.924Z",
 "forward": "sdk_reference"
});
export function verifyExchangedRead272(rows,connection,before){
 const p=exchangedRead272,used=Date.parse(p.consumedAt),exchanged=Date.parse(p.exchangedAt),revoked=Date.parse(p.revokedAt);
 if(connection?.number!==272||!(p.reservedAt<=used&&used<exchanged&&exchanged<p.alarmAt&&
    p.fencedAt<=revoked&&revoked<=Date.parse(p.recoveredAt)))fail();
 return verifySealedRequest(rows,connection,before,p,priorReturn270);
}

export function isExchangedRead(proof){
 return proof===exchangedRead262||proof===exchangedRead265||proof===exchangedRead272;
}
export function verifyExchangedRead265(rows,connection,before){
 const p=exchangedRead265,used=Date.parse(p.consumedAt),exchanged=Date.parse(p.exchangedAt),revoked=Date.parse(p.revokedAt);
 if(connection?.number!==265||!(p.reservedAt<=used&&used<exchanged&&exchanged<p.alarmAt&&
    p.fencedAt<=revoked&&revoked<=Date.parse(p.recoveredAt)))fail();
 return verifySealedRequest(rows,connection,before,p,expiredForm263);
}

// Commands select candidates, not authority. Bind the immutable entry
// before using a verifier. Never assign a fallback to unknown history.
// Closed QA 53036133274. Reading configuration installed. No OAuth grant.
export const installedRead274=Object.freeze({
  "entryHash": "10e58c2f58cf613a748d02483070da55e3a535e28e3f1bc762ad4e2263a45272",
  "commandId": 8261735481,
  "sourceRevision": "e8c6d1f06bfb740b172ef5ddb0b4cbd5cd22e7b2",
  "initialInstanceId": "afw-finite-initial-0774825d03e7ace8c8a0a41b5ea62e78fcaf16a925199e53159836784aed3422",
  "I0": 1798740266000,
  "operationDeadline": 1798740299841,
  "qaVersionId": "82a70be1-a35f-4da6-8b85-a3fbbf73ffa1",
  "claimHash": "f2ce598283a0d0e8092f158277f53b08f1ac1455ca15be9f47e56304c62a3023",
  "materialHash": "ec280f5b9ae20c45f754d2954a6b82424d279facaf6888da0279508c00faf88b",
  "planHash": "5bf877c6de3731a00bccfb9c16bb3e076103bf64dbed1a7b85787a6ca431d6bd",
  "capsuleHash": "ba47ee061d9026f30ee4bcd7e0ec4422049ef2de825fa5f9dafa4bb21e4b16aa",
  "receiptHash": "78bccf8b2e0c707b825ad2cbf2d2a27426654e1fb12219b31c1088e44560d20c",
  "observedAt": 1798741194353,
  "baselineVersionId": "1ee314af-f5f1-464b-8303-e1149c39e988",
  "baselineDeploymentId": "1cb2f741-4021-4f6a-aa33-4164a19255e2",
  "activationId": "178c7231-6b2e-45a2-8d8b-f2a0f325df0a",
  "activationAt": "2026-12-31T18:04:47.965213Z",
  "versionId": "842fa3b6-ed89-43bb-985e-07e39b56ca52",
  "createdOn": "2026-12-31T18:04:39.847594Z",
  "alarmAt": 1798741166000,
  "connectionId": "32954cba-db83-479a-96ff-83616923799a",
  "connectionVersionId": "edaedad4-f8ff-47d3-b9ce-e210d4646be6",
  "connectionCreatedOn": "2026-12-31T18:08:27.444771Z",
  "connectionAt": "2026-12-31T18:08:30.766099Z",
  "endedAt": "2026-12-31T18:04:49.009Z",
  "restoredId": "1a486288-ba48-4121-a9a6-233f03c3aff4",
  "recoveredAt": "2026-12-31T18:19:36.351053Z"
});
export function verifyInstalledRead274(rows,connection,before){
 return verifyInstalledSuccessor(rows,connection,before,installedRead274,exchangedRead272,274);
}

const approvedReads=Object.freeze([
 [exchangedRead272,verifyExchangedRead272, 271],
 [exchangedRead265,verifyExchangedRead265, 264],
 [exchangedRead262,verifyExchangedRead262, 261],
 [unacknowledgedConsent260,verifyUnacknowledgedConsent260, 259],
 [installedRead274,verifyInstalledRead274, 273],
 [installedRead258,verifyInstalledRead258, 257],
 [revokedRead254,verifyRevokedRead254, 253],
 [installedRead252,verifyInstalledRead252, 251],
 [installedRead250,verifyInstalledRead250, 249],
 [revokedRead247,verifyRevokedRead247, 246],
 [installedRead245,verifyInstalledRead245, 244],
 [expiredRead234,verifyExpiredRead234, 233],
 [consumedRead230,verifyConsumedRead230, 229],
 [expiredRead226,verifyExpiredRead226, 225],
 [expiredConsentHistory,verifyExpiredConsentChain],
 [interruptedAuthorizationHistory,verifyInterruptedAuthorizationChain],
 [timedReadHistory,verifyTimedReadChain],
 [spentReadHistory,verifySpentReadChain],
 [reservedReadHistory,verifyReservedReadChain],
 [reconnectHistory,verifyReconnectChain],
 [preparedReadHistory,verifyPreparedReadChain],
 [installedReadHistory,verifyInstalledReadChain],
 [alarmPreparation,verifyAlarmChain],
 [manualRead224,verifyManualRead224, 223],
 [recoveredPreparation,verifyIndependentChain],
].map(([proof,verify,inactiveNumber])=>Object.freeze({proof,verify,inactiveNumber})));

export function approvedReadRecovery(entry){
 if(entry===undefined)return null;
 const matches=approvedReads.filter(r=>r.proof.commandId===entry.commandId);
 if(matches.length===0)return null;
 if(matches.length!==1)fail();
 const [candidate]=matches,p=candidate.proof;
 for(const field of ['entryHash','sourceRevision','I0','initialInstanceId','operationDeadline','qaVersionId']){
  if(Object.hasOwn(p,field)&&entry[field]!==p[field])fail();
 }
 return candidate;
}

// Closed inspection 52782710225. Unused preparation only. Verify the primary rows
// and the restoration chain again before any archive. No authority for a new grant.
export const expiredForm263=Object.freeze({
  "entryHash": "ef6ab01fa756048538ffa5c5bbb2fac43403cc729b91580f293fc41b5b63ae13",
  "commandId": 8205793417,
  "sourceRevision": "a7c7b64def228865625794604612e8d8d1a9e8d3",
  "initialInstanceId": "afw-finite-initial-57d214318352f4cf2f8d144dae853a566925fa59a5afc01736181d71810c5634",
  "I0": 1798593205000,
  "operationDeadline": 1798593239095,
  "qaVersionId": "77bbf8a6-8fae-42dd-b0ae-ff96515784bc",
  "claimHash": "8544773015b3056bc0c902edaab9bf52bc0e7283a7feda548d3d86a6895c49ba",
  "materialHash": "a70bd270a016b924864b1cc3947c6be7ce1494bc725f85f2a009805eed7cf900",
  "planHash": "1d8e8189bcbfac66dcba139c344e6bd4908f130aa896d4bfd2117bb6a26b515c",
  "capsuleHash": "e84ed079e059516774a97cd9dba4af2345aba95d33dab32070a39ce6e17aedae",
  "receiptHash": "eed79d2409daa26163c19f0ab1a08ef64f61f286cc57db1c0e29f902282e7a71",
  "observedAt": 1798594122136,
  "baselineVersionId": "2607abae-cec3-4e35-89eb-8b8572262b54",
  "baselineDeploymentId": "1c8c5a92-a10b-4703-b49c-29d95b54fb37",
  "activationId": "1ad18888-8d68-4ea3-9368-257c4cdbed7a",
  "activationAt": "2026-12-30T01:13:45.463863Z",
  "versionId": "1291afe2-2802-4f75-8e7e-a4cf07448c20",
  "createdOn": "2026-12-30T01:13:39.170113Z",
  "alarmAt": 1798594105000,
  "endedAt": "2026-12-30T01:13:46.664Z",
  "restoredId": "ec2c968a-d003-4158-9652-cd6446aaaeeb",
  "recoveredAt": "2026-12-30T01:28:34.567341Z"
});
