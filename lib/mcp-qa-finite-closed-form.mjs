// Diagnostic only. A linked set of keys neither grants access nor qualifies
// an archive. The writer must decode and verify every original row separately.
export async function inspectClosedForm(tx,capsule,at,check){
 const fail=()=>{throw Error('Closed form observation unavailable');};
 if(!Number.isSafeInteger(at)||at<capsule.C0||at>=capsule.C1)fail();
 const rows=new Map();
 let spent=false;
 for(const prefix of ['connection-approval:','connection-preparation:','owner-ticket:','owner-project-ref:']){
  check();
  const limit=spent&&prefix==='connection-preparation:'?4:spent&&prefix==='owner-ticket:'?3:2;
  const part=await tx.list({prefix,limit});
  check();
  if(!(part instanceof Map)||part.size>limit||[...part.keys()].some(k=>typeof k!=='string'||!k.startsWith(prefix)))fail();
  if(part.size===limit)return 'other';
  if(prefix==='connection-approval:'&&part.size){
   if(!/^connection-approval:[0-9a-f]{64}$/.test(part.keys().next().value))return 'other';
   spent=true;
  }
  for(const [key,raw] of part)rows.set(key,raw);
 }
 if(!rows.size)return 'empty';
 if(rows.size!==(spent?7:3))return 'other';
 if(spent){
  check();
  const enrollment=await tx.list({prefix:'afw.finite-preparation-cleanup.v1:',limit:1});
  check();
  if(!(enrollment instanceof Map))fail();
  if(enrollment.size)return 'other';
 }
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
  // Diagnostic links only. The archival reader independently verifies all
  // record hashes, provenance, owner and approval data before any write.
  if(spent){
   const k='connection-preparation:'+id+':',pre=read(k+'record'),stage=read(k+'connection:approval');
   if(!hex(stage.approvalHash))return 'other';
   const a=read('connection-approval:'+stage.approvalHash),use=read('owner-ticket:'+s.initialTicketHash+':use');
   if([stage,pre,a].some(x=>x.sourceRevision!==capsule.sourceRevision)||
      stage.preconnectionId!==id||pre.preconnectionId!==id||stage.stage!=='connection'||
      pre.approvalHash!==stage.approvalHash||stage.ticketHash!==s.initialTicketHash||
      use.ticketHash!==s.initialTicketHash||a.subjectHash!==t.subjectHash||
      !hex(use.recordHash)||use.recordHash!==a.csrfReceiptHash||
      ![a.approvedAt,a.expiresAt,use.consumedAt,t.createdAt].every(Number.isSafeInteger)||
      t.createdAt>a.approvedAt||a.approvedAt>use.consumedAt||use.consumedAt>=a.expiresAt||a.expiresAt>t.expiresAt||
      s.source.currentPublication.deploymentId!==capsule.activatedDeploymentId||
      s.source.currentPublication.versionId!==capsule.activatedVersionId||s.source.qaVersionId!==capsule.qaVersionId)return 'other';
  }
  return s.preconnectionId===id&&t.preconnectionId===id&&p.preconnectionId===id&&
   s.source.phase==='closed_ui'&&s.source.sourceRevision===capsule.sourceRevision&&
   t.sourceRevision===capsule.sourceRevision&&p.sourceRevision===capsule.sourceRevision&&
   t.ticketHash===s.initialTicketHash&&t.action==='connection'&&t.connectionRef===null&&
   p.projectRef===t.projectRef&&p.subjectHash===t.subjectHash&&hex(t.subjectHash)&&
   Number.isSafeInteger(t.expiresAt)&&t.expiresAt<=capsule.C0&&t.expiresAt<at&&p.expiresAt===t.expiresAt
   ?(spent?'spent_before_enrollment':'linked'):'other';
 }catch{return 'other';}
}
