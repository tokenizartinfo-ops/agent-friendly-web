import {decodeFinitePreparationRecord as decode,hashFinitePreparationRecord as hash,hashFiniteOwnerEvidence as evidence,hashFiniteOwnerPreparationProject as projectHash} from './mcp-qa-finite-preparation-records.mjs';

// Diagnostic only. A linked set of keys neither grants access nor qualifies
// an archive. The writer must decode and verify every original row separately.
export async function inspectClosedForm(tx,capsule,at,check){
 const fail=()=>{throw Error('Closed form observation unavailable');};
 if(!Number.isSafeInteger(at)||at<capsule.C0||at>=capsule.C1)fail();
 const rows=new Map();
 for(const prefix of ['connection-approval:','connection-preparation:','owner-ticket:','owner-project-ref:']){
  check();
  const part=await tx.list({prefix,limit:2});
  check();
  if(!(part instanceof Map)||part.size>2||[...part.keys()].some(k=>typeof k!=='string'||!k.startsWith(prefix)))fail();
  if(prefix==='connection-approval:'&&part.size===1)return inspectSpentForm(tx,capsule,part,check);
  if(part.size>1)return 'other';
  for(const [key,raw] of part)rows.set(key,raw);
 }
 if(!rows.size)return 'empty';
 if(rows.size!==3)return 'other';
 const read=key=>{
  const raw=rows.get(key);
  if(typeof raw!=='string'||raw.length>65536)fail();
  return JSON.parse(raw);
 };
 const id=capsule.preconnectionId,hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
 try{
  const s=read('connection-preparation:'+id+':source');
  if(!hex(s.initialTicketHash))return 'other';
  const t=read('owner-ticket:'+s.initialTicketHash);
  if(!hex(t.projectRef))return 'other';
  const p=read('owner-project-ref:'+t.projectRef);
  return s.preconnectionId===id&&t.preconnectionId===id&&p.preconnectionId===id&&
   s.source.phase==='closed_ui'&&s.source.sourceRevision===capsule.sourceRevision&&
   t.sourceRevision===capsule.sourceRevision&&p.sourceRevision===capsule.sourceRevision&&
   t.ticketHash===s.initialTicketHash&&t.action==='connection'&&t.connectionRef===null&&
   p.projectRef===t.projectRef&&p.subjectHash===t.subjectHash&&hex(t.subjectHash)&&
   Number.isSafeInteger(t.expiresAt)&&t.expiresAt<=capsule.C0&&t.expiresAt<at&&p.expiresAt===t.expiresAt
   ?'linked':'other';
 }catch{return 'other';}
}

// A consumed preparation may precede enrollment. Report only this narrow
// pattern after restoration. It cannot stand in for a grant or an archive.
async function inspectSpentForm(tx,capsule,rows,check){
 const all=new Map(rows);
 for(const [prefix,expected] of [['connection-preparation:',3],['owner-ticket:',2],['owner-project-ref:',1],['afw.finite-preparation-cleanup.v1:',0]]){
  check();
  const part=await tx.list({prefix,limit:expected+1});
  check();
  if(!(part instanceof Map)||part.size!==expected)return 'other';
  for(const [k,v] of part){
   if(typeof k!=='string'||!k.startsWith(prefix))return 'other';
   all.set(k,v);
  }
 }
 const id=capsule.preconnectionId,prefix='connection-preparation:'+id+':';
 try{
  const snap=decode('OwnerSourceSnapshot',all.get(prefix+'source')),source=snap.source;
  const pre=decode('Preconnection',all.get(prefix+'record'));
  const stage=decode('StageApproval',all.get(prefix+'connection:approval'));
  const approval=decode('ConfigurationApproval',all.get('connection-approval:'+stage.approvalHash));
  const key='owner-ticket:'+snap.initialTicketHash;
  const ticket=decode('Ticket',all.get(key)),use=decode('TicketUse',all.get(key+':use'));
  const project=decode('ProjectRef',all.get('owner-project-ref:'+ticket.projectRef));
  const realm=evidence('realm',{...source.access,origin:source.origin});
  const subject=evidence('subject',{accessRealmHash:realm,subject:pre.owner.subject});
  const decision=evidence('decision',{ticket,decision:'approve',projectHash:projectHash(source.project),
   goal:source.goal,clientId:source.clientId,approvedAt:approval.approvedAt,expiresAt:approval.expiresAt});
  if([snap,pre,stage,ticket,project].some(x=>x.preconnectionId!==id)||
     [source,pre,stage,approval,ticket,project].some(x=>x.sourceRevision!==capsule.sourceRevision)||
     source.qaVersionId!==capsule.qaVersionId||source.currentPublication.versionId!==capsule.activatedVersionId||
     source.currentPublication.deploymentId!==capsule.activatedDeploymentId||source.window.startedAt!==capsule.I0||
     source.window.expiresAt!==capsule.C0||pre.actorId!==source.actorId||pre.owner.accessRealmHash!==realm||
     pre.clientId!==source.clientId||pre.resource!==source.resource||approval.clientId!==source.clientId||
     pre.baselineHash!==evidence('baseline',source.initialBaseline)||projectHash(pre.project)!==approval.projectHash||
     approval.projectHash!==projectHash(source.project)||ticket.projectRef!==project.projectRef||
     project.projectId!==source.project.projectId||project.revision!==source.project.revision||
     [ticket,project,approval].some(x=>x.subjectHash!==subject)||ticket.action!=='connection'||ticket.connectionRef!==null||
     ticket.createdAt<capsule.recordedAt||ticket.createdAt!==project.issuedAt||ticket.expiresAt!==project.expiresAt||
     ticket.expiresAt>capsule.C0||stage.stage!=='connection'||stage.approvalHash!==pre.approvalHash||
     hash('ConfigurationApproval',approval)!==pre.approvalHash||[ticket,use,stage].some(x=>x.ticketHash!==snap.initialTicketHash)||
     approval.csrfReceiptHash!==decision||use.recordHash!==decision||pre.startedAt!==approval.approvedAt||
     pre.expiresAt!==approval.expiresAt||use.consumedAt<approval.approvedAt||use.consumedAt>=approval.expiresAt)return 'other';
  return 'spent_before_enrollment';
 }catch{return 'other';}
}
