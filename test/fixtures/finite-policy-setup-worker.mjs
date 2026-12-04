import {FINITE_ALARM_HANDOFF} from '../../lib/mcp-qa-finite-alarm-handoff.mjs';
import {readPrivateQaFinitePreHandoffPolicy,qualifyPrivateQaFiniteOriginalPolicyUpload} from '../../lib/mcp-qa-finite-original-restoration.mjs';
import {qualifyFiniteCoupledCleanupPointer,partitionFiniteCoupledPolicyEffects} from '../../lib/mcp-qa-finite-coupled-cleanup-facts.mjs';
import {restorationConfigurationHash} from '../../lib/mcp-restoration-configuration.mjs';
import {executeFiniteCoupledOriginalRestore} from '../../lib/mcp-qa-finite-coupled-restore.mjs';
import {reducePrivateQaFiniteCoupledOwnerCleanup} from '../../lib/mcp-qa-finite-owner-cleanup.mjs';
import {sealFiniteOwnerCleanupScope,finiteOwnerCleanupScopeTextHash} from '../../lib/mcp-qa-finite-owner-cleanup-scope.mjs';
import {retainFiniteOwnerStagePromise} from '../../lib/mcp-qa-finite-stage-work.mjs';
import * as installedPolicy from '../../lib/mcp-qa-finite-installed-policy.mjs';
import {readPrivateQaFiniteInstalledPolicy} from '../../lib/mcp-qa-finite-installed-policy.mjs';
import {createFinitePolicyEffectJournal} from '../../lib/mcp-qa-finite-policy-journal.mjs';
import {hashFinitePolicyEffectIdentity} from '../../lib/mcp-qa-finite-preparation-records.mjs';
import {createPrivateQaFiniteLaunchPermission} from '../../lib/mcp-qa-finite-launch-permission.mjs';
import {encodeFinitePreparationRecord} from '../../lib/mcp-qa-finite-preparation-records.mjs';
import {createHash} from 'node:crypto';
import {PrivateQaBootstrap,IndependentClosure} from '../../worker/independent-closure/finite.mjs';
import {narrowFinitePolicySetupClock} from '../../lib/mcp-qa-finite-policy-setup.mjs';
import {createFiniteOwnerPreparationStore} from '../../lib/mcp-qa-finite-preparation-store.mjs';
import {hashFinitePreparationRecord as hash,hashFiniteOwnerPreparationProject,hashFiniteOwnerEvidence} from '../../lib/mcp-qa-finite-preparation-records.mjs';
import {finitePublicProfileTemplate,finitePublicStaticExpectation} from '../../lib/mcp-qa-finite-profile.mjs';
import {finiteActivationConfigurationHash} from '../../lib/mcp-activation-observer.mjs';
import {finiteFixture} from './qa-finite-trial.mjs';
// SYNTHETIC source/GitHub/CF/custody/owner qualification. Actual native class,
// original clock logic, store, context/journal, transport and byte checks.
const H='a'.repeat(64),M='b'.repeat(40),Q='c'.repeat(40),U='11111111-1111-4111-8111-111111111111',V='22222222-2222-4222-8222-222222222222',D='33333333-3333-4333-8333-333333333333',R='44444444-4444-4444-8444-444444444444';
const sha=v=>createHash('sha256').update(v).digest('hex');
const canonical=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:a>b?1:0)):x);
const seal=(kind,value,key)=>({...value,[key]:hash(kind,value)});
const script='export class AfwOwnEventNode{};export class AfwNodeControl{};export default {fetch(){return new Response(null,{status:404})}};';
const refs={intentId:H,sourceRevision:M},hydrations=new WeakMap();
function native(T0){return {setupInstanceId:'afw-finite-policy-'+sha('afw.finite-private-policy-setup.v1\n'+canonical(refs)),sourceRevision:M,qaVersionId:U,eventTimestamp:T0+200,queuedAt:T0+100,startedAt:T0+300,T0};}
function make(env,T0,mode){
 const config=structuredClone(finitePublicProfileTemplate('canaryLive'));for(const b of config.bindings)if(b.privateSlot){delete b.privateSlot;b.text='SYNTHETIC_PREARM';}
 const closed=structuredClone(config);closed.compatibility_flags=['nodejs_compat','global_fetch_strictly_public'];for(const b of closed.bindings)if(b.type==='plain_text'&&b.name.endsWith('_ENABLED'))b.text='false';
 const originalId=env.AFW_RELEASE_EVENTS_NODE.idFromName('afw-own-event-one-occurrence-v1').toString();
 const artifact={script:mode==='oversize'?script+' '.repeat(2097153):script,sourceRevision:M,sourceTree:'d'.repeat(40),programHash:'e'.repeat(64),workerHash:sha(script),sourceCheck:'git-inputs-before-after-v1'};
 if(mode==='oversize')artifact.workerHash=sha(artifact.script);
 const {legacy}=finiteFixture({at:T0}).plan;
 const originalContext={artifact,scope:{accountId:'85d0d5dadac3341a564f22ce885e9eec',workerName:'agent-friendly-web-delegated-canary',namespaceId:'d6fc71552de7494a863aca20365a572d',applicationId:'d6fc71552de7494a863aca20365a572d',ownerRef:H,projectRef:H,resource:'https://delegated-canary.agentfriendlyweb.dev/mcp'},original:{containerId:originalId,applicationId:'d6fc71552de7494a863aca20365a572d',programHash:'f'.repeat(64),sourceRevision:Q},publication:{artifactKey:sha(JSON.stringify(['85d0d5dadac3341a564f22ce885e9eec','agent-friendly-web-delegated-canary',artifact.workerHash])),workerHash:artifact.workerHash,activationKey:H},cancellations:[],retirementPolicy:'SYNTHETIC_QUALIFIED_ORIGINAL_RETIREMENT',withdrawalRequestId:U,saveIdempotencyKey:V,legacy,trialId:H};
 const {script:unused,...artifactIdentity}=artifact;void unused;
 const originalContextHash=sha('afw.finite-original-context.v1\n'+canonical({...originalContext,artifact:artifactIdentity}));
 const project={projectId:'SYNTHETIC_OWN_PROJECT',revision:1,synthetic:true},expiry=T0+510001;
 const authorization={handle_hash:'8'.repeat(64),user_id:'SYNTHETIC_OWNER',kind:'authorize',project_id:project.projectId,client_id:'SYNTHETIC_CLIENT',resource:'https://delegated-canary.agentfriendlyweb.dev/mcp',scopes:['afw:project:read'],expires_at:new Date(expiry).toISOString(),consumed_at:new Date(T0-400).toISOString()};
 const notice={grantId:'SYNTHETIC_GRANT',projectId:project.projectId,subject:authorization.user_id,clientId:authorization.client_id,resource:authorization.resource,revision:1,action:'grant',purpose:'afw.dossier-monitoring.v1',requestId:D,sequence:1,issuedAt:T0-200,expiresAt:expiry};
 const preparation=seal('OwnerPreparation',{purpose:'afw.finite-owner-preparation.v1',prepId:H,sourceRevision:M,actorId:env.AFW_INDEPENDENT_CLOSURE.idFromName('afw-own-successor-closure-v1').toString(),selectedAt:T0-100,expiresAt:expiry,commandBy:mode==='command_at_boundary'?T0:T0+1,owner:{subject:'SYNTHETIC_OWNER',accessRealmHash:H,accessVerifiedAt:T0-1000,accessExpiresAt:expiry},connection:{connectionRef:H,grantId:'SYNTHETIC_GRANT',clientId:'SYNTHETIC_CLIENT',resource:'https://delegated-canary.agentfriendlyweb.dev/mcp',grantHash:sha(notice.grantId),consentHash:hashFiniteOwnerEvidence('consent',authorization),noticesHash:hashFiniteOwnerEvidence('event',notice),permissionExpiresAt:expiry},project,goal:'discovery',programContext:{programHash:'f'.repeat(64),sourceRevision:Q,originalContextHash},approval:{purpose:'afw.own-synthetic-policy-preparation.v1',decision:'approve',sourceRevision:M,projectHash:hashFiniteOwnerPreparationProject(project),goal:'discovery',approvedAt:T0-1000,expiresAt:expiry,csrfReceiptHash:H},auditHash:H},'preparationHash');
 const selection=seal('Selection',{purpose:'afw.finite-owner-selection.v1',sourceRevision:M,prepId:H,preparationHash:preparation.preparationHash,selectedAt:T0-100,sequence:1,previousSelectionHash:null},'selectionHash');
 const descriptor={name:'index.mjs',sha256:artifact.workerHash,bytes:Buffer.byteLength(artifact.script)};
 const baseline={versionId:V,deploymentId:D,module:descriptor,configuration:config},rollback={versionId:R,deploymentId:U,module:descriptor,configuration:closed};
 return {T0,mode,preparation,selection,originalContext,baseline,rollback,module:descriptor,notice,authorization};
}
export async function syntheticFacts({ctx,env,intentId,sourceRevision,readOwnerSource},lease){
 lease.assertCurrent();const x=await ctx.storage.get('fixture:scenario');lease.assertCurrent();
 if(x.mode==='held_hydration'){
  const state=hydrations.get(ctx)??{reads:0,lateDenied:0};hydrations.set(ctx,state);state.reads++;
  const underlying=retainFiniteOwnerStagePromise((async()=>{await new Promise(r=>setTimeout(r,6500));try{lease.assertCurrent();await ctx.storage.put('fixture:late-write',true);}catch{state.lateDenied++;}})());
  await Promise.race([underlying,new Promise((_,reject)=>setTimeout(()=>reject(Error('SYNTHETIC source pending')),100))]);
  throw Error('SYNTHETIC held qualification unavailable');
 }
 if(intentId!==H||sourceRevision!==M||x.mode==='owner_incomplete'||x.mode==='seed_incomplete')throw Error('SYNTHETIC qualification denied');
 if(x.mode==='qa-source-mounted'){
  const s=hydrations.get(ctx)??{};hydrations.set(ctx,{...s,qaSourceMounted:typeof readOwnerSource==='function'});
  throw Error('SYNTHETIC stop before provider writes');
 }
 const n=native(x.T0);if(x.mode==='queue_expired')n.queuedAt=Date.now()-30001;if(x.mode==='setup_expired')n.T0=Date.now()-50001;
 narrowFinitePolicySetupClock(lease,n,refs,env);
 const selected=await createFiniteOwnerPreparationStore({storage:ctx.storage,now:Date.now}).readSelected({sourceRevision:M},lease);
 const assertCurrent=async c=>{c.assertCurrent();if(['changed_grant','changed_revision','changed_selection','publisher_unavailable'].includes(x.mode))throw Error('SYNTHETIC primary drift');};
 const {script:bytes}=x.originalContext.artifact,source={native:n,ownerSource:{window:{startedAt:x.T0-1000,expiresAt:x.preparation.expiresAt}},originalContext:x.originalContext,baseline:x.baseline,rollback:x.rollback,bytes:{baseline:new TextEncoder().encode(bytes),rollback:new TextEncoder().encode(bytes),candidate:new TextEncoder().encode(bytes)},assertCurrent};
 const material={seedHash:H,seed:{sourceRevision:M,intentId:H,manifest:{sourceRevision:M,sourceTree:'d'.repeat(40),modules:{canaryLive:{module:{...x.module,exports:['AfwNodeControl','AfwOwnEventNode','default']},publicStatic:finitePublicStaticExpectation('canaryLive')}}},qaPublication:{qaLive:{versionId:U}}},primaryEvidence:{T0:x.T0,N1:x.T0+300000,R1:x.T0+480000,seedStepCompletedAt:x.T0+50}};
 const {notice,authorization}=x;
 const receipt={versionId:V,deploymentId:D,moduleHash:x.module.sha256,configurationHash:finiteActivationConfigurationHash(x.baseline.configuration)};
 await assertCurrent(lease);
 return {value:{},selected,witness:{selectionHash:x.selection.selectionHash,publishedAt:x.T0-50},receipt,ownerSource:source.ownerSource,source,material,notice,authorizationHash:authorization.handle_hash};
}
export async function syntheticEntry({env,event},lease){lease.assertCurrent();return {...native(event.timestamp.getTime()-200),qaVersionId:env.AFW_QA_VERSION.id};}
export class SetupFixture extends IndependentClosure{
 async initialize(mode){
  const T0=Date.now()-(mode==='original_queue_budget'?22000:1000),x=make(this.env,T0,mode);await this.ctx.storage.put('fixture:scenario',x);
  const lease={signal:new AbortController().signal,assertCurrent(){}},store=createFiniteOwnerPreparationStore({storage:this.ctx.storage,now:()=>T0-50});
  await store.publishSelection({preparation:x.preparation,selection:x.selection,expectedHeadHash:null},lease);
  if(mode==='pre-ready-cut')await this.ctx.storage.setAlarm(T0+520000);
  if(mode==='head_touched')await this.ctx.storage.put('afw.qa-finite-trial.v1:head',{SYNTHETIC:true});
  return {T0,baseline:x.baseline,rollback:x.rollback,script:x.originalContext.artifact.script,notice:x.notice,authorization:x.authorization};
 }
 async observeInstalledJournal(mode){
  const scenario=await this.ctx.storage.get('fixture:scenario'),storage=this.ctx.storage;
  const identity={kind:'policy',...refs,setupInstanceId:native(scenario.T0).setupInstanceId,effect:'activation'};
  const uploadPrefix='afw.finite-policy-effect.v1:'+hashFinitePolicyEffectIdentity({...identity,effect:'upload'})+':';
  if(mode==='lost-upload-ack')await storage.delete(uploadPrefix+'ack');
  const journal=createFinitePolicyEffectJournal({storage,identity,now:Date.now});
  const lease={signal:new AbortController().signal,assertCurrent(){}};
  try{const record=await journal.readConfirmation(lease);return {status:'observed',receiptHash:record.receiptHash};}
  catch{return {status:'unavailable'};}
 }
 async observeInstalledSource(mode){
  if(mode==='pre-ready-cut'||mode==='pre-ready-cut-outside-window'){
   const storage=this.ctx.storage,x=await storage.get('fixture:scenario'),C0=x.T0+520000,C1=C0+180000;
   const parent={signal:new AbortController().signal,check:()=>mode==='pre-ready-cut'?C0+1:C1,deadline:C1};
   const lookup={signal:parent.signal,assertCurrent(){}};
   const selected=await createFiniteOwnerPreparationStore({storage,now:parent.check}).readSelected({sourceRevision:M},lookup);
   const alarm=await storage.getAlarm(),head=await storage.get('afw.qa-finite-trial.v1:head'),handoff=await storage.get(FINITE_ALARM_HANDOFF);
   const plan={recordHash:'6'.repeat(64),I0:x.T0-120000,C0,C1,sourceRevision:M,qaVersionId:U,moduleHash:x.module.sha256,
    moduleBytes:x.module.bytes,baselineVersionId:x.rollback.versionId,baselineDeploymentId:x.rollback.deploymentId};
   const backup={baselineVersionId:plan.baselineVersionId,baselineDeploymentId:plan.baselineDeploymentId,
    rawConfigurationHash:restorationConfigurationHash(x.rollback.configuration),moduleHash:x.rollback.module.sha256,moduleBytes:x.rollback.module.bytes};
   let policy;
   try{
    policy=await readPrivateQaFinitePreHandoffPolicy({ctx:this.ctx,env:this.env,parent,anchors:{capsule:{preconnectionId:H},plan},
     selected,cleanupScope:{prepId:H,sourceRevision:M,scopeHash:'7'.repeat(64)},backup});
   }catch{return {status:'unavailable',alarm};}
   const options={headers:{Authorization:'Bearer '+this.env.AFW_MCP_CLOSURE_READ_TOKEN}};
   const root='https://api.cloudflare.com/client/v4/accounts/85d0d5dadac3341a564f22ce885e9eec/workers/';
   const {result:{deployments:[deployment]}}=await (await fetch(root+'scripts/agent-friendly-web-delegated-canary/deployments?per_page=1',options)).json();
   const {result:metadata}=await (await fetch(root+'workers/agent-friendly-web-delegated-canary/versions/'+policy.pin.versionId+'?include=modules',options)).json();
   qualifyPrivateQaFiniteOriginalPolicyUpload({ctx:this.ctx,env:this.env,policy,metadata,check:parent.check});
   const pointer={versionId:deployment.versions[0].version_id,deploymentId:deployment.id};
   const recovery=qualifyFiniteCoupledCleanupPointer({policy,pointer,deployment,restore:{kind:'no_restore',handoffHash:null}});
   const effects=partitionFiniteCoupledPolicyEffects(await storage.list({prefix:'afw.finite-policy-effect.v1:'}),policy);
   return {status:'observed',alarm,after:await storage.getAlarm(),head:head??null,handoff:handoff??null,
    recovery,pointer,receiptHash:policy.setupReceiptHash,connectionEffects:effects.size};
  }
  if(mode==='lineage-owned-restore'){
   const storage=this.ctx.storage,now=Date.now(),deadline=now+5000,
    parent={signal:new AbortController().signal,check:Date.now,deadline};
   const check=()=>{const at=Date.now();if(at>=deadline)throw Error('SYN original restore expired');return at;};
   const {receipt,original}=await readPrivateQaFiniteInstalledPolicy({ctx:this.ctx,env:this.env,refs,parent});
   const plan={recordHash:'6'.repeat(64),C0:now,C1:deadline,baselineVersionId:original.rollback.versionId,
    baselineDeploymentId:original.rollback.deploymentId};
   // Scope and clock are modelled only in this fixture. Storage, request
   // execution and the response/readback use the compiled native runtime.
   const authority={planHash:plan.recordHash,check,transact:work=>storage.transaction(work)};
   const path='https://api.cloudflare.com/client/v4/accounts/85d0d5dadac3341a564f22ce885e9eec/workers/scripts/agent-friendly-web-delegated-canary/deployments';
   const primary=async(method,body)=>{
    const token=method==='GET'?this.env.AFW_MCP_CLOSURE_READ_TOKEN:this.env.AFW_MCP_CLOSURE_PUBLISH_TOKEN;
    const response=await fetch(path+(method==='GET'?'?per_page=1':''),{method,
     headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body?{body}:{})});
    if(!response.ok)throw Error('SYN acknowledgement unavailable');
    const result=await response.json();
    if(result.success!==true)throw Error('SYN provider rejected the action');
    return result.result;
   };
   let result;
   try{result=await executeFiniteCoupledOriginalRestore({authority,storage,plan,activationCompletionHash:'5'.repeat(64),
     originalDeploymentId:receipt.baselineDeploymentId,from:{versionId:receipt.versionId,deploymentId:receipt.deploymentId},deadline,check,
     readDeployment:()=>primary('GET'),restoreDeployment:body=>primary('POST',body)});}
   catch{/* The fixture exposes only the durable result. */}
   return {acknowledged:!!result,retainedSend:await storage.get('afw.finite-initial-cleanup.v1:restore-send')!==undefined,
    retainedAck:await storage.get('afw.finite-initial-cleanup.v1:restore-ack')!==undefined};
  }
  if(mode==='lineage-fabricated-owner'){
   const lease={signal:new AbortController().signal,assertCurrent(){}};
   const before=JSON.stringify([...await this.ctx.storage.list()]);
   let denied=false;
   try{await reducePrivateQaFiniteCoupledOwnerCleanup({ctx:this.ctx,env:this.env},lease,Object.freeze({}),Object.freeze({}));}
   catch{denied=true;}
   return {denied,preserved:before===JSON.stringify([...await this.ctx.storage.list()])};
  }
  const storage=this.ctx.storage,key='afw.qa-finite-policy-setup.v1:'+refs.intentId+':context';
  if(mode==='wrong-context'){
   const original=JSON.parse(await storage.get(key));
   await storage.put(key,canonical({...original,seedHash:'9'.repeat(64)}));
  }
  if(mode==='lost-selection-witness'){
   const {selection}=await storage.get('fixture:scenario');
   await storage.delete('source-selection:'+refs.sourceRevision+':publication:'+selection.selectionHash);
  }
  if(mode.startsWith('lineage-')){
   const stem='afw.finite-policy-effect.v1:',scenario=await storage.get('fixture:scenario');
   const identity={kind:'policy',...refs,setupInstanceId:native(scenario.T0).setupInstanceId,effect:'upload'};
   const uploadHash=hashFinitePolicyEffectIdentity(identity),key=stem+uploadHash+':';
   if(mode==='lineage-stale-writer'){
    const send=JSON.parse(await storage.get(key+'send'));
    await storage.put(stem+'writer-head',JSON.stringify({identityHash:uploadHash,sendHash:hash('PolicySend',send)}));
   }
   if(mode==='lineage-wrong-activation-request'){
    const actHash=hashFinitePolicyEffectIdentity({...identity,effect:'activation'}),act=stem+actHash+':';
    const send={...JSON.parse(await storage.get(act+'send')),requestHash:'9'.repeat(64)};
    const sendHash=hash('PolicySend',send);
    await storage.put(act+'send',encodeFinitePreparationRecord('PolicySend',send));
    await storage.put(act+'ack',encodeFinitePreparationRecord('PolicyAck',{...JSON.parse(await storage.get(act+'ack')),sendHash}));
    await storage.put(stem+'writer-head',JSON.stringify({identityHash:actHash,sendHash}));
   }
   if(mode==='lineage-extra-row')await storage.put(key+'other','{}');
   if(mode==='lineage-missing-confirmation'){
    const activationHash=hashFinitePolicyEffectIdentity({...identity,effect:'activation'});
    await storage.delete(stem+activationHash+':confirmation');
   }
   if(typeof installedPolicy.readPrivateQaFiniteInstalledPolicyLineage!=='function')return {status:'not_implemented'};
   const parent={signal:new AbortController().signal,check:Date.now,deadline:Date.now()+5000};
   try{
    const {receipt,lineage}=await installedPolicy.readPrivateQaFiniteInstalledPolicyLineage({ctx:this.ctx,env:this.env,refs,parent});
    return {status:'observed',receiptHash:receipt.receiptHash,policyRows:lineage.keys.length};
   }catch{return {status:'unavailable'};}
  }
  const parent={signal:new AbortController().signal,check:Date.now,deadline:Date.now()+5000};
  try{
   const {receipt,original}=await readPrivateQaFiniteInstalledPolicy({ctx:this.ctx,env:this.env,refs,parent});
   return {status:'observed',receiptHash:receipt.receiptHash,original};
  }catch{return {status:'unavailable'};}
 }
 async launchPermission(mode){
  const x=await this.ctx.storage.get('fixture:scenario'),storage=this.ctx.storage,p=x.preparation;
  const {connection,owner,project}=p;
  const prefix='connection-preparation:'+p.prepId+':';
  const scopeKey='afw.finite-preparation-cleanup-scope.v1:'+p.prepId;
  if(mode==='missing-scope')await storage.delete(scopeKey);
  if(mode==='enroll'){
   const grant={preconnectionId:p.prepId,authorizationHash:x.authorization.handle_hash,
    grantId:connection.grantId,grantHash:connection.grantHash,acceptedAt:x.T0-300};
   const notice={preconnectionId:p.prepId,grantHash:connection.grantHash,
    eventHash:connection.noticesHash,sequence:x.notice.sequence,acceptedAt:x.T0-200};
   const link={preconnectionId:p.prepId,authorizationHash:grant.authorizationHash,
    sourceRevision:p.sourceRevision,clientId:connection.clientId,resource:connection.resource,projectRef:H,
    subjectHash:hashFiniteOwnerEvidence('subject',{accessRealmHash:owner.accessRealmHash,subject:owner.subject}),
    issuedAt:x.T0-700,expiresAt:Date.parse(x.authorization.expires_at)};
   const cleanup=sealFiniteOwnerCleanupScope({purpose:'afw.finite-preparation-cleanup-scope.v1',textVersion:1,textHash:finiteOwnerCleanupScopeTextHash,approvedButton:'approve',
    stageApprovalHash:H,prepId:p.prepId,sourceRevision:p.sourceRevision,issuerReservationHash:H,issuerFenceIdentityHash:H,
    sdkRootHash:H,sdkGrantHash:H,grantLinkHash:hash('GrantLink',grant),noticeLinkHash:hash('NoticeLink',notice),
    startAfterMs:240000,endAfterMs:420000,approvedAt:p.approval.approvedAt});
   await storage.put({[scopeKey]:canonical(cleanup),[prefix+'grant']:encodeFinitePreparationRecord('GrantLink',grant),
    [prefix+'notice']:encodeFinitePreparationRecord('NoticeLink',notice),
    ['connection-authorization:'+grant.authorizationHash]:encodeFinitePreparationRecord('AuthorizationLink',link)});
  }
  const plantime=x.T0;
  const plan={intentId:refs.intentId,source:{revision:p.sourceRevision},T0:plantime,N1:plantime+300000,C0:plantime+240000,C1:plantime+420000,R1:plantime+480000,
   grantHash:connection.grantHash,monitorHash:connection.noticesHash,
   resources:{actorId:this.ctx.id.toString()},deployments:{qaLive:{versionId:this.env.AFW_QA_VERSION.id}},
   selectors:{grantId:connection.grantId,subject:owner.subject,projectId:project.projectId,
    clientId:connection.clientId,resource:connection.resource,consentHash:connection.consentHash,
    expectedProjectRevision:project.revision,goal:p.goal,expiresAt:plantime+300000}};
  const parent={check:Date.now,deadline:Date.now()+5000,signal:new AbortController().signal};
  try{return await createPrivateQaFiniteLaunchPermission({ctx:this.ctx,env:this.env,control:{plan},parent})();}
  catch{return {status:'unavailable'};}
 }
 async testMode(){return (await this.ctx.storage.get('fixture:scenario')).mode;}
 async hydrationState(){return hydrations.get(this.ctx)??{reads:0,lateDenied:0};}
 async rows(){return [...await this.ctx.storage.list()].filter(([k])=>k!=='fixture:scenario');}
}
const worker={async fetch(request,env,ctx){
 const path=new URL(request.url).pathname,actor=env.AFW_INDEPENDENT_CLOSURE.get(env.AFW_INDEPENDENT_CLOSURE.idFromName('afw-own-successor-closure-v1'));
 if(path==='/init')return Response.json(await actor.initialize((await request.json()).mode));
 if(path==='/hydration')return Response.json(await actor.hydrationState());
 if(path==='/installed-source')return Response.json(await actor.observeInstalledSource((await request.json()).mode));
 if(path==='/installed-journal')return Response.json(await actor.observeInstalledJournal((await request.json()).mode));
 if(path==='/launch-permission')return Response.json(await actor.launchPermission((await request.json()).mode));
 if(path==='/rows')return Response.json(await actor.rows());
 const {T0,direct}=await request.json();if(direct)return Response.json(await actor.setupFinitePrivatePolicy(refs));
 const event={timestamp:new Date(T0+200),instanceId:native(T0).setupInstanceId,workflowName:'afw-own-qa-private-bootstrap',payload:{operation:'finite_private_policy_setup',...refs}};
 const callbacks=[];
 const scenario=await actor.testMode();
 const step={async do(name,options,fn){
  const result=await fn();callbacks.push(name);
  if(name==='finite-private-policy-origin'&&scenario==='tampered-origin')return {...result,eventTimestamp:result.eventTimestamp-1};
  return result;
 }};
 const result=await new PrivateQaBootstrap(ctx,env).run(event,step);
 return Response.json({...result,callbacks});
}};

export default worker;
