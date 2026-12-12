import {decodeFiniteInitialEntry} from './mcp-qa-finite-initial-entry-records.mjs';
import {decodeFiniteInitialMaterialRecord as decode,initialHash,initialCanonical} from './mcp-qa-finite-initial-material-records.mjs';
import {decodeFiniteInitialCapsule} from './mcp-qa-finite-initial-capsule-records.mjs';
import {FINITE_INITIAL_CLEANUP_PREFIX as cleanup,FINITE_INITIAL_CLEANUP_KINDS as kinds,
 decodeFiniteInitialCleanupRecord as cleanupRecord} from './mcp-qa-finite-initial-cleanup-records.mjs';
import {decodeFiniteInitialUploadRecord as upload} from './mcp-qa-finite-initial-upload-records.mjs';
import {decodeFinitePreparationRecord as owner} from './mcp-qa-finite-preparation-records.mjs';
import {readRestoration} from './mcp-qa-finite-initial-observation.mjs';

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

// GET may have left an expired form. Its source, ticket and project mapping
// stay at their old IDs. Never clear or transfer an approval to the successor.
async function checkForm(scan,read,capsule,at){
 const prefix='connection-preparation:'+capsule.preconnectionId+':';
 const rows=await scan(prefix,2);
 if(!rows.size)return;
 if(rows.size!==1||!rows.has(prefix+'source'))fail();
 const snapshot=owner('OwnerSourceSnapshot',rows.get(prefix+'source'));
 const key='owner-ticket:'+snapshot.initialTicketHash;
 const ticket=owner('Ticket',await read(key));
 const project=owner('ProjectRef',await read('owner-project-ref:'+ticket.projectRef));
 if(snapshot.preconnectionId!==capsule.preconnectionId||snapshot.source.sourceRevision!==capsule.sourceRevision||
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
 for(const prefix of [archive,'afw.qa-finite-trial.v1:','afw.finite-policy-effect.v1:',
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
 await checkForm(scan,read,capsule,successor.I0);
 const copies=[...prep,...journal].map(([key,v])=>[key,archive+(key.startsWith(root)?
  key.slice(root.length):'cleanup-'+key.slice(cleanup.length)),v]);
 for(const [,dest,raw] of copies)await call('put',dest,raw);
 for(const [,dest,raw] of copies)if(await read(dest)!==raw)fail();
 for(const [key] of copies)if(key!==root+'entry'){
  if(await call('delete',key)!==true||await read(key)!==undefined)fail();
 }
 guard();
}
