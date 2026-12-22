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
  if(part.size>1||prefix==='connection-approval:'&&part.size)return 'other';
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
