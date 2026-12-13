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
const fail=()=>{throw Error('Independent recovery evidence unavailable');};
const p=recoveredPreparation;

// A newer pointer alone, even to the same bytes, cannot retire this history.
export function verifyIndependentChain(rows,connection,before){
 const expected=[
  [p.restoredId,p.baselineVersionId,p.recoveredAt],
  [p.connectionId,p.connectionVersionId,'2026-12-13T00:57:21.682496Z'],
  [p.activationId,p.versionId,'2026-12-13T00:56:22.480248Z'],
  [p.baselineDeploymentId,p.baselineVersionId,'2026-12-12T21:56:33.425625Z']
 ];
 if(!Number.isSafeInteger(before)||before<=Date.parse(p.recoveredAt)||Date.parse(p.recoveredAt)<=p.I0+1080000||
    connection?.id!==p.connectionVersionId||connection.created_on!==p.connectionCreatedOn||
    !Array.isArray(connection.urls)||connection.urls.length||!Array.isArray(rows)||rows.length!==4||
    rows[0]?.annotations?.['workers/message']!=='AFW independent safety restore 7663201222 a42c6ce')fail();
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
 if(!enrollment||!ack||effects.size!==6||closure.size>1)fail();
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
 if(closure.size){
  const record=cleanup('Identity',take(owner+preconnectionId+':identity','owner-identity',closure));
  const expected={planHash:plan.recordHash,capsuleHash:c.capsuleHash,enrollmentHash:enrollment.recordHash,
   preconnectionId,sourceRevision,qaVersionId:c.qaVersionId,actorId,I0:c.I0,C0:c.C0,C1:c.C1};
  if(Object.entries(expected).some(([k,v])=>record[k]!==v))fail();
 }
 return copies;
}
