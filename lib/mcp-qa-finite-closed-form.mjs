import {decodeFinitePreparationRecord as owner} from './mcp-qa-finite-preparation-records.mjs';
const fail=()=>{throw Error('Prior restored preparation could not be archived');};

// A closed GET writes exactly three rows together. Their global keys must
// not become the next owner's live inventory. A POST disqualifies the form.
export async function expiredForm(scan,read,capsule,at,archive){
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

// Read-only, inside the closed observation transaction. No ticket data leaves
// this function. Admission must still validate the original rows for itself.
export async function inspectClosedForm(tx,capsule,at,check){
 if(!Number.isSafeInteger(at)||at<capsule.C0||at>=capsule.C1)fail();
 const rows=new Map();
 for(const prefix of ['connection-approval:','connection-preparation:','owner-ticket:','owner-project-ref:']){
  check();
  const part=await tx.list({prefix,limit:2});
  check();
  if(!(part instanceof Map)||part.size>2||[...part.keys()].some(k=>typeof k!=='string'||!k.startsWith(prefix)))fail();
  if(part.size>1||prefix==='connection-approval:'&&part.size)return 'other';
  for(const [key,raw] of part)rows.set(key,raw);
 }
 if(!rows.size)return 'empty';
 if(rows.size!==3)return 'other';
 const scan=async prefix=>new Map([...rows].filter(([k])=>k.startsWith(prefix)));
 const read=async key=>rows.get(key);
 let copies;
 try{copies=await expiredForm(scan,read,capsule,at,'');}catch{return 'other';}
 check();
 return copies.length===3&&copies.every(([key,,raw])=>rows.has(key)&&rows.get(key)===raw)?'unused':'other';
}
