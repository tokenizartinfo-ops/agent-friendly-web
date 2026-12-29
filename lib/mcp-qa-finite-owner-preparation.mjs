import {finiteOwnerOAuthTarget,qualifyFiniteOwnerOAuthRequest} from './mcp-qa-finite-owner-oauth-wire.mjs';
import {qualifyFiniteOwnerApprovedTicket,finiteOwnerAuthorizationLink,finiteOwnerGrantLink,finiteOwnerPreconnectionConnection,finiteOwnerConnectionRef,qualifyFiniteOwnerConnectionPair} from './mcp-qa-finite-owner-approved-ticket-facts.mjs';
import {qualifyFiniteOwnerInstalledStage} from './mcp-qa-finite-owner-stage-facts.mjs';
import {readPrivateQaFinitePolicySource} from './mcp-qa-finite-policy-setup-source.mjs';
import {readFiniteMaterialSeed} from './mcp-qa-finite-seed-http.mjs';
import {readQaGithubCredential} from './mcp-qa-github-read.mjs';
import {narrowFinitePolicySetupClock} from './mcp-qa-finite-policy-setup.mjs';
import {finiteFields as setupFields} from './mcp-finite-evidence.mjs';
import {retainFiniteOwnerStagePromise} from './mcp-qa-finite-stage-work.mjs';
import {createHash,randomBytes} from 'node:crypto';
import {verifyCloudflareAccessJwtWithExpiry} from './cloudflare-access-identity.mjs';
import {createDelegatedOAuthStore} from './delegated-oauth-store.mjs';
import {createDelegatedProjectRepository} from './delegated-project-repository.mjs';
import {createFinitePolicyEffectJournal} from './mcp-qa-finite-policy-journal.mjs';
import {finiteOwnerCommandBy,hashFiniteOwnerPreparationAudit as audit} from './mcp-qa-finite-preparation-records.mjs';
import {createFiniteOwnerPreparationStore} from './mcp-qa-finite-preparation-store.mjs';
import {validateFiniteOwnerSource,hashFiniteOwnerEvidence as evidence,hashFiniteOwnerPreparationProject as projectHash,hashFinitePreparationRecord as hash,encodeFinitePreparationRecord as encode} from './mcp-qa-finite-preparation-records.mjs';
import {readPrivateQaFiniteOwnerSource} from './mcp-qa-finite-owner-source.mjs';
const sha=value=>createHash('sha256').update(value).digest('hex');
const opaque=()=>randomBytes(32).toString('hex');
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const cookieName='__Host-afw-finite-prepare';
const canonical=v=>JSON.stringify(v);
const fail=(status=503)=>{const e=Error('Finite owner preparation unavailable');e.status=status;throw e;};
const current=lease=>{if(!lease||lease.signal?.aborted||typeof lease.assertCurrent!=='function')fail();lease.assertCurrent();};
const seals=(kind,v,key)=>({...v,[key]:hash(kind,v)});
const stageAdmissions=new WeakMap();
const requestContexts=new WeakMap();
export function readFiniteOwnerRequestContext(lease){
 current(lease);const context=requestContexts.get(lease);
 if(!context||!requestContexts.has(context.root))fail();
 const deadline=context.deadline();if(!Number.isSafeInteger(deadline)||Date.now()>=deadline)fail();
 return Object.freeze({root:context.root,deadline});
}
export function readFiniteOwnerRequestDeadline(lease){return readFiniteOwnerRequestContext(lease).deadline;}
function descendant(lease,parent,until,remaining=()=>Infinity){
 const ancestor=requestContexts.get(parent);if(!ancestor)return; // Trusted Workflow/setup parents remain unbranded.
 const {root}=readFiniteOwnerRequestContext(parent);
 requestContexts.set(lease,{root,remaining:()=>Math.min(ancestor.remaining(),remaining()),deadline:()=>Math.min(readFiniteOwnerRequestContext(parent).deadline,until())});
}
/** Consume-only native boundary. Durable records can never recreate this entry. */
export function consumeFiniteOwnerStageAdmission({ctx,env,preconnectionId,stage},originalLease){
 const admitted=stageAdmissions.get(originalLease);stageAdmissions.delete(originalLease);
 current(originalLease);
 if(!admitted||admitted.ctx!==ctx||admitted.env!==env||admitted.preconnectionId!==preconnectionId||admitted.stage!==stage||ctx.storage!==admitted.storage||env.RELEASE_DB!==admitted.db||env.AFW_QA_VERSION?.id!==admitted.source.qaVersionId||ctx.id.toString()!==admitted.source.actorId)fail();
 current(admitted.proof);
 return Object.freeze({lease:admitted.proof,ownerSource:admitted.source,stageApprovalHash:admitted.stageApprovalHash});
}
function ownData(value,keys){
 if(!value||Object.getPrototypeOf(value)!==Object.prototype||Reflect.ownKeys(value).length!==keys.length)fail();
 for(const key of keys){const d=Object.getOwnPropertyDescriptor(value,key);if(!d?.enumerable||!Object.hasOwn(d,'value'))fail();}
 return value;
}
// The prepared browser GET creates a consent session and reads the final
// issuer state before returning HTML. Never give this budget to the initial
// cross-site bridge, an API read or a direct owner admission. These checks
// classify transport only. Access, owner, ticket and every child lease still
// have to pass independently, with the original absolute close time.
function preparedOAuthPage(request,forwarded,origin){
 const {method,headers,url}=request;
 if(forwarded){
  if(method!=='POST'||url!==finiteOwnerOAuthTarget||headers.get('x-afw-finite-original-method')!=='GET')return false;
 }else if(method!=='GET'||headers.get('Sec-Fetch-Site')!=='same-origin'||headers.get('Sec-Fetch-Mode')!=='navigate'||
          headers.get('Sec-Fetch-Dest')!=='document'||!/^text\/html(?:,|;|$)/i.test(headers.get('Accept')??''))return false;
 if(!headers.get('Cf-Access-Jwt-Assertion')||!/(?:^|;)\s*__Host-afw-finite-prepare=[a-f0-9]{64}\s*(?:;|$)/.test(headers.get('Cookie')??''))return false;
 const original=forwarded?headers.get('x-afw-finite-original-url'):url;
 if(!original?.startsWith(origin+'/authorize?')||original.length>16384)return false;
 try{
  const page=forwarded?new Request(original,{headers}):request;
  return qualifyFiniteOwnerOAuthRequest(page,new Uint8Array()).method==='GET';
 }catch{return false;}
}
// Budget for processing the fixed, same-origin QA forms. This is not a
// permission deadline. Identity, ticket, closure and five-second child
// checks can only shorten it. A forwarded GET also travels as an HTTP POST.
function requestLimit(request,forwarded){
 const ordinary=30000,origin='https://delegated-canary.agentfriendlyweb.dev';
 if(!(request instanceof Request))return ordinary;
 if(preparedOAuthPage(request,forwarded,origin))return 60000;
 if(request.method!=='POST'||request.headers.get('Origin')!==origin||
    request.headers.get('Content-Type')!=='application/x-www-form-urlencoded')return ordinary;
 const choice=origin+'/connections/finite-prepare',approval=origin+'/authorize';
 if(!forwarded)return request.url===choice||request.url===approval?60000:ordinary;
 if(request.headers.get('x-afw-finite-original-method')!=='POST')return ordinary;
 const original=request.headers.get('x-afw-finite-original-url');
 const exact=original===choice&&request.url==='https://afw-private.invalid/_finite-owner/choice'||
             original===approval&&request.url==='https://afw-private.invalid/_finite-owner/authorize';
 return exact?60000:ordinary;
}
/** DATA only: the registered root supplies the original wall and monotonic clocks. */
export function readFiniteOwnerRequestBoundary(lease){
 const {root,deadline}=readFiniteOwnerRequestContext(lease),state=requestContexts.get(root);
 const remainingMs=Math.floor(Math.min(deadline-Date.now(),requestContexts.get(lease).remaining()));
 if(!Number.isSafeInteger(remainingMs)||remainingMs<=0||remainingMs>state.limit)fail();
 return Object.freeze({startedAt:state.startedAt,deadline,remainingMs});
}
function requestLease(request,startedAt,wall,deadline){
 const mono=performance.now(),budget=deadline-wall,controller=new AbortController();
 let last=wall,closed=false;
 const abort=()=>controller.abort();
 request.signal.addEventListener('abort',abort,{once:true});
 if(request.signal.aborted)abort();
 const timer=setTimeout(abort,budget);
 const remaining=()=>budget-(performance.now()-mono);
 const lease=Object.freeze({signal:controller.signal,assertCurrent(){
  const at=Date.now(),elapsed=performance.now()-mono;
  if(closed||controller.signal.aborted||!Number.isSafeInteger(at)||at<last||at>=deadline||elapsed<0||elapsed>=budget)fail();last=at;
 }});
 requestContexts.set(lease,{root:lease,startedAt,limit:deadline-startedAt,remaining,deadline:()=>deadline});
 return Object.freeze({lease,finish(){requestContexts.delete(lease);stageAdmissions.delete(lease);closed=true;clearTimeout(timer);request.signal.removeEventListener('abort',abort);controller.abort();}});
}
/** Starts at the actual request entry, before any source/identity/SDK/storage IO. */
export function createFiniteOwnerRequestLease(request){
 const wall=Date.now();return requestLease(request,wall,wall,wall+30000);
}
// Only the finite Worker entry point accounts for cross-service processing.
// A direct owner admission always keeps its original 30-second ceiling.
export function createFiniteOwnerTransportLease(request){
 const wall=Date.now();return requestLease(request,wall,wall,wall+requestLimit(request,false));
}
/** A new LOCAL brand clipped to received lifetime DATA. Never an admission. */
export function createFiniteOwnerForwardedRequestLease(request,boundary){
 ownData(boundary,['startedAt','deadline','remainingMs']);
 const {startedAt,deadline,remainingMs}=boundary,wall=Date.now(),limit=requestLimit(request,true);
 if(![startedAt,deadline,remainingMs,wall].every(Number.isSafeInteger)||startedAt<0||startedAt>wall||deadline<=wall||deadline<=startedAt||deadline-startedAt>limit||remainingMs<=0||remainingMs>deadline-startedAt)fail();
 return requestLease(request,startedAt,wall,Math.min(deadline,wall+remainingMs,wall+limit));
}
async function child(lease,work){
 current(lease);
 const wall=Date.now(),mono=performance.now(),controller=new AbortController();
 let timer,abort,active=true,last=wall;
 const end=requestContexts.has(lease)?Math.min(readFiniteOwnerRequestDeadline(lease),wall+5000):wall+5000;
 // Each operation captures THIS guard. A later child cannot renew a callback
 // still waiting on storage, and abort never claims a committed write vanished.
 const invalidate=()=>{active=false;controller.abort();};
 const childLease=Object.freeze({signal:controller.signal,assertCurrent(){
  current(lease);const at=Date.now(),elapsed=performance.now()-mono;
  if(!active||controller.signal.aborted||at<last||at>=end||elapsed<0||elapsed>=end-wall)fail();
  last=at;
 }});
 descendant(childLease,lease,()=>end,()=>end-wall-(performance.now()-mono));
 const timeout=new Promise((_,reject)=>{
  timer=setTimeout(()=>{invalidate();try{current(lease);reject(Error('Finite child deadline'));}catch(error){reject(error);}},Math.max(1,end-Date.now()));
  abort=()=>{invalidate();reject(Error('Finite parent deadline'));};
  lease.signal.addEventListener('abort',abort,{once:true});
 });
 const actual=retainFiniteOwnerStagePromise(Promise.resolve().then(()=>{current(childLease);return work(childLease);}));
 try{const result=await Promise.race([actual,timeout]);current(childLease);return result;}
 finally{invalidate();clearTimeout(timer);lease.signal.removeEventListener('abort',abort);}
}
async function body(request,lease,max=16384){
 // One retained actual operation owns read -> failure -> cancellation, including
 // a cancellation which begins only after a late read physically settles.
 // Report a known failure immediately; its cancellation remains in that actual
 // operation so a later timeout cannot replace the first logical cause.
 let rejectFailure;const firstFailure=new Promise((_,reject)=>{rejectFailure=reject;});
 const completion=child(lease,async l=>{
  const reader=request.body?.getReader();if(!reader)fail(400);const chunks=[];let length=0;
  try{
   for(;;){const {done,value}=await reader.read();current(l);if(done)break;if(!(value instanceof Uint8Array)||(length+=value.length)>max)fail(400);chunks.push(value);}
   const bytes=new Uint8Array(length);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.length;}
   try{return new URLSearchParams(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{fail(400);}
  }catch(error){rejectFailure(error);try{await reader.cancel();}catch{}throw error;}
 });
 return Promise.race([completion,firstFailure]);
}
function prepCookie(request){
 const values=(request.headers.get('Cookie')??'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(cookieName+'='));
 if(values.length!==1)fail(403);const handle=values[0].slice(cookieName.length+1);if(!hex(handle))fail(403);return handle;
}
async function resolve({ctx,env,request,preconnectionId=null},lease,ownedSource=null,ownedContext=null){
 current(lease);
 if(!ctx?.storage?.transaction||!ctx?.id||typeof env?.RELEASE_DB?.withSession!=='function'||env.RELEASE_DB===env.DB)fail();
 const db=env.RELEASE_DB,storage=ctx.storage,version=env.AFW_QA_VERSION?.id;
 if(ownedSource&&ownedContext)fail();
 let context=null;
 const readSource=async(parent=lease)=>{
  const value=await child(parent,childLease=>ownedContext?ownedContext(childLease,preconnectionId):ownedSource?ownedSource(childLease):readPrivateQaFiniteOwnerSource({ctx,env,parent:childLease,preconnectionId}));
  if(!ownedContext)return validateFiniteOwnerSource(value);
  ownData(value,['source','preconnectionId','capsuleHash']);
  if(!hex(value.preconnectionId)||!hex(value.capsuleHash)||preconnectionId!==null&&preconnectionId!==value.preconnectionId)fail();
  const source=validateFiniteOwnerSource(value.source),next=Object.freeze({source,preconnectionId:value.preconnectionId,capsuleHash:value.capsuleHash});
  if(context&&canonical(next)!==canonical(context))fail();context=next;
  return source;
 };
 const source=await readSource();
 let identity=null;
 // Narrow the SAME original parent with the SAME verified expiration; no new
 // request clock, identity refresh or wider lease. Storage receives this guard.
 const proofLease=Object.freeze({signal:lease.signal,assertCurrent(){
  current(lease);const at=Date.now();
  if(identity&&at>=identity.expiresAt)fail(401);
  if(at<source.window.startedAt||at>=source.window.expiresAt)fail();
 }});
 descendant(proofLease,lease,()=>Math.min(identity?.expiresAt??Infinity,source.window.expiresAt));
 const assertHolders=()=>{
  current(proofLease);
  if(env.RELEASE_DB!==db||ctx.storage!==storage||env.AFW_QA_VERSION?.id!==version||source.qaVersionId!==version||ctx.id.toString()!==source.actorId)fail();
 };
 const check=async()=>{
  assertHolders();
  if(canonical(await readSource(proofLease))!==canonical(source))fail();
  assertHolders();
 };
 assertHolders();
 const step=async fn=>{await check();const value=await child(proofLease,fn);await check();return value;};
 // A fixed read-only cohort stays inside one original child lease. Recheck
 // actual holders between reads and the full owner/source proof at both ends.
 const readCohort=ownedContext||ownedSource?collect=>step(async l=>{
  const read=async operation=>{
   assertHolders();current(l);
   const value=await operation(l);
   current(l);assertHolders();
   return value;
  };
  return collect(read);
 }):collect=>collect(step);
 const readCurrent=fn=>child(proofLease,async l=>{
  assertHolders();
  const value=await fn(l);
  assertHolders();
  return value;
 });
 const primary=()=>{current(proofLease);return db.withSession('first-primary');};
 if(request){
  const url=new URL(request.url);if(url.origin!==source.origin||url.hash)fail(404);
  if(request.method==='POST'&&request.headers.get('Origin')!==source.origin)fail(403);
  // Signature verification is read-only. The source has already been read, and
  // the next primary owner read revalidates it before any application writes.
  const auth=await child(proofLease,()=>verifyCloudflareAccessJwtWithExpiry({token:request.headers.get('Cf-Access-Jwt-Assertion'),teamDomain:source.access.teamDomain,audience:source.access.audience}));
  assertHolders();
  if(!auth.ok||auth.identity.expiresAt<=Date.now())fail(401);identity=auth.identity;
 }
 const store=createFiniteOwnerPreparationStore({storage,now:Date.now});
 const own=async (subject,read=step)=>{
  const row=await read(()=>createDelegatedProjectRepository({db:primary(),grantStore:createDelegatedOAuthStore(primary())}).getOwnedProject(source.project.projectId,subject));
  if(!row||row.userId!==subject||row.id!==source.project.projectId||row.revision!==source.project.revision)fail(403);return row;
 };
 // A mounted request already observed its source. Independently read the
 // signed owner's current D1 row now and recheck the source before any write.
 if(identity)await own(identity.subject,ownedContext?readCurrent:step);
 return {source,identity,store,step,readCohort,readCurrent,check,primary,own,lease:proofLease,context};
}
const observed=result=>{if(result?.status!=='observed'||!result.record)fail();return result.record;};
async function durable(c,write,read,kind,value){
 // One local write and its exact readback share the same child deadline.
 // The enclosing step proves the current owner and source on both sides.
 return c.step(async childLease=>{
  const result=await write(childLease);
  if(!['recorded','existing'].includes(result?.status)||result.recordHash!==hash(kind,value))fail();
  const record=observed(await read(childLease));
  if(encode(kind,record)!==encode(kind,value))fail();
  return Object.freeze({record,mutation:result});
 });
}
async function ticketContext(options,lease,ownedContext=null){
 const handle=prepCookie(options.request),ticketHash=sha(handle);
 // Factual private lookup chooses the exact source reference only. No mapped
 // owner or DTO is trusted; source and current Access are independently verified next.
 if(!options.ctx?.storage?.transaction)fail();
 const candidateStore=createFiniteOwnerPreparationStore({storage:options.ctx.storage,now:Date.now});
 const ticket=observed(await child(lease,childLease=>candidateStore.readTicket({ticketHash},childLease)));
 const c=await resolve({...options,preconnectionId:ticket.preconnectionId},lease,null,ownedContext);
 const realm=evidence('realm',{...c.source.access,origin:c.source.origin}),subjectHash=evidence('subject',{accessRealmHash:realm,subject:c.identity.subject});
 if(ticket.subjectHash!==subjectHash||ticket.sourceRevision!==c.source.sourceRevision||Date.now()<ticket.createdAt||Date.now()>=ticket.expiresAt)fail(403);
 // Ticket facts are local reads. Mounted callers recheck the source before the
 // transaction that uses these facts; keep the detached reader's own checks.
 const [map,snapshot]=await (ownedContext?c.readCurrent:c.step)(async l=>[
  observed(await c.store.readProjectRef({projectRef:ticket.projectRef},l)),
  observed(await c.store.readOwnerSourceSnapshot({preconnectionId:ticket.preconnectionId},l)),
 ]);
 if(map.preconnectionId!==ticket.preconnectionId||map.subjectHash!==subjectHash||map.sourceRevision!==ticket.sourceRevision||map.projectId!==c.source.project.projectId||map.revision!==c.source.project.revision||map.expiresAt<ticket.expiresAt||snapshot.preconnectionId!==ticket.preconnectionId)fail(403);
 const stable=Object.fromEntries(Object.entries(c.source).filter(([k])=>!['phase','currentPublication'].includes(k)));
 const initialStable=Object.fromEntries(Object.entries(snapshot.source).filter(([k])=>!['phase','currentPublication'].includes(k)));
 if(canonical(stable)!==canonical(initialStable))fail(403);
 return {...c,handle,ticket,map,snapshot,realm,subjectHash};
}
/** Native owner forms derive the next action from qualified source and stored tickets. */
export async function prepareFiniteOwnerChoice({ctx,env,request},lease){return choice({ctx,env,request},lease);}
 // Internal fixed QA callgraph seam, never accepted as HTTP/RPC arguments.
export async function continuePrivateQaFiniteOwnerChoice({ctx,env,request},lease,readOwnedContext){
 if(typeof readOwnedContext!=='function'||!['GET','POST'].includes(request.method))fail(405);
 return choice({ctx,env,request},lease,readOwnedContext);
}
async function choice({ctx,env,request},lease,ownedContext=null){
 const options={ctx,env,request},url=new URL(request.url);
 if(url.pathname!=='/connections/finite-prepare'||url.search||url.hash)fail(404);
 if(!['GET','POST'].includes(request.method))fail(405);
 if(request.method==='GET'){
  let c,redisplay=false,stage='connection',connectionRef=null,preconnectionId,projectRef;
  if((request.headers.get('Cookie')??'').includes(cookieName+'=')){
   const previous=await ticketContext(options,lease,ownedContext);
   if(ownedContext&&previous.source.phase==='closed_ui'){
    c=previous;
    if(c.ticket.action!=='connection'||c.ticket.connectionRef!==null||c.snapshot.initialTicketHash!==c.ticket.ticketHash||
       canonical(c.source)!==canonical(c.snapshot.source)||c.ticket.expiresAt>c.source.window.expiresAt)fail(403);
    redisplay=true;
   }else{
   stage={read_consent:'notices',notice_consent:'finite'}[previous.source.phase];if(!stage)fail();
   const qualified=await validateApprovedTicket(previous,stagePhase(stage));
   c=await finishStageContext(qualified,stage,options.ctx.storage);connectionRef=c.connection.connectionRef;
   preconnectionId=c.pre.preconnectionId;projectRef=c.ticket.projectRef;
   }
  }else{
   c=await resolve(options,lease,null,ownedContext);if(c.source.phase!=='closed_ui')fail();
   preconnectionId=c.context?.preconnectionId??opaque();projectRef=opaque();
  }
  if(typeof env.AFW_QA_OCCURRENCE_RATE_LIMITER?.limit!=='function')fail();
  const limited=await c.step(()=>env.AFW_QA_OCCURRENCE_RATE_LIMITER.limit({key:'finite-owner:'+sha(c.identity.subject)}));if(limited?.success!==true)fail(limited?.success===false?429:503);
  // Reload only the original live form. Do not reissue, approve or extend it.
  if(redisplay){
   const use=await c.step(l=>c.store.readTicketUse({ticketHash:c.ticket.ticketHash},l));
   if(use?.status!=='absent'||use.record!==null)fail(403);
   await c.own(c.identity.subject,c.readCurrent);
   current(c.lease);
   const expiresAt=Math.min(c.ticket.expiresAt,c.identity.expiresAt);
   if(Date.now()>=expiresAt)fail(403);
   return {status:200,handle:c.handle,projectRef:c.ticket.projectRef,goal:c.source.goal,stage,expiresAt};
  }
  const at=Date.now(),expiresAt=Math.min(c.source.window.expiresAt,c.identity.expiresAt,c.pre?.expiresAt??Infinity,c.connection?.expiresAt??Infinity),handle=opaque(),ticketHash=sha(handle);
  const realm=evidence('realm',{...c.source.access,origin:c.source.origin}),subjectHash=evidence('subject',{accessRealmHash:realm,subject:c.identity.subject});
  const ticket={purpose:'afw.finite-owner-ticket.v1',ticketHash,subjectHash,sourceRevision:c.source.sourceRevision,projectRef,connectionRef,preconnectionId,action:stage,createdAt:at,expiresAt};
  if(stage==='connection'){
   const map={projectRef,preconnectionId,subjectHash,sourceRevision:c.source.sourceRevision,projectId:c.source.project.projectId,revision:c.source.project.revision,issuedAt:at,expiresAt};
   const snapshot=seals('OwnerSourceSnapshot',{preconnectionId,initialTicketHash:ticketHash,source:c.source},'sourceHash');
   await c.step(async childLease=>{
    const result=await c.store.putInitialChoice({snapshot,project:map,ticket},childLease);
    if(!['recorded','existing'].includes(result?.status)||result.recordHash!==hash('Ticket',ticket))fail();
    const readSnapshot=observed(await c.store.readOwnerSourceSnapshot({preconnectionId},childLease));
    const readMap=observed(await c.store.readProjectRef({projectRef},childLease));
    const readTicket=observed(await c.store.readTicket({ticketHash},childLease));
    if(encode('OwnerSourceSnapshot',readSnapshot)!==encode('OwnerSourceSnapshot',snapshot)||
       encode('ProjectRef',readMap)!==encode('ProjectRef',map)||
       encode('Ticket',readTicket)!==encode('Ticket',ticket))fail();
   });
  }else{
   await durable(c,childLease=>c.store.putTicket(ticket,childLease),childLease=>c.store.readTicket({ticketHash},childLease),'Ticket',ticket);
  }
  // The mounted context already rechecked the source after the transaction.
  // Independently reread ownership before returning the form.
  await c.own(c.identity.subject,ownedContext?c.readCurrent:c.step);
  current(c.lease);
  return {status:200,handle,projectRef,goal:c.source.goal,stage,expiresAt};
 }
 if(request.headers.get('Content-Type')!=='application/x-www-form-urlencoded')fail(400);
 const form=await body(request,lease,1024),keys=[...form.keys()];
 if(keys.length!==3||!['handle','projectRef','decision'].every(k=>form.getAll(k).length===1)||!hex(form.get('handle'))||!hex(form.get('projectRef'))||form.get('decision')!=='approve')fail(400);
 if(prepCookie(request)!==form.get('handle'))fail(403);
 let c=await ticketContext(options,lease,ownedContext);const stage=c.ticket.action;
 if(c.ticket.projectRef!==form.get('projectRef'))fail(403);
 if(stage==='connection'){
  if(c.source.phase!=='closed_ui'||canonical(c.source)!==canonical(c.snapshot.source)||c.snapshot.initialTicketHash!==c.ticket.ticketHash)fail(403);
 }else{
  const qualified=await validateApprovedTicket(c,stagePhase(stage));
  c=await finishStageContext(qualified,stage,options.ctx.storage);
 }
 const approvedAt=Date.now(),expiresAt=Math.min(c.ticket.expiresAt,c.identity.expiresAt,c.pre?.expiresAt??Infinity,c.connection?.expiresAt??Infinity);
 const csrfReceiptHash=evidence('decision',{ticket:c.ticket,decision:'approve',projectHash:projectHash(c.source.project),goal:c.source.goal,clientId:c.source.clientId,approvedAt,expiresAt});
 const approval={purpose:'afw.finite-connection-approval.v1',subjectHash:c.subjectHash,sourceRevision:c.source.sourceRevision,projectHash:projectHash(c.source.project),clientId:c.source.clientId,approvedAt,expiresAt,csrfReceiptHash},approvalHash=hash('ConfigurationApproval',approval);
 let pre=c.pre;
 if(stage==='connection'){
  pre=seals('Preconnection',{purpose:'afw.finite-connection-preparation.v1',preconnectionId:c.ticket.preconnectionId,sourceRevision:c.source.sourceRevision,actorId:c.source.actorId,owner:{subject:c.identity.subject,accessRealmHash:c.realm,accessVerifiedAt:approvedAt,accessExpiresAt:c.identity.expiresAt},project:c.source.project,clientId:c.source.clientId,resource:c.source.resource,startedAt:approvedAt,expiresAt,approvalHash,baselineHash:evidence('baseline',c.source.initialBaseline)},'recordHash');
 }
 const stageApproval={purpose:'afw.finite-connection-stage-approval.v1',preconnectionId:pre.preconnectionId,sourceRevision:pre.sourceRevision,stage,ticketHash:c.ticket.ticketHash,approvalHash};
 if(stage==='connection'){
  await c.step(async childLease=>{
   const result=await c.store.putInitialApproval({approval,preconnection:pre,stageApproval},childLease);
   if(result?.status!=='recorded'||result.recordHash!==hash('StageApproval',stageApproval))fail();
   const use=observed(await c.store.readTicketUse({ticketHash:c.ticket.ticketHash},childLease));
   const readApproval=observed(await c.store.readConfigurationApproval({approvalHash},childLease));
   const readPre=observed(await c.store.readPreconnection({preconnectionId:pre.preconnectionId},childLease));
   const readStage=observed(await c.store.readStageApproval({preconnectionId:pre.preconnectionId,stage},childLease));
   if(use.recordHash!==csrfReceiptHash||encode('ConfigurationApproval',readApproval)!==encode('ConfigurationApproval',approval)||
      encode('Preconnection',readPre)!==encode('Preconnection',pre)||encode('StageApproval',readStage)!==encode('StageApproval',stageApproval))fail();
  });
 }else{
  await c.step(async childLease=>{
   const used=await c.store.consumeTicket({ticketHash:c.ticket.ticketHash,recordHash:csrfReceiptHash},childLease);
   if(used?.status!=='recorded')fail();
   const use=observed(await c.store.readTicketUse({ticketHash:c.ticket.ticketHash},childLease));
   if(use.recordHash!==csrfReceiptHash||used.recordHash!==hash('TicketUse',use))fail();
  });
  await durable(c,childLease=>c.store.putConfigurationApproval(approval,childLease),childLease=>c.store.readConfigurationApproval({approvalHash},childLease),'ConfigurationApproval',approval);
  await durable(c,childLease=>c.store.putStageApproval(stageApproval,childLease),childLease=>c.store.readStageApproval({preconnectionId:pre.preconnectionId,stage},childLease),'StageApproval',stageApproval);
 }
 await c.check();current(lease);current(c.lease);
 stageAdmissions.set(lease,Object.freeze({ctx,env,storage:ctx.storage,db:env.RELEASE_DB,preconnectionId:pre.preconnectionId,stage,source:c.source,proof:c.lease,stageApprovalHash:hash('StageApproval',stageApproval)}));
 return {status:202,preconnectionId:pre.preconnectionId,stage};
}

async function approved(options,lease,phase,ownedContext=null){
 return validateApprovedTicket(await ticketContext(options,lease,ownedContext),phase);
}

async function validateApprovedTicket(c,phase){
 if(c.source.phase!==phase)fail();
 const id=c.ticket.preconnectionId;
 const pre=observed(await c.step(childLease=>c.store.readPreconnection({preconnectionId:id},childLease)));
 const [approval,ticket,use]=await c.step(async l=>[
  observed(await c.store.readConfigurationApproval({approvalHash:pre.approvalHash},l)),
  observed(await c.store.readTicket({ticketHash:c.snapshot.initialTicketHash},l)),
  observed(await c.store.readTicketUse({ticketHash:c.snapshot.initialTicketHash},l)),
 ]);
 qualifyFiniteOwnerApprovedTicket({source:c.source,identity:c.identity,currentTicket:c.ticket,ticket,use,pre,approval,snapshot:c.snapshot,realm:c.realm,subjectHash:c.subjectHash,observedAt:Date.now()});
 return {...c,pre,approval};
}
function scopes(value){
 let result;try{result=JSON.parse(value);}catch{fail();}
 if(!Array.isArray(result)||result.length<1||result.length>2||new Set(result).size!==result.length||!result.includes('afw:project:read')||result.some(x=>!['afw:project:read','afw:evidence:read'].includes(x)))fail();
 return result;
}
const iso=x=>typeof x==='string'&&Number.isSafeInteger(Date.parse(x))&&new Date(Date.parse(x)).toISOString()===x;
async function consent(c,authorizationHash,consumed,read=c.step){
 if(!hex(authorizationHash))fail();
 const row=await read(()=>c.primary().prepare('SELECT handle_hash,user_id,kind,project_id,client_id,resource,scopes_json,expires_at,consumed_at FROM delegated_consent_sessions WHERE handle_hash=? AND user_id=? AND kind=?').bind(authorizationHash,c.identity.subject,'authorize').first());
 if(!row||row.handle_hash!==authorizationHash||row.project_id!==c.source.project.projectId||row.client_id!==c.source.clientId||row.resource!==c.source.resource||!iso(row.expires_at)||Date.parse(row.expires_at)<=Date.now())fail();
 const requested=scopes(row.scopes_json);
 if(consumed?(!iso(row.consumed_at)||Date.parse(row.consumed_at)>Date.now()):row.consumed_at!=='')fail();
 return {handle_hash:row.handle_hash,user_id:row.user_id,kind:row.kind,project_id:row.project_id,client_id:row.client_id,resource:row.resource,scopes:requested,expires_at:row.expires_at,consumed_at:row.consumed_at};
}
async function exactGrant(c,grantId,requested,read=c.step){
 if(typeof grantId!=='string'||!grantId||grantId.length>200)fail();
 const grant=await read(()=>createDelegatedOAuthStore(c.primary()).getGrant(grantId));
 if(!grant||grant.grantId!==grantId||grant.subject!==c.identity.subject||grant.projectId!==c.source.project.projectId||grant.clientId!==c.source.clientId||grant.resource!==c.source.resource||grant.status!=='active'||grant.revokedAt||!iso(grant.createdAt)||!iso(grant.expiresAt)||Date.parse(grant.createdAt)>Date.now()||Date.parse(grant.expiresAt)<=Date.now()||Date.parse(grant.expiresAt)>c.pre.expiresAt)fail(403);
 const approvedScopes=scopes(JSON.stringify(grant.scopes));
 if(requested&&approvedScopes.some(x=>!requested.includes(x)))fail(403);
 await c.own(c.identity.subject,read);return grant;
}
async function authorization(c,authorizationHash,read=c.step){
 const link=observed(await read(childLease=>c.store.readAuthorizationLink({authorizationHash},childLease)));
 if(link.preconnectionId!==c.pre.preconnectionId||link.subjectHash!==c.subjectHash||link.sourceRevision!==c.source.sourceRevision||link.projectRef!==c.ticket.projectRef||link.clientId!==c.source.clientId||link.resource!==c.source.resource||Date.now()>=link.expiresAt)fail();
 return link;
}
export async function recordFinitePreparationAuthorization({ctx,env,request,authorizationHash},lease){
 current(lease);const c=await approved({ctx,env,request},lease,'read_consent');
 const url=new URL(request.url);if(url.pathname!=='/authorize')fail();
 if(request.method==='GET'){
  if(url.searchParams.getAll('client_id').length!==1||url.searchParams.get('client_id')!==c.source.clientId||url.searchParams.getAll('resource').length!==1||url.searchParams.get('resource')!==c.source.resource)fail();
 }else if(request.method==='POST'){
  if(url.search||!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded'))fail();
  const form=await body(request,lease);if(form.getAll('handle').length!==1||form.getAll('decision').length!==1||form.get('decision')!=='approve'||sha(form.get('handle')??'')!==authorizationHash)fail();
 }else fail();
 const row=await consent(c,authorizationHash,false),old=await c.step(childLease=>c.store.readAuthorizationLink({authorizationHash},childLease));
 const record=finiteOwnerAuthorizationLink({preconnectionId:c.pre.preconnectionId,authorizationHash,subjectHash:c.subjectHash,sourceRevision:c.source.sourceRevision,projectRef:c.ticket.projectRef,clientId:c.source.clientId,resource:c.source.resource,issuedAt:old.record?.issuedAt??Date.now(),expiresAt:Math.min(c.pre.expiresAt,Date.parse(row.expires_at))});
 await durable(c,childLease=>c.store.putAuthorizationLink(record,childLease),childLease=>c.store.readAuthorizationLink({authorizationHash},childLease),'AuthorizationLink',record);
 return Object.freeze({status:old.status==='observed'?'existing':'recorded',recordHash:hash('AuthorizationLink',record)});
}
export async function recordFinitePreparationGrant({ctx,env,request,grantId},lease){
 current(lease);const c=await approved({ctx,env,request},lease,'read_consent');
 if(request.method!=='POST'||new URL(request.url).pathname!=='/authorize'||!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded'))fail();
 const form=await body(request,lease);
 if(form.getAll('handle').length!==1||form.getAll('decision').length!==1||form.get('decision')!=='approve'||!form.get('handle'))fail();
 const authorizationHash=sha(form.get('handle'));await authorization(c,authorizationHash);
 const row=await consent(c,authorizationHash,true),grant=await exactGrant(c,grantId,row.scopes),approvedScopes=form.getAll('scope');
 if(canonical(approvedScopes)!==canonical(grant.scopes)||Date.parse(grant.createdAt)<Date.parse(row.consumed_at)||form.has('project')&&(form.getAll('project').length!==1||form.get('project')!==c.source.project.projectId))fail();
 const preconnectionId=c.pre.preconnectionId,old=await c.step(childLease=>c.store.readLink({kind:'grant',preconnectionId},childLease));
 const record=finiteOwnerGrantLink({preconnectionId,authorizationHash,grantId,grantHash:sha(grantId),acceptedAt:old.record?.acceptedAt??Date.now()});
 const linked=await durable(c,childLease=>c.store.putLink({kind:'grant',record},childLease),childLease=>c.store.readLink({kind:'grant',preconnectionId},childLease),'GrantLink',record);
 const existing=await c.step(childLease=>c.store.readPreconnectionConnection({preconnectionId},childLease));
 if(existing.status==='absent'){
  // An existing link without the pair may represent a lost earlier outcome.
  // Only this invocation's genuinely new link ACK permits the first allocation.
  if(linked.mutation.status!=='recorded')return Object.freeze({status:'uncertain',recordHash:hash('GrantLink',record)});
  const connectionRef=opaque(),linkedAt=Date.now(),relation=finiteOwnerPreconnectionConnection({preconnectionId,connectionRef,grantHash:record.grantHash,linkedAt});
  const connection=finiteOwnerConnectionRef({connectionRef,subject:c.identity.subject,grantId:grant.grantId,clientId:c.source.clientId,projectId:c.source.project.projectId,resource:c.source.resource,issuedAt:linkedAt,expiresAt:Math.min(c.pre.expiresAt,c.pre.owner.accessExpiresAt,c.identity.expiresAt,Date.parse(grant.expiresAt))});
  const paired=await c.step(childLease=>c.store.putPreconnectionConnection({relation,connection},childLease));
  if(!['recorded','existing'].includes(paired?.status)||paired.recordHash!==hash('PreconnectionConnection',relation))return Object.freeze({status:'uncertain',recordHash:hash('GrantLink',record)});
 }
 await connectionPair(c,record,grant);
 return Object.freeze({status:old.status==='observed'?'existing':'recorded',recordHash:hash('GrantLink',record)});
}

async function connectionPair(c,link,grant,read=c.step){
 const relation=observed(await read(childLease=>c.store.readPreconnectionConnection({preconnectionId:c.pre.preconnectionId},childLease)));
 const connection=observed(await read(childLease=>c.store.readConnectionRef({connectionRef:relation.connectionRef},childLease)));
 qualifyFiniteOwnerConnectionPair({source:c.source,identity:c.identity,pre:c.pre,link,grant,relation,connection,observedAt:Date.now()});
 return {relation,connection};
}

async function eventRow(c,{requestId,sequence,grantId},read=c.step){
 const row=await read(()=>c.primary().prepare("SELECT c.* FROM dossier_monitoring_consent_events c WHERE c.request_id=? AND c.sequence=? AND c.grant_id=? AND c.user_id=? AND NOT EXISTS(SELECT 1 FROM dossier_monitoring_consent_events r WHERE r.grant_id=c.grant_id AND r.action='revoke')").bind(requestId,sequence,grantId,c.identity.subject).first());
 if(!row)fail(403);
 const event={grantId:row.grant_id,projectId:row.project_id,subject:row.user_id,clientId:row.client_id,resource:row.resource,revision:row.revision,action:row.action,purpose:row.purpose,requestId:row.request_id,sequence:row.sequence,issuedAt:row.issued_at,expiresAt:row.expires_at};
 evidence('event',event);
 if(event.projectId!==c.source.project.projectId||event.subject!==c.identity.subject||event.clientId!==c.source.clientId||event.resource!==c.source.resource||event.revision!==c.source.project.revision||event.issuedAt>Date.now()||event.expiresAt<=Date.now()||event.expiresAt>c.pre.expiresAt)fail(403);
 return event;
}
export async function recordFinitePreparationNotice({ctx,env,request,requestId,sequence},lease){
 current(lease);const c=await approved({ctx,env,request},lease,'notice_consent'),url=new URL(request.url);
 if(request.method!=='POST'||url.pathname!=='/monitoring/grant'||url.search||request.headers.get('Content-Type')!=='application/x-www-form-urlencoded')fail();
 const form=await body(request,lease,1024),handle=form.get('handle');
 if([...form.keys()].length!==1||!handle||!/^[A-Za-z0-9_-]{43}$/.test(handle))fail();
 const cookies=(request.headers.get('Cookie')??'').split(';').map(x=>x.trim()).filter(x=>x.startsWith('__Host-afw-monitoring-owner='));
 if(cookies.length!==1||cookies[0]!=='__Host-afw-monitoring-owner='+handle)fail(403);
 const preconnectionId=c.pre.preconnectionId,grantLink=observed(await c.step(childLease=>c.store.readLink({kind:'grant',preconnectionId},childLease)));
 await authorization(c,grantLink.authorizationHash);const row=await consent(c,grantLink.authorizationHash,true),grant=await exactGrant(c,grantLink.grantId,row.scopes);
 if(grantLink.grantHash!==sha(grant.grantId))fail();
 await connectionPair(c,grantLink,grant);
 const ticket=await c.step(()=>c.primary().prepare('SELECT * FROM dossier_monitoring_owner_tickets WHERE handle_hash=? AND request_id=?').bind(sha(handle),requestId).first());
 if(!ticket||ticket.user_id!==c.identity.subject||ticket.grant_id!==grant.grantId||ticket.project_id!==c.source.project.projectId||ticket.client_id!==c.source.clientId||ticket.resource!==c.source.resource||ticket.purpose!=='afw.dossier-monitoring-owner.v1'||ticket.action!=='grant'||ticket.revision!==c.source.project.revision||ticket.issued_at>Date.now()||ticket.expires_at<=Date.now())fail(403);
 const event=await eventRow(c,{requestId,sequence,grantId:grant.grantId});
 if(ticket.permission_expires_at!==event.expiresAt||ticket.expected_sequence>=event.sequence||event.expiresAt>Date.parse(grant.expiresAt))fail();
 const old=await c.step(childLease=>c.store.readLink({kind:'notice',preconnectionId},childLease)),record={preconnectionId,grantHash:grantLink.grantHash,eventHash:evidence('event',event),sequence,acceptedAt:old.record?.acceptedAt??Date.now()};
 await durable(c,childLease=>c.store.putLink({kind:'notice',record},childLease),childLease=>c.store.readLink({kind:'notice',preconnectionId},childLease),'NoticeLink',record);
 return Object.freeze({status:old.status==='observed'?'existing':'recorded',recordHash:hash('NoticeLink',record)});
}


const preparationStages=['connection','notices','finite'];
const sorted=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:1)):x);
async function stageHistory(c,count){
 return c.readCohort(async read=>{
 const approvals={},receipts={},predecessors=[],id=c.pre.preconnectionId;
 const initialTicket=observed(await read(l=>c.store.readTicket({ticketHash:c.snapshot.initialTicketHash},l)));
 let finalApproval=null,finalStageApproval=null;
 for(let i=0;i<count;i++){
  const stage=preparationStages[i],sa=observed(await read(l=>c.store.readStageApproval({preconnectionId:id,stage},l)));
   const journal=effect=>createFinitePolicyEffectJournal({storage:c.storage,identity:{kind:'connection',preconnectionId:id,sourceRevision:c.source.sourceRevision,stage,effect},now:Date.now});
   // These reads collect the facts for one installed stage. All comparisons
   // still run after the same owner, source and request lease have been rechecked.
   const [a,ticket,use,upload,activation]=await read(async l=>[
    observed(await c.store.readConfigurationApproval({approvalHash:sa.approvalHash},l)),
    observed(await c.store.readTicket({ticketHash:sa.ticketHash},l)),
    observed(await c.store.readTicketUse({ticketHash:sa.ticketHash},l)),
    await journal('upload').read(l),
    await journal('activation').read(l),
   ]);
  const receipt=qualifyFiniteOwnerInstalledStage({source:c.source,preconnection:c.pre,sourceSnapshot:c.snapshot,initialTicket,connection:c.connection??null,stage,stageApproval:sa,approval:a,ticket,ticketUse:use,upload,activation,predecessors,grantLink:c.grantLink??null,noticeLink:c.noticeLink??null,observedAt:Date.now()});
  approvals[stage]=hash('StageApproval',sa);receipts[stage]=receipt.receiptHash;predecessors.push(receipt);finalApproval=a;finalStageApproval=sa;
 }
 const publication=c.source.currentPublication,last=predecessors.at(-1);
 if(!last||publication.stage!==last.stage||publication.versionId!==last.versionId||publication.deploymentId!==last.deploymentId||publication.receiptHash!==last.receiptHash)fail();
 return {stageApprovalHashes:approvals,stageReceiptHashes:receipts,finalApproval,finalStageApproval,lastReceipt:last};
 });
}
async function permissions(c,withNotice){
 const facts=await c.readCohort(async read=>{
 const id=c.pre.preconnectionId,grantLink=observed(await read(l=>c.store.readLink({kind:'grant',preconnectionId:id},l)));
 await authorization(c,grantLink.authorizationHash,read);
 const consentRow=await consent(c,grantLink.authorizationHash,true,read),grant=await exactGrant(c,grantLink.grantId,consentRow.scopes,read);
 if(grantLink.grantHash!==sha(grant.grantId))fail();
 const {relation,connection}=await connectionPair(c,grantLink,grant,read);
 let noticeLink=null,event=null;
 if(withNotice){
  noticeLink=observed(await read(l=>c.store.readLink({kind:'notice',preconnectionId:id},l)));
  const row=await read(()=>c.primary().prepare('SELECT request_id FROM dossier_monitoring_consent_events WHERE sequence=? AND grant_id=? AND user_id=?').bind(noticeLink.sequence,grant.grantId,c.identity.subject).first());
  if(!row)fail();event=await eventRow(c,{requestId:row.request_id,sequence:noticeLink.sequence,grantId:grant.grantId},read);
  if(noticeLink.grantHash!==grantLink.grantHash||noticeLink.eventHash!==evidence('event',event)||event.expiresAt>Date.parse(grant.expiresAt))fail();
 }
 return {grantLink,consentRow,grant,relation,connection,noticeLink,event};
 });
 return {...c,...facts};
}
function stagePhase(stage){
 const phase={notices:'read_consent',finite:'notice_consent'}[stage];
 if(!phase)fail();
 return phase;
}

async function finishStageContext(c,stage,storage){
 c.storage=storage;
 c=await permissions(c,stage==='finite');
 await stageHistory(c,stage==='notices'?1:2);
 return c;
}

/** Factual candidate data only: fresh fixed source, primary and exact immutable history.
 * This reader cannot mint native admission or issue a provider/storage mutation. */
export async function readFiniteOwnerPreparationFacts(options,lease){return readPreparationFacts(options,lease);}
// Fixed PH POST callsite only. No HTTP/RPC route accepts a factual callback.
export async function readPrivateQaFiniteOwnerPreparationFacts(options,lease,readOwnedContext){
 if(typeof readOwnedContext!=='function')fail();return readPreparationFacts(options,lease,null,readOwnedContext);
}
async function readPreparationFacts({ctx,env,preconnectionId},lease,setup=null,ownedContext=null){
 const ownedSource=setup?async l=>{current(l);await setup.source.assertCurrent(l);current(l);return setup.source.ownerSource;}:null;
 let c=await resolve({ctx,env,preconnectionId},lease,ownedSource,ownedContext);
 if(c.source.phase!=='finite_prearm')fail();
 c.pre=observed(await c.step(l=>c.store.readPreconnection({preconnectionId},l)));
 c.snapshot=observed(await c.step(l=>c.store.readOwnerSourceSnapshot({preconnectionId},l)));
 const stable=v=>Object.fromEntries(Object.entries(v).filter(([k])=>!['phase','currentPublication'].includes(k)));
 const pre=c.pre,source=c.source,realm=evidence('realm',{...source.access,origin:source.origin});
 if(canonical(stable(source))!==canonical(stable(c.snapshot.source))||pre.preconnectionId!==preconnectionId||pre.sourceRevision!==source.sourceRevision||pre.actorId!==source.actorId||pre.owner.accessRealmHash!==realm||pre.clientId!==source.clientId||pre.resource!==source.resource||projectHash(pre.project)!==projectHash(source.project)||pre.baselineHash!==evidence('baseline',c.snapshot.source.initialBaseline)||Date.now()>=Math.min(pre.expiresAt,pre.owner.accessExpiresAt))fail();
 c.identity={subject:pre.owner.subject,expiresAt:pre.owner.accessExpiresAt};c.subjectHash=evidence('subject',{accessRealmHash:realm,subject:pre.owner.subject});c.storage=ctx.storage;
 c.ticket=observed(await c.step(l=>c.store.readTicket({ticketHash:c.snapshot.initialTicketHash},l)));
 const map=observed(await c.step(l=>c.store.readProjectRef({projectRef:c.ticket.projectRef},l)));
 if(map.preconnectionId!==preconnectionId||map.subjectHash!==c.subjectHash||map.sourceRevision!==source.sourceRevision||map.projectId!==source.project.projectId||map.revision!==source.project.revision||c.ticket.expiresAt>map.expiresAt)fail();
 await c.own(pre.owner.subject);c=await permissions(c,true);
 const history=await stageHistory(c,3),approval=history.finalApproval,permissionExpiresAt=Math.min(Date.parse(c.grant.expiresAt),c.event.expiresAt);
 const commandBy=finiteOwnerCommandBy(Math.min(permissionExpiresAt,pre.owner.accessExpiresAt,approval.expiresAt,source.window.expiresAt,pre.expiresAt));
 if(setup?setup.T0>=commandBy:Date.now()>=commandBy)fail();
 const auditHash=audit({preconnectionId,sourceRevision:source.sourceRevision,sourceHash:c.snapshot.sourceHash,preconnectionHash:pre.recordHash,stageApprovalHashes:history.stageApprovalHashes,stageReceiptHashes:history.stageReceiptHashes,grantLinkHash:hash('GrantLink',c.grantLink),noticeLinkHash:hash('NoticeLink',c.noticeLink),connectionRelationHash:hash('PreconnectionConnection',c.relation),connectionRefHash:hash('ConnectionRef',c.connection)});
 const value={purpose:'afw.finite-owner-preparation.v1',prepId:preconnectionId,sourceRevision:source.sourceRevision,actorId:pre.actorId,expiresAt:pre.expiresAt,commandBy,owner:pre.owner,connection:{connectionRef:c.connection.connectionRef,grantId:c.grant.grantId,clientId:source.clientId,resource:source.resource,grantHash:c.grantLink.grantHash,consentHash:evidence('consent',c.consentRow),noticesHash:c.noticeLink.eventHash,permissionExpiresAt},project:pre.project,goal:source.goal,programContext:source.programContext,approval:{purpose:'afw.own-synthetic-policy-preparation.v1',decision:'approve',sourceRevision:source.sourceRevision,projectHash:projectHash(pre.project),goal:source.goal,approvedAt:approval.approvedAt,expiresAt:approval.expiresAt,csrfReceiptHash:approval.csrfReceiptHash},auditHash};
 await c.check();current(lease);
 return Object.freeze({value:Object.freeze(value),stageApprovalHash:hash('StageApproval',history.finalStageApproval),receipt:history.lastReceipt,ownerSource:source,...(setup?{notice:c.event,authorizationHash:c.grantLink.authorizationHash}:{})});
}

export async function readFiniteOwnerPreparation({ctx,env,sourceRevision,intentId,signal}){
 if(typeof sourceRevision!=='string'||!/^[a-f0-9]{40}$/.test(sourceRevision)||!(signal instanceof AbortSignal)||!ctx?.storage?.transaction)fail();
 const parent=createFiniteOwnerRequestLease(new Request('https://delegated-canary.agentfriendlyweb.dev/connections/finite-prepare',{signal})),lease=parent.lease;
 try{
  const store=createFiniteOwnerPreparationStore({storage:ctx.storage,now:Date.now}),selected=await child(lease,l=>store.readSelected({sourceRevision},l));if(!selected)fail();
  const p=selected.preparation,id=p.prepId,facts=await readFiniteOwnerPreparationFacts({ctx,env,preconnectionId:id},lease);
  if(p.sourceRevision!==sourceRevision||Date.now()>=p.commandBy||p.selectedAt<facts.receipt.completedAt||encode('OwnerPreparation',p)!==encode('OwnerPreparation',{...facts.value,selectedAt:p.selectedAt,preparationHash:p.preparationHash}))fail();
  if(intentId!==undefined&&(!selected.binding||selected.binding.intentId!==intentId||selected.binding.prepId!==id||selected.binding.preparationHash!==p.preparationHash||selected.binding.selectionHash!==selected.selection.selectionHash))fail();
  const witness=await child(lease,l=>store.readSelectionPublication({sourceRevision,selectionHash:selected.selection.selectionHash},l));if(!witness||witness.publishedAt<selected.selection.selectedAt||witness.publishedAt>=p.commandBy)fail();
  const final=await child(lease,l=>store.readSelected({sourceRevision},l));if(canonical(final)!==canonical(selected))fail();return final;
 }finally{parent.finish();}
}

/** INTERNAL fixed native facts; no caller seed/T0/flag, no send authority.
 * The original prearm publication is historical, while fixed source separately
 * qualifies current provider state and only actual own ACK transitions. */
export async function readFiniteOwnerSetupFacts({ctx,env,intentId,sourceRevision,readOwnerSource},originalLease){
 current(originalLease);
 const options={ctx,env,intentId,sourceRevision};
 const source=readOwnerSource?await readOwnerSource(options,originalLease):
  await child(originalLease,()=>readPrivateQaFinitePolicySource(options,originalLease));
 setupFields(source,['native','ownerSource','originalContext','baseline','rollback','bytes','assertCurrent']);
 if(typeof source.assertCurrent!=='function')fail();
 narrowFinitePolicySetupClock(originalLease,source.native,{intentId,sourceRevision},env);
 const githubCredential=readQaGithubCredential(env);
 const material=await child(originalLease,l=>readFiniteMaterialSeed({intentId,sourceRevision,signal:l.signal,githubCredential}));
 current(originalLease);
 if(readQaGithubCredential(env)!==githubCredential)fail();
 const T0=material.primaryEvidence.T0,completed=material.primaryEvidence.seedStepCompletedAt;
 if(source.native.T0!==T0||!Number.isSafeInteger(completed)||completed<T0||source.native.eventTimestamp<completed||source.native.queuedAt<completed||material.seed.sourceRevision!==sourceRevision||material.seed.intentId!==intentId||material.seed.qaPublication.qaLive.versionId!==env.AFW_QA_VERSION?.id)fail();
 const store=createFiniteOwnerPreparationStore({storage:ctx.storage,now:Date.now}),selected=await child(originalLease,l=>store.readSelected({sourceRevision},l));
 if(!selected||selected.binding!==null)fail();
 const p=selected.preparation,witness=await child(originalLease,l=>store.readSelectionPublication({sourceRevision,selectionHash:selected.selection.selectionHash},l));
 if(!witness||witness.publishedAt<selected.selection.selectedAt||witness.publishedAt>T0||selected.selection.selectedAt>T0||p.selectedAt>T0||T0>=p.commandBy)fail();
 const facts=await readPreparationFacts({ctx,env,preconnectionId:p.prepId},originalLease,{source,T0});
 if(p.selectedAt<facts.receipt.completedAt||encode('OwnerPreparation',p)!==encode('OwnerPreparation',{...facts.value,selectedAt:p.selectedAt,preparationHash:p.preparationHash}))fail();
 const final=await child(originalLease,l=>store.readSelected({sourceRevision},l));
 if(sorted(final)!==sorted(selected))fail();
 await child(originalLease,l=>source.assertCurrent(l));current(originalLease);
 return Object.freeze({value:facts.value,selected,witness,receipt:facts.receipt,ownerSource:facts.ownerSource,source,material,notice:facts.notice,authorizationHash:facts.authorizationHash});
}
