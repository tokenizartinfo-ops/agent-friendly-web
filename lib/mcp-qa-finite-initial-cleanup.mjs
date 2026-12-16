import {hasNoFiniteDeploymentLabel} from './mcp-qa-finite-coupled-cleanup-facts.mjs';
import {resolveFiniteDeploymentAck} from './mcp-qa-finite-initial-activation-wire.mjs';
import {finiteInitialCustodyAt} from './mcp-qa-finite-initial-custody-profile.mjs';
import {executeFiniteCoupledOriginalRestore} from './mcp-qa-finite-coupled-restore.mjs';
import {FINITE_ALARM_HANDOFF,reservePrivateQaFiniteOriginalRecovery} from './mcp-qa-finite-alarm-handoff.mjs';
import {readPrivateQaFiniteOriginalPolicyLineage,retainPrivateQaFinitePriorRestoration,qualifyPrivateQaFiniteOriginalPolicyUpload} from './mcp-qa-finite-original-restoration.mjs';
import {readPrivateQaFiniteCoupledOwnerCleanup,reducePrivateQaFiniteCoupledOwnerCleanup,takePrivateQaFiniteCoupledRestore,finishPrivateQaFiniteCoupledOwnerCleanup,reducePrivateQaFiniteOwnerCleanup,finishPrivateQaFiniteOwnerCleanup,consumePrivateQaFiniteOwnerCleanup} from './mcp-qa-finite-owner-cleanup.mjs';
import {observeFiniteOwnerCleanupWork,retainFiniteOwnerStagePromise} from './mcp-qa-finite-stage-work.mjs';
import {readPrivateQaFinitePreparationCleanup} from './mcp-qa-finite-preparation-cleanup.mjs';
import {createFiniteInitialLease} from './mcp-qa-finite-initial-lease.mjs';
import {FINITE_INITIAL_CLEANUP_PREFIX as P,FINITE_INITIAL_CLEANUP_KINDS as K,sealFiniteInitialCleanupRecord as seal,encodeFiniteInitialCleanupRecord as encode,decodeFiniteInitialCleanupRecord as decode} from './mcp-qa-finite-initial-cleanup-records.mjs';
import {initialFields as fields} from './mcp-qa-finite-initial-material-records.mjs';
import {decodeFiniteInitialEntry} from './mcp-qa-finite-initial-entry-records.mjs';
import {decodeFiniteInitialUploadRecord as upload} from './mcp-qa-finite-initial-upload-records.mjs';
import {qualifyFiniteInitialHistoricalBaseline,readPrivateQaFiniteHistoricalSource} from './mcp-qa-finite-historical-source.mjs';
import {qualifyFiniteInitialUploadedVersion,initialUploadSha as sha} from './mcp-qa-finite-initial-upload-wire.mjs';
import {restorationConfigurationHash,qaClosedConfigurationHash} from './mcp-restoration-configuration.mjs';
import {qualifyFiniteWorkerVersion} from './mcp-finite-primary-inventory.mjs';
import {readFiniteAfwWorkflowInventory} from './mcp-qa-finite-workflow-inventory.mjs';
import {readPrivateQaFiniteBootstrap} from './mcp-qa-finite-bootstrap-native.mjs';
import {readFiniteQaBootstrapSourceExpectations} from './mcp-qa-finite-bootstrap-source.mjs';
import {readPrivateQaFiniteCandidate} from './mcp-qa-finite-candidate-residency.mjs';
import {QA_CLOUD_CLOSED_PINS} from './mcp-qa-cloud-closed-pins.mjs';
import {FINITE_CANARY_DEPLOYABLE_VERSIONS_PATH,finiteCfReadEnvelope} from './mcp-qa-finite-custody.mjs';
const CF='https://api.cloudflare.com/client/v4/accounts/85d0d5dadac3341a564f22ce885e9eec',SLOT='afw-own-successor-closure-v1',HEAD='afw.qa-finite-trial.v1:head';
const W='agent-friendly-web-delegated-canary',OP='agent-friendly-web-release-operator',NS='d6fc71552de7494a863aca20365a572d';
const fail=()=>{throw Error('Finite initial cleanup unavailable');};
const pending=()=>Object.freeze({status:'admin_pending',mayRetry:false,operationalReadiness:false});
const out=status=>Object.freeze({status,operationalReadiness:false});
const current=l=>{l.assertCurrent();if(l.signal.aborted)fail();};
/** Fixed initial-only native alarm. No supplied success facts, clock or capability. */
export async function runPrivateQaFiniteInitialCleanupAlarm({ctx,env}){
 let parent;
 try{
  const ns=env?.AFW_INDEPENDENT_CLOSURE,actor=ctx?.id,toString=actor?.toString,idFromName=ns?.idFromName;
  if(typeof toString!=='function'||typeof idFromName!=='function')fail();
  if(actor.toString()!==ns.idFromName(SLOT).toString())return null;
  const storage=ctx.storage,get=storage?.get,list=storage?.list,transaction=storage?.transaction,sync=storage?.sync,getAlarm=storage?.getAlarm,fetcher=globalThis.fetch,metadata=env.AFW_QA_VERSION,qa=metadata?.id,reader=env.AFW_MCP_CLOSURE_READ_TOKEN,publisher=env.AFW_MCP_CLOSURE_PUBLISH_TOKEN;
  if([get,list,transaction,sync,getAlarm,fetcher].some(x=>typeof x!=='function'))fail();
  const holders=()=>{if(ctx.storage!==storage||storage.get!==get||storage.list!==list||storage.transaction!==transaction||storage.sync!==sync||storage.getAlarm!==getAlarm||ctx.id!==actor||actor.toString!==toString||env.AFW_INDEPENDENT_CLOSURE!==ns||ns.idFromName!==idFromName||actor.toString()!==ns.idFromName(SLOT).toString()||env.AFW_QA_VERSION!==metadata||metadata.id!==qa||env.AFW_MCP_CLOSURE_READ_TOKEN!==reader||env.AFW_MCP_CLOSURE_PUBLISH_TOKEN!==publisher||globalThis.fetch!==fetcher)fail();};
  const entered=Date.now(),bootstrapCustody=finiteInitialCustodyAt(entered);
  // Only the enrolled cleanup path may use the rest of its existing minute.
  // No extension of C1, the forward window, individual calls or the delivery count.
  parent=createFiniteInitialLease(entered+55000,bootstrapCustody.endAt,holders,fail);const lease=parent.lease;
  const originalRetain=parent.retain,originalWait=parent.wait,originalChild=parent.child;
  parent.retain=p=>originalRetain(retainFiniteOwnerStagePromise(p));
  parent.wait=(p,l)=>originalWait(parent.retain(p),l);
  parent.child=work=>originalChild((l,end)=>parent.retain(Promise.resolve().then(()=>{current(l);return work(l,end);})));
  return await observeFiniteOwnerCleanupWork({ctx,env,originalLease:lease},async()=>{
  const read=key=>parent.child(()=>Reflect.apply(get,storage,[key]));
  // Presence selects the dedicated fixed observer, never permission to ignore
  // an obligation. Unknown/future suffixes remain rejected by that observer.
  let ownerObligation=false;
  for(const prefix of ['afw.finite-policy-effect.v1:','afw.finite-preparation-issuer.v1:','afw.finite-owner-issuer-provenance.v1:','afw.finite-preparation-notice.v1:','afw.finite-owner-cleanup.v1:','afw.finite-preparation-cleanup-scope.v1:','source-selection:'])
   if((await parent.child(()=>Reflect.apply(list,storage,[{prefix,limit:1}]))).size)ownerObligation=true;
  const rawRows=await parent.child(()=>Reflect.apply(list,storage,[{prefix:P,limit:16}]));
  // Read separate obligation even with absent initial anchors: an orphan cannot delegate.
  if(!ownerObligation)await parent.child(l=>readPrivateQaFinitePreparationCleanup({ctx,env},l));
  if(rawRows.size===0){if(ownerObligation)fail();return null;}
  if(rawRows.size>Object.keys(K).length)fail();
  const records={};for(const [key,raw]of rawRows){const name=key.slice(P.length);if(!Object.hasOwn(K,name))fail();records[name]=decode(K[name],raw);}
  const originalHead=await read(HEAD),coupled=await read(FINITE_ALARM_HANDOFF)!==undefined;
  if(coupled!==(originalHead!==undefined))fail();
  const p=records.plan,s=records.state;if(!p||!s||s.planHash!==p.recordHash)fail();
  if(s.nextAt!==(s.status==='complete'||s.deliveries===3?null:p.C0+s.deliveries*60000)||s.deliveries===0&&(s.status!=='pending'||s.previousHash!==null))fail();
  const expected=readFiniteQaBootstrapSourceExpectations(),resident=readPrivateQaFiniteCandidate();
  if(expected.sourceRevision!==p.sourceRevision||expected.sourceTree!==p.sourceTree||qa!==p.qaVersionId||resident.sourceRevision!==p.sourceRevision||resident.sourceTree!==p.sourceTree||resident.module.sha256!==p.moduleHash||resident.module.bytes!==p.moduleBytes||finiteInitialCustodyAt(p.I0)!==bootstrapCustody||p.C1>bootstrapCustody.endAt||Date.now()<p.C0||Date.now()>=p.C1)fail();
  parent.narrow(Math.min(p.C1,p.readerExpiresAt,p.publisherExpiresAt));
  if(!ownerObligation||coupled||s.status==='complete')parent.narrow(entered+30000);
  const entry=decodeFiniteInitialEntry(await read('afw.finite-initial-preparation.v1:entry'));
  if(entry.entryHash!==p.entryHash||entry.I0!==p.I0||entry.initialDeadline!==p.initialDeadline||entry.operationDeadline!==p.forwardDeadline||entry.initialInstanceId!==p.initialInstanceId||entry.sourceRevision!==p.sourceRevision||entry.sourceTree!==p.sourceTree||entry.qaVersionId!==p.qaVersionId)fail();
  const up='afw.finite-initial-upload.v1:'+p.entryHash+':',receipt=upload('Receipt',await read(up+'receipt')),backup=upload('Backup',await read(up+'backup'));
  if(receipt.manifestHash!==p.manifestHash||backup.recordHash!==p.manifestHash||receipt.materialHash!==p.materialHash||backup.materialHash!==p.materialHash||receipt.uploadedVersionId!==p.candidateVersionId||receipt.moduleHash!==p.moduleHash||receipt.configurationHash!==p.configurationHash||backup.baselineVersionId!==p.baselineVersionId||backup.baselineDeploymentId!==p.baselineDeploymentId)fail();
  const alarm=await parent.child(()=>Reflect.apply(getAlarm,storage,[]));
  if(alarm!==null&&alarm!==s.nextAt)fail();
  const send=records['activation-send'],ack=records['activation-ack'],completion=records['activation-completion'],restore=records['restore-send'],restoreAck=records['restore-ack'],armAck=records['arm-ack'];
  const activationAnnotation='afw-finite-initial-activate-'+p.recordHash,activationBody=JSON.stringify({strategy:'percentage',versions:[{version_id:p.candidateVersionId,percentage:100}],annotations:{'workers/message':activationAnnotation}});
  const annotation='afw-finite-initial-restore-'+p.recordHash,body=JSON.stringify({strategy:'percentage',versions:[{version_id:p.baselineVersionId,percentage:100}],annotations:{'workers/message':annotation}});
  function checkArm(){
   if(!armAck||armAck.stateHash!==seal('State',{planHash:p.recordHash,deliveries:0,status:'pending',nextAt:p.C0,previousHash:null}).recordHash||armAck.planHash!==p.recordHash||armAck.alarmAt!==p.C0||armAck.acknowledgedAt<p.I0||armAck.acknowledgedAt>=p.forwardDeadline)fail();
  }
  function checkActivation(){
   checkArm();
   if(!send||send.planHash!==p.recordHash||send.entryHash!==p.entryHash||send.materialHash!==p.materialHash||send.candidateVersionId!==p.candidateVersionId||send.annotation!==activationAnnotation||send.bodyHash!==sha(activationBody)||send.issuedAt<armAck.acknowledgedAt||send.deadline>p.forwardDeadline||!ack||!completion)fail();
   if(ack.planHash!==p.recordHash||ack.sendHash!==send.recordHash||ack.acknowledgedAt<send.issuedAt||ack.acknowledgedAt>=send.deadline||completion.planHash!==p.recordHash||completion.sendHash!==send.recordHash||completion.ackHash!==ack.recordHash||completion.candidateVersionId!==p.candidateVersionId||completion.deploymentId!==ack.deploymentId||completion.settledAt<ack.acknowledgedAt||completion.observedAt>=send.deadline)fail();
  }
  function checkRestore(){
   if(!restore||restore.planHash!==p.recordHash||restore.activationCompletionHash!==completion.recordHash||restore.bodyHash!==sha(body)||restore.annotation!==annotation||restore.issuedAt<p.C0||restore.deadline>p.C1||!restoreAck)fail();
   if(restoreAck.planHash!==p.recordHash||restoreAck.sendHash!==restore.recordHash||restoreAck.acknowledgedAt<restore.issuedAt||restoreAck.acknowledgedAt>=restore.deadline)fail();
  }
  if(coupled&&((!!restore)!==(!!restoreAck)||records.receipt))fail();
  if(s.status==='complete'){
   const done=records.receipt;
   if(!done||done.planHash!==p.recordHash||s.deliveries<1||s.previousHash===null||done.observedAt<p.C0||done.observedAt>=p.C1||done.observedAt>Date.now())fail();
   if(done.outcome==='never_activated'){
    if(send||ack||completion||restore||restoreAck||done.deploymentId!==p.baselineDeploymentId||done.restoreAckHash!==null||done.observedAt<=p.initialDeadline)fail();
    if(armAck)checkArm();
   }else{
    checkActivation();checkRestore();
    if(done.deploymentId!==restoreAck.deploymentId||done.restoreAckHash!==restoreAck.recordHash||done.observedAt<restoreAck.acknowledgedAt)fail();
   }
   if(ownerObligation){
    const reduction=await parent.wait(reducePrivateQaFiniteOwnerCleanup({ctx,env},lease));current(lease);if(!reduction)fail();
    const receipt=await parent.wait(finishPrivateQaFiniteOwnerCleanup({ctx,env},reduction,lease));current(lease);
    consumePrivateQaFiniteOwnerCleanup(receipt,{ctx,env},lease);
   }
   return out(done.outcome);
  }
  if(s.deliveries===3||s.nextAt===null||Date.now()<s.nextAt)fail();
  const deliveries=Math.max(s.deliveries+1,Math.floor((Date.now()-p.C0)/60000)+1);if(deliveries>3)fail();
  const nextAt=deliveries<3?p.C0+deliveries*60000:null;
  const next=seal('State',{planHash:p.recordHash,deliveries,status:deliveries===3?'admin_pending':'processing',nextAt,previousHash:s.recordHash});
  async function transact(work,l){
   current(l);const result=await parent.retain(Reflect.apply(transaction,storage,[async tx=>{
    const tg=tx.get,tp=tx.put,ta=tx.setAlarm,td=tx.deleteAlarm;
    if([tg,tp,ta,td].some(x=>typeof x!=='function'))fail();
    const check=()=>{current(l);if(tx.get!==tg||tx.put!==tp||tx.setAlarm!==ta||tx.deleteAlarm!==td)fail();};
    const r=async key=>{check();const v=await parent.retain(Reflect.apply(tg,tx,[key]));check();return v;};
    const put=async(key,value)=>{check();await parent.retain(Reflect.apply(tp,tx,[key,value]));check();};
    if(await r(HEAD)!==undefined||await r(P+'plan')!==encode('Plan',p))fail();
    const value=await work({r,put,alarm:async at=>{check();await parent.retain(at===null?Reflect.apply(td,tx,[]):Reflect.apply(ta,tx,[at]));check();}});check();return value;
   }]));current(l);return result;
  }
  async function durable(key,kind,value,l){await parent.retain(Reflect.apply(sync,storage,[]));current(l);const raw=await parent.retain(Reflect.apply(get,storage,[P+key]));current(l);if(raw!==encode(kind,value))fail();decode(kind,raw);}
  async function reserve(){
   await parent.child(async l=>{
   const reserved=await transact(async tx=>{if(await tx.r(P+'state')!==encode('State',s))fail();await tx.put(P+'state',encode('State',next));await tx.alarm(nextAt);return true;},l);
   if(reserved!==true)fail();await durable('state','State',next,l);
   if(await parent.retain(Reflect.apply(getAlarm,storage,[]))!==nextAt)fail();current(l);
   });
  }
  async function append(key,kind,value,l){
   const inserted=await transact(async tx=>{if(await tx.r(P+key)!==undefined)return false;await tx.put(P+key,encode(kind,value));return true;},l);
   if(inserted!==true)fail();await durable(key,kind,value,l);
  }
  async function http(method,path,token,body,l,cap=3145728){
   current(l);const actual=fetcher(CF+path,{method,redirect:'manual',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:l.signal,headers:{Authorization:'Bearer '+token,Accept:'application/json','Content-Type':'application/json','Cache-Control':'no-cache, no-store'},...(body===null?{}:{body})});
   const response=await parent.retain(actual);let stream;
   try{
    current(l);const date=Date.parse(response?.headers?.get('date')??''),length=response?.headers?.get('content-length');
    if(!(response instanceof Response)||!(method==='GET'?response.status===200:[200,201].includes(response.status))||response.redirected||!response.body||!/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type')??'')||!Number.isSafeInteger(date)||Math.abs(Date.now()-date)>5000||response.headers.has('age')&&response.headers.get('age')!=='0'||response.headers.has('retry-after')||response.headers.has('link')||['HIT','STALE','REVALIDATED','UPDATING'].includes(response.headers.get('cf-cache-status')?.toUpperCase())||length!==null&&(!/^\d+$/.test(length)||Number(length)>cap))fail();
    stream=response.body.getReader();let size=0;const chunks=[];
    for(;;){const v=await parent.retain(stream.read());current(l);if(v.done)break;if(!(v.value instanceof Uint8Array)||(size+=v.value.length)>cap)fail();chunks.push(v.value);}
    if(length!==null&&Number(length)!==size)fail();const envelope=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks,size))),value=finiteCfReadEnvelope(envelope,method==='GET'?path:undefined);return{value,info:envelope.result_info};
   }finally{if(stream)parent.retain(stream.cancel()).catch(()=>{});else if(response?.body&&!response.body.locked)parent.retain(response.body.cancel()).catch(()=>{});}
  }
  const getCf=(path,query)=>parent.child(l=>http('GET',path+(query?'?'+new URLSearchParams(query):''),reader,null,l));
  async function custody(l){
   for(const [token,id,expiry]of [[reader,p.readerId,p.readerExpiresAt],[publisher,p.publisherId,p.publisherExpiresAt]]){
    const v=(await http('GET','/tokens/verify',token,null,l,8192)).value;fields(v,['id','status','expires_on',...Object.hasOwn(v,'not_before')?['not_before']:[]]);
    if(v.id!==id||v.status!=='active'||Date.parse(v.expires_on)!==expiry||expiry<p.C1||v.not_before!=null&&(!Number.isSafeInteger(Date.parse(v.not_before))||Date.parse(v.not_before)>Date.now()))fail();current(l);
   }
  }
  const pointer=v=>{const ds=Array.isArray(v)?v:v?.deployments,d=ds?.[0];if(!Array.isArray(ds)||ds.length!==1||!d||!(/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/).test(d.id)||d.strategy!=='percentage'||!Array.isArray(d.versions)||d.versions.length!==1||d.versions[0].percentage!==100)fail();return d;};
  const exact=(d,version,id,annotation)=>{if(d.id!==id||d.versions[0].version_id!==version||annotation!==undefined&&d.annotations?.['workers/message']!==annotation)fail();};
  async function restoreOnce(body,l){
   const result=(await http('POST','/workers/scripts/'+W+'/deployments',publisher,body,l,65536)).value;
   current(l);
   const observed=await resolveFiniteDeploymentAck(result,async()=>pointer((await http('GET','/workers/scripts/'+W+'/deployments?per_page=1',reader,null,l,65536)).value));
   current(l);return observed;
  }
  async function gates(policy){
   await parent.child(custody);
   if(policy){
    const metadata=(await getCf('/workers/workers/'+W+'/versions/'+policy.pin.versionId+'?include=modules')).value;
    qualifyPrivateQaFiniteOriginalPolicyUpload({ctx,env,policy,metadata,check:()=>{current(lease);return Date.now();}});
   }
   const sources=await parent.wait(Promise.allSettled([
    readPrivateQaFiniteBootstrap({ctx,env},lease),
    readPrivateQaFiniteHistoricalSource({ctx,env},lease)
   ]));
   current(lease);if(sources.some(r=>r.status!=='fulfilled'))fail();
   const historical=sources[1].value;
   if(historical.artifact.workerHash!==backup.moduleHash||qaClosedConfigurationHash(historical.configuration)!==qaClosedConfigurationHash(backup.configuration))fail();
   const inv=await parent.wait(readFiniteAfwWorkflowInventory({read:getCf,assertCurrent:lease.assertCurrent}));
   if(inv.instances.some(x=>!['complete','errored','terminated'].includes(x.status)))fail();
   const active=await getCf('/containers/applications/'+NS+'/instances-v2',{state:'active',per_page:100});
   if(!Array.isArray(active.value)||active.value.length||!active.info||active.info.per_page!==100||active.info.next_page_token||active.info.page_token)fail();
   // Independent schedule and tail checks. Keep the final traffic pointer read last.
   const paths=[W,OP].flatMap(name=>['schedules','tails'].map(part=>({name,part})));
   const checks=await parent.wait(Promise.allSettled(paths.map(async({name,part})=>{
    const r=await getCf('/workers/scripts/'+name+'/'+part),a=Array.isArray(r.value)?r.value:r.value?.schedules;
    if(!Array.isArray(a)||a.length||r.info&&(r.info.count!==0||r.info.total_count!==0||r.info.cursor))fail();
   })));
   current(lease);if(checks.some(r=>r.status!=='fulfilled'))fail();
   const op=QA_CLOUD_CLOSED_PINS.operator,dp=pointer((await getCf('/workers/scripts/'+OP+'/deployments?per_page=1')).value);exact(dp,op.id,op.deploymentId);
   qualifyFiniteWorkerVersion({metadata:(await getCf('/workers/workers/'+OP+'/versions/'+op.id+'?include=modules')).value,pin:{versionId:op.id,module:op.module,configurationHash:op.configurationHash},role:'operator',closed:true});
   const baseline=qualifyFiniteInitialHistoricalBaseline((await getCf('/workers/workers/'+W+'/versions/'+p.baselineVersionId+'?include=modules')).value);
   if(restorationConfigurationHash(baseline.rawConfiguration)!==backup.rawConfigurationHash||sha(baseline.bytes)!==backup.moduleHash)fail();
   const parts=[];for(const c of backup.chunks){const chunk=upload('Chunk',await read(up+'chunk:'+String(c.index).padStart(3,'0')));if(chunk.manifestHash!==backup.recordHash||chunk.index!==c.index||chunk.bytes!==c.bytes||chunk.sha256!==c.sha256)fail();parts.push(Buffer.from(chunk.content,'base64'));}
   if(sha(Buffer.concat(parts))!==backup.moduleHash||Buffer.concat(parts).length!==backup.moduleBytes)fail();
   const eligible=await getCf(FINITE_CANARY_DEPLOYABLE_VERSIONS_PATH);
   const items=fields(eligible.value,['items']).items;
   if(!Array.isArray(items)||items.length>100||!eligible.info||eligible.info.page!==0||eligible.info.per_page!==100||eligible.info.count!==items.length||eligible.info.total_count!==items.length||eligible.info.total_pages!==undefined||eligible.info.cursor)fail();
   const ids=new Set();let previous=Infinity;
   for(const row of items){if(typeof row.id!=='string'||ids.has(row.id)||!Number.isSafeInteger(row.number)||row.number<1||row.number>=previous)fail();ids.add(row.id);previous=row.number;}
   if(!ids.has(p.baselineVersionId))fail();
   current(lease);
   if(JSON.stringify(await read(HEAD))!==JSON.stringify(originalHead))fail();
   return pointer((await getCf('/workers/scripts/'+W+'/deployments?per_page=1')).value);
  }
  if(coupled){
   // Account for the original wakeup before reading the provider or resolving
   // the scoped grant. Only one invocation can borrow the committed slot.
   checkActivation();
   const reservation=await parent.wait(reservePrivateQaFiniteOriginalRecovery({ctx,env,originalLease:lease,
    expectedPlanHash:p.recordHash,expectedStateHash:s.recordHash}));current(lease);
   const check=()=>{current(lease);return Date.now();};
   const scope=Object.freeze({signal:lease.signal,deadline:p.C1,check});
   const readLineage=()=>parent.wait(readPrivateQaFiniteOriginalPolicyLineage({ctx,env,parent:scope}));
   const terminal=async reduction=>{
    const receipt=await parent.wait(finishPrivateQaFiniteCoupledOwnerCleanup({ctx,env},reduction,lease,parent.end()));current(lease);
    if(!receipt?.receiptHash)fail();
    return out('owner_cleanup_closed');
   };
   const owner=await parent.wait(readPrivateQaFiniteCoupledOwnerCleanup({ctx,env},lease));current(lease);
   if(!owner||owner.anchors.plan.recordHash!==p.recordHash)fail();
   if(owner.physical.recovery==='original_restore_needed'){
    const reduced=await parent.wait(reducePrivateQaFiniteCoupledOwnerCleanup({ctx,env},lease,reservation,owner));
    if(!reduced)fail();current(lease);
    const {authority,from}=await parent.wait(takePrivateQaFiniteCoupledRestore({ctx,env},reduced,lease));
    const policy=await readLineage(),dp=await gates(policy);
    if(JSON.stringify(await readLineage())!==JSON.stringify(policy))fail();
    exact(dp,from.versionId,from.deploymentId);
    if(!hasNoFiniteDeploymentLabel(dp))fail();
    const observed=await parent.child(async(l,deadline)=>{
     await custody(l);
     return executeFiniteCoupledOriginalRestore({authority,storage,plan:p,from,activationCompletionHash:completion.recordHash,
      originalDeploymentId:ack.deploymentId,deadline,
      check:()=>{current(l);return Date.now();},
      readDeployment:async()=>(await http('GET','/workers/scripts/'+W+'/deployments?per_page=1',reader,null,l,65536)).value,
      restoreDeployment:body=>restoreOnce(body,l)});
    });
    const after=await gates(policy);
    exact(after,observed.versionId,observed.deploymentId,observed.annotation);
    return await terminal(reduced);
   }
   if(owner.physical.recovery==='original_restore_observed'){
    checkRestore();
    const policy=await readLineage(),dp=await gates(policy);
    if(JSON.stringify(await readLineage())!==JSON.stringify(policy))fail();
    exact(dp,p.baselineVersionId,restoreAck.deploymentId,annotation);
    const factual=await parent.wait(readPrivateQaFiniteCoupledOwnerCleanup({ctx,env},lease));current(lease);
    if(!factual||factual.physical.recovery!=='original_restore_observed'||
       factual.physical.pointer.deploymentId!==restoreAck.deploymentId)fail();
    const reduced=await parent.wait(reducePrivateQaFiniteCoupledOwnerCleanup({ctx,env},lease,reservation,factual));
    if(!reduced)fail();
    return await terminal(reduced);
   }
   if(owner.physical.recovery!=='prior_restore_observed')fail();
   const observed=await parent.wait(retainPrivateQaFinitePriorRestoration({ctx,env,check,readCurrentDeployment:async()=>{
    const policy=await readLineage(),deployment=await gates(policy),again=await readLineage();
    if(JSON.stringify(again)!==JSON.stringify(policy))fail();
    return deployment;
   }}));
   if(!observed||observed.deploymentId!==owner.physical.pointer.deploymentId||observed.versionId!==owner.physical.pointer.versionId)fail();
   // Refresh the exact original scope after the independent provider read.
   const factual=await parent.wait(readPrivateQaFiniteCoupledOwnerCleanup({ctx,env},lease));current(lease);
   if(!factual||factual.physical.recovery!=='prior_restore_observed'||
      factual.physical.pointer.deploymentId!==observed.deploymentId||
      factual.physical.pointer.versionId!==observed.versionId)fail();
   const reduced=await parent.wait(reducePrivateQaFiniteCoupledOwnerCleanup({ctx,env},lease,reservation,factual));
   if(!reduced)fail();current(lease);
   return await terminal(reduced);
  }
  await reserve();
  // Reserve the next wakeup before shortening a late invocation to its slot.
  if(ownerObligation)parent.narrow(nextAt??p.C1);
  let dp=await gates(),ownerReduction=null;
  const observedPointer=Object.freeze({versionId:dp.versions[0].version_id,deploymentId:dp.id});
  if(ownerObligation){
   // Match the gate against the same double observation used for reduction.
   // A second, independent traffic read is still required immediately before POST.
   const expected=Object.freeze({planHash:p.recordHash,...observedPointer});
   ownerReduction=await parent.wait(reducePrivateQaFiniteOwnerCleanup({ctx,env},lease,expected));
   current(lease);if(!ownerReduction)fail();
  }
  async function finish(outcome,deploymentId,restoreAckHash){
   if(ownerReduction){const receipt=await parent.wait(finishPrivateQaFiniteOwnerCleanup({ctx,env},ownerReduction,lease));current(lease);consumePrivateQaFiniteOwnerCleanup(receipt,{ctx,env},lease);}
   await parent.child(async l=>{
    const receipt=seal('Receipt',{planHash:p.recordHash,outcome,deploymentId,restoreAckHash,observedAt:Date.now()});await append('receipt','Receipt',receipt,l);
    const done=seal('State',{planHash:p.recordHash,deliveries,status:'complete',nextAt:null,previousHash:next.recordHash});
    const committed=await transact(async tx=>{if(await tx.r(P+'state')!==encode('State',next))fail();await tx.put(P+'state',encode('State',done));await tx.alarm(null);return true;},l);
    if(committed!==true)fail();await durable('state','State',done,l);
   });return out(outcome);
  }
  if(!send){if(ack||completion||restore||restoreAck||records.receipt)fail();exact(dp,p.baselineVersionId,p.baselineDeploymentId);if(Date.now()<=p.initialDeadline)fail();return await finish('never_activated',dp.id,null);}
  checkActivation();
  if(restore){
   checkRestore();
   exact(dp,p.baselineVersionId,restoreAck.deploymentId,annotation);return await finish('restored',dp.id,restoreAck.recordHash);
  }
  if(restoreAck||records.receipt)fail();
  const ownedPointer=ownerObligation?observedPointer:{versionId:p.candidateVersionId,deploymentId:ack.deploymentId};
  const ownConnection=ownedPointer.versionId!==p.candidateVersionId;
  exact(dp,ownedPointer.versionId,ownedPointer.deploymentId,ownConnection?undefined:activationAnnotation);
  if(ownConnection){if(!hasNoFiniteDeploymentLabel(dp))fail();}
  else qualifyFiniteInitialUploadedVersion((await getCf('/workers/workers/'+W+'/versions/'+p.candidateVersionId+'?include=modules')).value,p.candidateVersionId,p.configuration,resident.bytes);
  await parent.child(async(l,deadline)=>{
   await custody(l);
   const fresh=pointer((await http('GET','/workers/scripts/'+W+'/deployments?per_page=1',reader,null,l,65536)).value);exact(fresh,ownedPointer.versionId,ownedPointer.deploymentId,ownConnection?undefined:activationAnnotation);if(ownConnection&&!hasNoFiniteDeploymentLabel(fresh))fail();
   const sent=seal('RestoreSend',{planHash:p.recordHash,activationCompletionHash:completion.recordHash,bodyHash:sha(body),annotation,issuedAt:Date.now(),deadline});
   await append('restore-send','RestoreSend',sent,l);current(l);
   const actual=await restoreOnce(body,l);
   const actualPointer=pointer([actual]);exact(actualPointer,p.baselineVersionId,actual.id,annotation);
   if(actual.id===ownedPointer.deploymentId||actual.id===ack.deploymentId||actual.id===p.baselineDeploymentId)fail();
   const saved=seal('RestoreAck',{planHash:p.recordHash,sendHash:sent.recordHash,deploymentId:actual.id,acknowledgedAt:Date.now()});await append('restore-ack','RestoreAck',saved,l);records['restore-ack']=saved;
  });
  dp=await gates();exact(dp,p.baselineVersionId,records['restore-ack'].deploymentId,annotation);
  return await finish('restored',dp.id,records['restore-ack'].recordHash);
  });
 }catch{return pending();}finally{parent?.close();}
}
