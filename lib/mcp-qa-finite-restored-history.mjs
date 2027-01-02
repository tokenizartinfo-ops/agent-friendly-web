import {beforeFormCommand,requirePreFormCommitment} from './mcp-qa-finite-before-form.mjs';
import {reservedReadCopies,sealedConsentCleanupCopies} from './mcp-qa-finite-reserved-read.mjs';
import {installedRead274,isExchangedRead,exchangedRead272,exchangedRead265,exchangedRead262,unacknowledgedConsent260,installedRead258,revokedRead254,installedRead252,installedRead250,revokedRead247,installedRead245,inactiveUploadFor,spentForm241,restoredAck243,expiredForm263,expiredForm248,expiredForm240,expiredForm237,expiredForm232,expiredForm231,consumedRead230,restoredAck228,interruptedReadHistory,isSealedConsent,isExpiredConsent,interruptedAuthorizationHistory,timedReadHistory,spentReadHistory,reservedReadHistory,reconnectHistory,preparedReadHistory,verifyPreparedReadAck,expiredFormHistory,inactiveRead222,isUnconfirmedRead,restoredAckHistory,ackHistory,ackHistoryCopies,readPreparation as expiredReadProof,isRestoredInstallation,installedReadHistory,manualRead224,recoveredPreparation,installedChoiceCopies} from './mcp-qa-finite-independent-history.mjs';
import {neverIssuedCleanupCopies,retiredUploadCopies} from './mcp-qa-finite-retired-upload.mjs';
import {decodeFiniteInitialEntry} from './mcp-qa-finite-initial-entry-records.mjs';
import {decodeFiniteInitialMaterialRecord as decode,initialHash,initialCanonical} from './mcp-qa-finite-initial-material-records.mjs';
import {decodeFiniteInitialCapsule} from './mcp-qa-finite-initial-capsule-records.mjs';
import {FINITE_INITIAL_CLEANUP_PREFIX as cleanup,FINITE_INITIAL_CLEANUP_KINDS as kinds,
 decodeFiniteInitialCleanupRecord as cleanupRecord} from './mcp-qa-finite-initial-cleanup-records.mjs';
import {decodeFiniteInitialUploadRecord as upload} from './mcp-qa-finite-initial-upload-records.mjs';
import {decodeFinitePreparationRecord as owner} from './mcp-qa-finite-preparation-records.mjs';
import {validateHistoricalChoice} from './mcp-qa-finite-preparation-enrollment-facts.mjs';
import {FINITE_PREPARATION_CLEANUP_PREFIX as enrollmentPrefix,readExpiredEnrollment,
 decodeFinitePreparationCleanupRecord as readPreparation} from './mcp-qa-finite-preparation-cleanup-records.mjs';
import {readRestoration,interruptedAlarm} from './mcp-qa-finite-initial-observation.mjs';

// Closed custody 48983041718. Historical hashes are not a launch grant.
const firstRestoredPreparation=Object.freeze({
 commandId:7651901324,entryHash:'32bffb3770f33d402fbb140387ea274f195fa706ed6047eb7e36d4de84776160',
 materialHash:'59de9fb45a5a07d72e321a598248a08faf3cc8d298e4bb1d5a7463df989f26db',
 capsuleHash:'93b48c038145a651863c7c42a63fde163a889d549c207dda6c48dd98c1b4a90f',
 planHash:'b8ee60f5ccfce3e5fb0f630fa24d19293b4429d5df23a45b7b5e34e8a3f4fc7c',
 receiptHash:'b0b64890cea438e4d5633d30cdaa2220fed2468c8143ed709a403d41ae686123',
 activationId:'653df2aa-d7f2-4058-9ce5-e0729d5a7a4d',versionId:'eeb0c878-abbd-467b-b104-ccf81e5d6569',
 restoredId:'461a73fb-cbab-4b9b-8861-44b1073ac289'
});
// Only this successor used the previous archive format. No supplied
// command can select the historical form or put its approval back in scope.
const retainedFormSuccessor='3fd64b023c3253ef6f446ddabc1f7de55db61d30019e80401239d23ef2b89d38';

// Observation 49040960235 matched the prior alarm receipt and closed QA.
// Version 183 served preparation. Version 184 was uploaded but never served.
// No approval is transferable to the successor.
export const restoredPreparation=Object.freeze({
 commandId:7660453518,entryHash:'9a1f78e1930d610f1ea82b737694bc9bc0d297057dede7a38e2734f2f5dddb4b',
 claimHash:'9ac4e96c8e89c08754b0a0393634d2ff63579ddca1dd1f63da179569ea7d42cf',
 materialHash:'cf096c9b0d3893c244e0dcb634ecc4fbf300ddab71d317076fb70f79ae8d20e5',
 capsuleHash:'efaac05453855906bf159e98c6d0dbb09154799ca8c32e5905d79f9636b7e6cb',
 planHash:'8c439cdab9e6b37d7e2ef139fad87dc58e927f7a0d086ac142f3e800d17d84fb',
 receiptHash:'8f11753d942567866899c97ad7b15207d01b438cab25ed797ed9aa15e64dbfa0',
 activationId:'1840e271-ad05-4bd7-8a11-8d93093725f2',versionId:'d943a999-2eba-4d22-b493-0a07505cf6bf',
 createdOn:'2026-12-12T21:41:34.154116Z',endedAt:'2026-12-12T21:41:40.776Z',
 inactiveVersionId:'4bf663ba-e475-44b4-b6ad-8f733869fcc3',inactiveCreatedOn:'2026-12-12T21:42:56.154811Z',
 restoredId:'cb7871bc-0956-456d-a985-8d56afc06b13'
});

const root='afw.finite-initial-preparation.v1:';
const fail=()=>{throw Error('Prior restored preparation could not be archived');};

// Historical bytes are checked against the exact prior commitment. They are
// never accepted by the current activation or rollback plan decoders.
function historical(raw,purpose,expected){
 if(typeof raw!=='string'||Buffer.byteLength(raw)>65536)fail();
 const {recordHash,...body}=JSON.parse(raw);
 if(recordHash!==expected||body.purpose!==purpose||initialHash(purpose,body)!==expected||
    initialCanonical({...body,recordHash})!==raw)fail();
 return body;
}

// A closed GET writes exactly three rows together. Their global keys must
// not become the next owner's live inventory. A POST disqualifies the form.
async function expiredForm(scan,read,capsule,at,archive){
 const prefix='connection-preparation:'+capsule.preconnectionId+':';
 const rows=await scan(prefix,2);
 if(!rows.size)return [];
 if(rows.size!==1||!rows.has(prefix+'source'))fail();
 const snapshot=owner('OwnerSourceSnapshot',rows.get(prefix+'source'));
 const key='owner-ticket:'+snapshot.initialTicketHash;
 const ticketRaw=await read(key),ticket=owner('Ticket',ticketRaw);
 const projectKey='owner-project-ref:'+ticket.projectRef,projectRaw=await read(projectKey);
 const project=owner('ProjectRef',projectRaw);
 if(snapshot.source.phase!=='closed_ui'||snapshot.preconnectionId!==capsule.preconnectionId||snapshot.source.sourceRevision!==capsule.sourceRevision||
    snapshot.source.qaVersionId!==capsule.qaVersionId||snapshot.source.initialBaseline.versionId!==capsule.activatedVersionId||
    snapshot.source.initialBaseline.deploymentId!==capsule.activatedDeploymentId||
    snapshot.source.window.startedAt!==capsule.I0||snapshot.source.window.expiresAt!==capsule.C0||ticket.expiresAt>capsule.C0||
    ticket.ticketHash!==snapshot.initialTicketHash||ticket.action!=='connection'||ticket.connectionRef!==null||
    ticket.preconnectionId!==capsule.preconnectionId||ticket.sourceRevision!==capsule.sourceRevision||
    ticket.createdAt<capsule.recordedAt||ticket.expiresAt>=at||await read(key+':use')!==undefined||
    project.preconnectionId!==capsule.preconnectionId||project.projectRef!==ticket.projectRef||
    project.subjectHash!==ticket.subjectHash||project.sourceRevision!==ticket.sourceRevision||
    project.issuedAt!==ticket.createdAt||project.expiresAt!==ticket.expiresAt||
    project.projectId!==snapshot.source.project.projectId||project.revision!==snapshot.source.project.revision)fail();
 return [[prefix+'source',archive+'expired-form-source',rows.get(prefix+'source')],
  [key,archive+'expired-form-ticket',ticketRaw],[projectKey,archive+'expired-form-project',projectRaw]];
}

// The first archive retained an unused GET at live keys. Recover only from
// the pinned history and its completed restoration. Never infer from age.
export async function readArchivedExpiredForm({scan,read,proof,before}){
 const archive='afw.finite-initial-history.v1:'+proof.entryHash+':';
 const rows=new Map();
 for(const k of ['entry','selector','ack','capsule'])rows.set(root+k,await read(archive+k));
 for(const k of ['state','arm-ack','activation-completion','restore-send','restore-ack','receipt']){
  rows.set(cleanup+k,await read(archive+'cleanup-'+k));
 }
 const entry=decodeFiniteInitialEntry(rows.get(root+'entry'));
 const selector=decode('InitialSelector',rows.get(root+'selector')),ack=decode('InitialAck',rows.get(root+'ack'));
 const capsule=decodeFiniteInitialCapsule(rows.get(root+'capsule'));
 const receipt=readRestoration(rows,entry,selector,ack,null);
 if(entry.entryHash!==proof.entryHash||entry.commandId!==proof.commandId||capsule.C1>=before||
    capsule.materialHash!==proof.materialHash||capsule.activatedDeploymentId!==proof.activationId||
    capsule.activatedVersionId!==proof.versionId||receipt?.receiptHash!==proof.receiptHash||
    receipt.capsuleHash!==proof.capsuleHash||receipt.planHash!==proof.planHash||
    receipt.deploymentId!==proof.restoredId)fail();
 if((await scan(archive+'expired-form-',1)).size)fail();
 const copies=await expiredForm(scan,read,capsule,before,archive);
 if(!copies.length)fail();
 return copies;
}


// A consumed choice is never eligible for reuse. Only the independently
// restored predecessor can leave its live namespace, after expiry, with
// all seven approval rows intact. A single inactive upload requires its
// own exact version pin, completed restoration and owner cleanup receipts.
export async function readSpentChoiceForArchive(scan,read,archive,capsule,plan,material,actorId,arm,completion,retired=null,mark=()=>{}){
 mark('actor_archive_form');
 const prefix='connection-preparation:'+capsule.preconnectionId+':';
 const revoked=retired?.proof===revokedRead247;
 const exchanged=isExchangedRead(retired?.proof),linked=revoked||exchanged;
 const rows=await scan(prefix,linked?6:4);
 if(rows.size!==(linked?5:3)||!rows.has(prefix+'source')||!rows.has(prefix+'record')||!rows.has(prefix+'connection:approval'))fail();
 const copies=[];
 async function take(key,kind,label){
  const raw=rows.has(key)?rows.get(key):await read(key);
  const value=owner(kind,raw);
  copies.push([key,archive+'spent-'+label,raw]);
  return value;
 }
 const snapshot=await take(prefix+'source','OwnerSourceSnapshot','source');
 const pre=await take(prefix+'record','Preconnection','record');
 const stage=await take(prefix+'connection:approval','StageApproval','stage');
 const approval=await take('connection-approval:'+stage.approvalHash,'ConfigurationApproval','approval');
 const key='owner-ticket:'+snapshot.initialTicketHash;
 const ticket=await take(key,'Ticket','ticket'),use=await take(key+':use','TicketUse','use');
 const project=await take('owner-project-ref:'+ticket.projectRef,'ProjectRef','project');
 if(ticket.createdAt<capsule.recordedAt||project.projectRef!==ticket.projectRef||
    project.issuedAt!==ticket.createdAt||project.expiresAt!==ticket.expiresAt||ticket.expiresAt>capsule.C0||
    snapshot.source.actorId!==actorId||!actorId||arm.alarmAt!==capsule.C0)fail();
 mark('actor_archive_enrollment');
 const retained=await scan(enrollmentPrefix,3);
 const raw=retained.get(enrollmentPrefix+'enrollment'),rawAck=retained.get(enrollmentPrefix+'ack');
 if(retained.size&&(!raw||retained.size!==(rawAck?2:1)))fail();
 const enrollment=raw?readExpiredEnrollment(raw,plan):null;
 const ack=rawAck?readPreparation('Ack',rawAck):null;
 validateHistoricalChoice({capsule,material,plan,actorId,arm,completion},
  {enrollment,ack,preconnection:pre,sourceSnapshot:snapshot,stageApproval:stage,approval,ticket,ticketUse:use,projectRef:project});
 if(retired?.proof===interruptedReadHistory||isUnconfirmedRead(retired?.proof)||retired?.proof===ackHistory||retired?.proof===restoredAckHistory||retired?.proof===restoredAck228||retired?.proof===restoredAck243){
  copies.push(...ackHistoryCopies({...retired,archive,capsule,plan,actorId,enrollment,ack,
   preconnection:pre,stageApproval:stage,approval,ticketUse:use}));
 }else if(revoked||retired?.independent||retired?.proof===spentReadHistory||retired?.proof===reservedReadHistory||retired?.proof===preparedReadHistory||isRestoredInstallation(retired?.proof)){
  mark('actor_archive_restore_ack');
  if(revoked||retired.proof===spentReadHistory||retired.proof===preparedReadHistory||retired.proof===reservedReadHistory)verifyPreparedReadAck(retired);
  if(retired.proof===reservedReadHistory||retired.proof===interruptedAuthorizationHistory||isSealedConsent(retired.proof)){
   const activation=owner('ConnectionReceipt',retired.effects.get([...retired.effects.keys()].find(k=>k.endsWith(':receipt'))));
   copies.push(...await reservedReadCopies({proof:retired.proof,scan,archive,capsule,actorId,enrollment,pre,ticket,material,activation,
    barrier:retired.barrier,retirement:exchanged?{...retired,plan}:null,
    recovery:revoked||retired.proof===revokedRead254?{restoreSend:retired.restoreSend,restoreAck:retired.restoreAck}:null,mark}));
  }
  if(!linked&&(retired.proof===interruptedAuthorizationHistory||isSealedConsent(retired.proof))){
   copies.push(...sealedConsentCleanupCopies({...retired,archive,capsule,plan,actorId,enrollment}));
  }else if(!exchanged&&isRestoredInstallation(retired.proof)){
   copies.push(...neverIssuedCleanupCopies({...retired,archive,capsule,plan,actorId,enrollment}));
  }
  mark('actor_archive_installed');
  copies.push(...installedChoiceCopies({...retired,archive,capsule,plan,actorId,enrollment,ack,
   preconnection:pre,stageApproval:stage,approval,snapshot,ticket,use}));
 }else if(retired){
  copies.push(...retiredUploadCopies({...retired,archive,capsule,plan,actorId,enrollment,ack,
   preconnection:pre,stageApproval:stage,approval}));
 }
 if(raw)copies.push([enrollmentPrefix+'enrollment',archive+'spent-enrollment',raw]);
 if(rawAck)copies.push([enrollmentPrefix+'ack',archive+'spent-ack',rawAck]);
 return copies;
}

// Called only inside the transaction that installs the separately admitted
// successor. The caller has just checked the provider and the original run.
export async function archiveRestoredInitialEntry({tx,check,previousEntry,successor,proof,actorId,barrier,mark=()=>{}}){
 mark('actor_archive_entry');
 const methods={get:tx.get,list:tx.list,getAlarm:tx.getAlarm,put:tx.put,delete:tx.delete};
 function guard(){
  check();
  for(const [k,v] of Object.entries(methods))if(typeof v!=='function'||tx[k]!==v)fail();
 }
 async function call(k,...args){
  guard();const result=await Reflect.apply(methods[k],tx,args);guard();return result;
 }
 const read=key=>call('get',key);
 async function scan(prefix,limit){
  const rows=await call('list',{prefix,limit});
  if(!(rows instanceof Map)||rows.size>limit||[...rows.keys()].some(key=>!key.startsWith(prefix)))fail();
  return rows;
 }
 const old=decodeFiniteInitialEntry(previousEntry);
 const beforeForm=beforeFormCommand(old.commandId);
 if(beforeForm)requirePreFormCommitment(proof);
 const uploadOnly=inactiveUploadFor(old.commandId);
 if(uploadOnly&&(proof!==uploadOnly||old.sourceRevision!==proof.sourceRevision||
    old.I0!==proof.I0||old.operationDeadline!==proof.operationDeadline||old.initialInstanceId!==proof.initialInstanceId||
    old.qaVersionId!==proof.qaVersionId||successor.I0<=proof.observedAt))fail();
 if(old.entryHash!==proof.entryHash||old.commandId!==proof.commandId||
    successor.commandId===old.commandId||successor.initialInstanceId===old.initialInstanceId||
    !Number.isSafeInteger(successor.I0)||successor.I0<=old.I0+1080000||await call('getAlarm')!==null)fail();
 const archive='afw.finite-initial-history.v1:'+old.entryHash+':';
 const revoked=proof===revokedRead247,exchanged=isExchangedRead(proof);
 mark('actor_archive_scope');
 for(const prefix of [archive,...((revoked||exchanged)?[]:['owner-connection-ref:']),'preparation:','afw.finite-owner-selection.v1:',
  'afw.qa-finite-trial.v1:',
  ...(proof===reservedReadHistory||proof===interruptedAuthorizationHistory||isSealedConsent(proof)?[]:['afw.finite-preparation-issuer.v1:','afw.finite-owner-issuer-provenance.v1:']),
  'afw.finite-preparation-notice.v1:',
  'afw.finite-preparation-cleanup-scope.v1:','source-selection:']){
  if((await scan(prefix,1)).size)fail();
 }
 if(proof===manualRead224&&(old.qaVersionId!==proof.qaVersionId||old.initialInstanceId!==proof.initialInstanceId))fail();
 if((proof===installedRead274||proof===installedRead258||proof===installedRead252||proof===installedRead250||proof===installedRead245||proof===restoredAck243||proof===restoredAck228||proof===manualRead224||proof===interruptedReadHistory||proof===inactiveRead222)&&old.operationDeadline!==proof.operationDeadline)fail();
 const interruptedRead=proof===ackHistory||proof===interruptedReadHistory,closedRead=proof===restoredAckHistory||proof===restoredAck228||proof===restoredAck243;
 const unconfirmed=isUnconfirmedRead(proof);
 const acknowledged=interruptedRead||closedRead||unconfirmed;
 const spentBeforeEnrollment=proof===spentForm241;
 if(old.commandId===exchangedRead262.commandId&&proof!==exchangedRead262)fail();
 if(old.commandId===exchangedRead272.commandId&&proof!==exchangedRead272)fail();
 if(old.commandId===exchangedRead265.commandId&&proof!==exchangedRead265)fail();
 if(old.commandId===revokedRead254.commandId&&proof!==revokedRead254)fail();
 if(old.commandId===revokedRead247.commandId&&!revoked)fail();
 if(old.commandId===unacknowledgedConsent260.commandId&&proof!==unacknowledgedConsent260)fail();
 if(old.commandId===installedRead274.commandId&&proof!==installedRead274)fail();
 if(old.commandId===installedRead258.commandId&&proof!==installedRead258)fail();
 if(old.commandId===installedRead252.commandId&&proof!==installedRead252)fail();
 if(old.commandId===installedRead250.commandId&&proof!==installedRead250)fail();
 if(old.commandId===installedRead245.commandId&&proof!==installedRead245)fail();
 if(old.commandId===restoredAck243.commandId&&proof!==restoredAck243)fail();
 if(old.commandId===spentForm241.commandId&&!spentBeforeEnrollment)fail();
 if(old.commandId===expiredForm263.commandId&&proof!==expiredForm263)fail();
 if(old.commandId===expiredForm248.commandId&&proof!==expiredForm248)fail();
 if(old.commandId===expiredForm240.commandId&&proof!==expiredForm240)fail();
 if(old.commandId===expiredForm237.commandId&&proof!==expiredForm237)fail();
 const unusedForm=proof===expiredForm263||proof===expiredForm248||proof===expiredForm231||proof===expiredForm232||proof===expiredForm237||proof===expiredForm240;
 const expired=proof===expiredFormHistory||unusedForm||spentBeforeEnrollment,reading=beforeForm||expired||proof===expiredReadProof;
 if((beforeForm||unusedForm||spentBeforeEnrollment)&&old.operationDeadline!==proof.operationDeadline)fail();
 if((beforeForm||expired)&&old.qaVersionId!==proof.qaVersionId)fail();
 if(reading&&(old.initialInstanceId!==proof.initialInstanceId||old.I0!==proof.I0||old.sourceRevision!==proof.sourceRevision||
    successor.I0<=proof.observedAt||(await scan('owner-ticket:',1)).size!==(beforeForm?0:1)))fail();
 const prepared=revoked||proof===spentReadHistory||proof===preparedReadHistory||proof===reservedReadHistory;
 const independent=proof===recoveredPreparation||proof===manualRead224,alarmed=isRestoredInstallation(proof),installed=alarmed||independent||prepared;
 mark('actor_archive_owner_keys');
 const effects=await scan('afw.finite-policy-effect.v1:',installed||acknowledged?7:4);
 const closure=await scan('afw.finite-owner-cleanup.v1:',exchanged?5:3);
 const inactive=proof.inactiveVersionId;
 if(acknowledged){
  if(old.initialInstanceId!==proof.initialInstanceId||old.I0!==proof.I0||old.sourceRevision!==proof.sourceRevision||
     old.qaVersionId!==proof.qaVersionId||closure.size!==(closedRead||unconfirmed?2:1)||effects.size!==(unconfirmed?4:5)||!(await scan('connection-approval:',1)).size)fail();
 }else if(installed){
  if((proof===installedRead274||proof===installedRead258||proof===installedRead252||proof===installedRead250||proof===installedRead245||isSealedConsent(proof)||proof===interruptedAuthorizationHistory||proof===timedReadHistory||proof===installedReadHistory||prepared||proof===reconnectHistory)&&old.qaVersionId!==proof.qaVersionId)fail();
  if((isSealedConsent(proof)||proof===interruptedAuthorizationHistory||proof===timedReadHistory||proof===spentReadHistory)&&old.operationDeadline!==proof.operationDeadline)fail();
  if(prepared&&(old.initialInstanceId!==proof.initialInstanceId||closure.size!==1))fail();
  if(alarmed&&(old.initialInstanceId!==proof.initialInstanceId||closure.size!==(exchanged?4:2)))fail();
  if(old.I0!==proof.I0||old.sourceRevision!==proof.sourceRevision||successor.I0<=Date.parse(proof.recoveredAt)||
     effects.size!==6||independent&&closure.size>1||!(await scan('connection-approval:',1)).size)fail();
 }else if(inactive===undefined){
  if(effects.size||closure.size)fail();
 }else if(!inactive||effects.size!==3||closure.size!==2||!(await scan('connection-approval:',1)).size)fail();
 mark('actor_archive_initial');
 const prep=await scan(root,7),journal=await scan(cleanup,Object.keys(kinds).length+1);
 const keys=Object.keys(kinds).filter(k=>interruptedRead||prepared?k!=='receipt':!independent||!['restore-send','restore-ack','receipt'].includes(k));
 if(prep.size!==6||prep.get(root+'entry')!==previousEntry||journal.size!==keys.length||
    keys.some(k=>!journal.has(cleanup+k)))fail();
 const capsule=decodeFiniteInitialCapsule(prep.get(root+'capsule'));
 const claim=decode('InitialClaim',prep.get(root+'once')),selector=decode('InitialSelector',prep.get(root+'selector'));
 const ack=decode('InitialAck',prep.get(root+'ack')),material=decode('InitialMaterial',prep.get(root+'material:'+proof.materialHash));
 const rows=new Map([...prep,...journal]),receipt=readRestoration(rows,old,selector,ack,null);
 if(interruptedRead||prepared){
  const interrupted=interruptedAlarm(rows,old,selector,ack,null);
  if(receipt!==null||interrupted?.stage!=='ack_without_receipt'||interrupted.stateHash!==proof.stateHash||
     interrupted.capsuleHash!==proof.capsuleHash||interrupted.planHash!==proof.planHash)fail();
 }else if(independent){
  const interrupted=interruptedAlarm(rows,old,selector,ack,null);
  if(receipt!==null||interrupted?.stage!=='no_send_record'||interrupted.stateHash!==proof.stateHash||
     interrupted.capsuleHash!==proof.capsuleHash||interrupted.planHash!==proof.planHash)fail();
 }else if(!receipt||receipt.receiptHash!==proof.receiptHash||receipt.capsuleHash!==proof.capsuleHash||
    receipt.planHash!==proof.planHash||receipt.deploymentId!==proof.restoredId||(alarmed||reading||closedRead||unconfirmed||uploadOnly)&&receipt.observedAt!==proof.observedAt)fail();
 if(capsule.activatedDeploymentId!==proof.activationId||capsule.activatedVersionId!==proof.versionId||
    ((acknowledged||reading||installed||inactive!==undefined)&&claim.claimHash!==proof.claimHash)||
    claim.commandHash!==old.commandHash||claim.claimHash!==material.claimHash||selector.claimHash!==claim.claimHash||
    claim.ids.preconnectionId!==capsule.preconnectionId||material.preconnectionId!==capsule.preconnectionId||
    material.materialHash!==proof.materialHash||selector.materialHash!==proof.materialHash||
    ack.materialHash!==proof.materialHash||ack.claimHash!==claim.claimHash||
    initialCanonical(claim.intent)!==initialCanonical(material.intent))fail();
 mark('actor_archive_plan');
 const plan=historical(journal.get(cleanup+'plan'),'afw.finite-initial-cleanup-plan.v1',proof.planHash);
 const sent=cleanupRecord('ActivationSend',journal.get(cleanup+'activation-send'));
 const activated=cleanupRecord('ActivationAck',journal.get(cleanup+'activation-ack'));
 const completion=cleanupRecord('ActivationCompletion',journal.get(cleanup+'activation-completion'));
 if((acknowledged||installed||reading||uploadOnly)&&(plan.baselineVersionId!==proof.baselineVersionId||plan.baselineDeploymentId!==proof.baselineDeploymentId))fail();
 if(plan.entryHash!==old.entryHash||plan.materialHash!==proof.materialHash||
    plan.candidateVersionId!==proof.versionId||plan.C1!==capsule.C1||
    sent.planHash!==proof.planHash||activated.planHash!==proof.planHash||activated.sendHash!==sent.recordHash||
    activated.deploymentId!==proof.activationId||completion.sendHash!==sent.recordHash||completion.ackHash!==activated.recordHash)fail();
 const up='afw.finite-initial-upload.v1:'+old.entryHash+':';
 historical(await read(up+'backup'),'afw.finite-initial-upload-backup.v1',plan.manifestHash);
 const uploaded=upload('Receipt',await read(up+'receipt'));
 if(uploaded.entryHash!==old.entryHash||uploaded.materialHash!==proof.materialHash||
    uploaded.manifestHash!==plan.manifestHash||uploaded.uploadedVersionId!==proof.versionId||
    uploaded.moduleHash!==plan.moduleHash||uploaded.configurationHash!==plan.configurationHash)fail();
 const hasApproval=(await scan('connection-approval:',1)).size>0;
 if((beforeForm||unusedForm)&&hasApproval)fail();
 // The observation is not an approval. Require the actual consumed choice,
 // without any enrollment, then validate all seven linked records below.
 if(spentBeforeEnrollment&&(!hasApproval||(await scan(enrollmentPrefix,1)).size))fail();
 const forms=hasApproval?
  await readSpentChoiceForArchive(scan,read,archive,capsule,{...plan,recordHash:proof.planHash},material,actorId,
   cleanupRecord('ArmAck',journal.get(cleanup+'arm-ack')),completion,
   independent?{independent,proof,effects,closure}:acknowledged||alarmed||prepared||inactive?{proof,barrier,inactiveVersionId:inactive,restoreSend:cleanupRecord('RestoreSend',journal.get(cleanup+'restore-send')),
    restoreAck:cleanupRecord('RestoreAck',journal.get(cleanup+'restore-ack')),restoration:receipt,effects,closure}:null,mark):
  await expiredForm(scan,read,capsule,successor.I0,archive);
 if(old.entryHash===retainedFormSuccessor){
  forms.push(...await readArchivedExpiredForm({scan,read,proof:firstRestoredPreparation,before:old.I0}));
 }
 if(beforeForm&&forms.length!==0||unusedForm&&forms.length!==3||spentBeforeEnrollment&&forms.length!==7)fail();
 if(proof===expiredFormHistory&&![3,7,8,9].includes(forms.length))fail();
 mark('actor_archive_inventory');
 const expected=new Map(forms.map(([key,,raw])=>[key,raw]));
 if(expected.size!==forms.length)fail();
 for(const prefix of ['owner-ticket:','owner-project-ref:','connection-approval:',enrollmentPrefix,'connection-preparation:']){
  const count=[...expected.keys()].filter(k=>k.startsWith(prefix)).length;
  const rows=await scan(prefix,count+1);
  if(rows.size!==count)fail();
  for(const [key,raw] of rows)if(!expected.has(key)||expected.get(key)!==raw)fail();
 }
 const copies=[...prep,...journal].map(([key,v])=>[key,archive+(key.startsWith(root)?
  key.slice(root.length):'cleanup-'+key.slice(cleanup.length)),v]);
 if(beforeForm)copies.push([null,archive+'restored-before-form',initialCanonical({
  entryHash:old.entryHash,receiptHash:receipt.receiptHash,outcome:'restored_before_form',authorizesEffects:false})]);
 if(spentBeforeEnrollment)copies.push([null,archive+'spent-before-enrollment',initialCanonical({
  entryHash:old.entryHash,outcome:'spent_before_enrollment',authorizesEffects:false})]);
 if(exchanged)copies.push([null,archive+'exchanged-read-revoked',initialCanonical({
  entryHash:old.entryHash,outcome:'exchanged_read_revoked',journal:proof.forward,
  sdkReductionReturned:true,authorizesEffects:false})]);
 if(revoked)copies.push([null,archive+'revoked-without-exchange',initialCanonical({
  entryHash:old.entryHash,outcome:'revoked_without_exchange',journal:proof.forward,
  alarmReceipt:null,sdkReference:null,sdkRevocationReceipt:null,authorizesEffects:false})]);
 if(proof===revokedRead254)copies.push([null,archive+'revoked-before-ack',initialCanonical({
  entryHash:old.entryHash,outcome:'grant_send_revoked_without_ack',journal:proof.forward,
  issuerAck:null,sdkReference:null,authorizesEffects:false})]);
 if(proof===consumedRead230)copies.push([null,archive+'consumed-without-grant',initialCanonical({
  entryHash:old.entryHash,outcome:'consumed_without_grant',journal:proof.forward,authorizesEffects:false})]);
 if(isExpiredConsent(proof))copies.push([null,archive+'expired-unused-consent',initialCanonical({
  entryHash:old.entryHash,outcome:'expired_unspent',journal:'authorization_link',authorizesEffects:false})]);
 if(proof===unacknowledgedConsent260)copies.push([null,archive+'unacknowledged-primary-request',initialCanonical({
  entryHash:old.entryHash,outcome:'expired_unspent_without_authorization_ack',journal:'authorization_send',
  authorizationAck:null,authorizationLink:null,authorizesEffects:false})]);
 if(proof===interruptedAuthorizationHistory)copies.push([null,archive+'unacknowledged-authorization',initialCanonical({
  entryHash:old.entryHash,outcome:'authorization_send_without_ack',authorizationAck:null,authorizesEffects:false})]);
 if(uploadOnly)copies.push([null,archive+'inactive-upload-ack',initialCanonical({...proof,
  outcome:'upload_ack_without_activation_send',activationSend:null,authorizesEffects:false})]);
 if(unconfirmed)copies.push([null,archive+'unconfirmed-read-send',initialCanonical({...proof,
  outcome:'activation_send_without_ack',activationAck:null,activationReceipt:null,authorizesEffects:false})]);
 if(closedRead)copies.push([null,archive+'restored-read-acks',initialCanonical({...proof,
  outcome:'read_ack_without_completion',activationReceipt:null,authorizesEffects:false})]);
 if(prepared)copies.push([null,archive+'installed-unreceipted-restore',initialCanonical({...proof,
  outcome:'ack_without_receipt',alarmReceipt:null,authorizesEffects:false})]);
 if(interruptedRead)copies.push([null,archive+'unreceipted-acks',initialCanonical({...proof,
  outcome:'ack_without_receipt',activationReceipt:null,alarmReceipt:null,authorizesEffects:false})]);
 if(independent)copies.push([null,archive+'independent-recovery',initialCanonical({...proof,
  outcome:'separately_recovered',alarmReceipt:null,authorizesEffects:false})]);
 copies.push(...forms);
 mark('actor_archive_copy');
 for(const [,dest,raw] of copies)await call('put',dest,raw);
 mark('actor_archive_readback');
 for(const [,dest,raw] of copies)if(await read(dest)!==raw)fail();
 mark('actor_archive_retire');
 for(const [key] of copies)if(key!==null&&key!==root+'entry'){
  if(await call('delete',key)!==true||await read(key)!==undefined)fail();
 }
 guard();
}
