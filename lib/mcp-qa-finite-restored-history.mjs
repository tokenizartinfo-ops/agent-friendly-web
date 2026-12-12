import {decodeFiniteInitialEntry} from './mcp-qa-finite-initial-entry-records.mjs';
import {decodeFiniteInitialMaterialRecord as decode,initialHash,initialCanonical} from './mcp-qa-finite-initial-material-records.mjs';
import {decodeFiniteInitialCapsule} from './mcp-qa-finite-initial-capsule-records.mjs';
import {FINITE_INITIAL_CLEANUP_PREFIX as cleanup,FINITE_INITIAL_CLEANUP_KINDS as kinds,
 decodeFiniteInitialCleanupRecord as cleanupRecord} from './mcp-qa-finite-initial-cleanup-records.mjs';
import {decodeFiniteInitialUploadRecord as upload} from './mcp-qa-finite-initial-upload-records.mjs';
import {decodeFinitePreparationRecord as owner} from './mcp-qa-finite-preparation-records.mjs';
import {readRestoration} from './mcp-qa-finite-initial-observation.mjs';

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

// Custody 48998358950, after restoration of the single initial GET.
// This is a predecessor proof only. It cannot authorize a new preparation.
export const restoredPreparation=Object.freeze({
 commandId:7655033132,entryHash:retainedFormSuccessor,
 materialHash:'01eebabc3242256da54fc32cf15f5d400b2f8c99e95b63e28c42e5519bd5cc32',
 capsuleHash:'3dc0df74449e67f28d71229fb0058f382940e53688e575bd181b41f7d1c4191e',
 planHash:'0f34506e66977948ef55049aa78e21eff92715bfd8a88f16d6daa0eb942504d0',
 receiptHash:'5aacc27952c8fffb35ce3cffff55a4aa5df3d5e39315ff9cfdfc062a888854f6',
 activationId:'b1b02717-008b-4fbe-8703-b9e236db5550',versionId:'7ee416c8-f0c4-4217-b930-ca3b83240250',
 restoredId:'b5bbfb1b-ea1e-40f5-a69e-38419aad0671'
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

// Called only inside the transaction that installs the separately admitted
// successor. The caller has just checked the provider and the original run.
export async function archiveRestoredInitialEntry({tx,check,previousEntry,successor,proof}){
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
 if(old.entryHash!==proof.entryHash||old.commandId!==proof.commandId||
    successor.commandId===old.commandId||successor.initialInstanceId===old.initialInstanceId||
    !Number.isSafeInteger(successor.I0)||successor.I0<=old.I0+1080000||await call('getAlarm')!==null)fail();
 const archive='afw.finite-initial-history.v1:'+old.entryHash+':';
 for(const prefix of [archive,'connection-approval:','preparation:','afw.finite-owner-selection.v1:',
  'afw.qa-finite-trial.v1:','afw.finite-policy-effect.v1:',
  'afw.finite-preparation-issuer.v1:','afw.finite-owner-issuer-provenance.v1:','afw.finite-preparation-notice.v1:',
  'afw.finite-owner-cleanup.v1:','afw.finite-preparation-cleanup-scope.v1:','afw.finite-preparation-cleanup.v1:','source-selection:']){
  if((await scan(prefix,1)).size)fail();
 }
 const prep=await scan(root,7),journal=await scan(cleanup,Object.keys(kinds).length+1);
 if(prep.size!==6||prep.get(root+'entry')!==previousEntry||journal.size!==Object.keys(kinds).length||
    Object.keys(kinds).some(k=>!journal.has(cleanup+k)))fail();
 const capsule=decodeFiniteInitialCapsule(prep.get(root+'capsule'));
 const claim=decode('InitialClaim',prep.get(root+'once')),selector=decode('InitialSelector',prep.get(root+'selector'));
 const ack=decode('InitialAck',prep.get(root+'ack')),material=decode('InitialMaterial',prep.get(root+'material:'+proof.materialHash));
 const receipt=readRestoration(new Map([...prep,...journal]),old,selector,ack,null);
 if(!receipt||receipt.receiptHash!==proof.receiptHash||receipt.capsuleHash!==proof.capsuleHash||
    receipt.planHash!==proof.planHash||receipt.deploymentId!==proof.restoredId||
    capsule.activatedDeploymentId!==proof.activationId||capsule.activatedVersionId!==proof.versionId||
    claim.commandHash!==old.commandHash||claim.claimHash!==material.claimHash||selector.claimHash!==claim.claimHash||
    claim.ids.preconnectionId!==capsule.preconnectionId||material.preconnectionId!==capsule.preconnectionId||
    material.materialHash!==proof.materialHash||selector.materialHash!==proof.materialHash||
    ack.materialHash!==proof.materialHash||ack.claimHash!==claim.claimHash||
    initialCanonical(claim.intent)!==initialCanonical(material.intent))fail();
 const plan=historical(journal.get(cleanup+'plan'),'afw.finite-initial-cleanup-plan.v1',proof.planHash);
 const sent=cleanupRecord('ActivationSend',journal.get(cleanup+'activation-send'));
 const activated=cleanupRecord('ActivationAck',journal.get(cleanup+'activation-ack'));
 const completion=cleanupRecord('ActivationCompletion',journal.get(cleanup+'activation-completion'));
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
 const forms=await expiredForm(scan,read,capsule,successor.I0,archive);
 if(old.entryHash===retainedFormSuccessor){
  forms.push(...await readArchivedExpiredForm({scan,read,proof:firstRestoredPreparation,before:old.I0}));
 }
 const expected=new Map(forms.map(([key,,raw])=>[key,raw]));
 if(expected.size!==forms.length)fail();
 for(const prefix of ['owner-ticket:','owner-project-ref:']){
  const rows=await scan(prefix,3);
  if(rows.size!==forms.length/3)fail();
  for(const [key,raw] of rows)if(!expected.has(key)||expected.get(key)!==raw)fail();
 }
 const copies=[...prep,...journal].map(([key,v])=>[key,archive+(key.startsWith(root)?
  key.slice(root.length):'cleanup-'+key.slice(cleanup.length)),v]);
 copies.push(...forms);
 for(const [,dest,raw] of copies)await call('put',dest,raw);
 for(const [,dest,raw] of copies)if(await read(dest)!==raw)fail();
 for(const [key] of copies)if(key!==root+'entry'){
  if(await call('delete',key)!==true||await read(key)!==undefined)fail();
 }
 guard();
}
