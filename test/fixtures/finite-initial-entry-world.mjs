import {QA_CLOUD_CLOSED_PINS as archivedPins} from '../../lib/mcp-qa-cloud-closed-pins.mjs';
import {createBudgetCompiler,attachBudgetEpochCapture,beginFixedBudgetOwnedAllocation,attachFixedBudgetRecoveryOwner} from './finite-budget-world.mjs';
import {extendFiniteOwnerCleanup,instrumentFiniteOwnerCleanup,instrumentCleanupConsumer} from './finite-owner-cleanup.mjs';
import {compileFirstConnectionCandidate,extendFirstConnectionPublication,firstConnectionWorkers,extendEnrollmentComponent,instrumentFirstConnection,instrumentFirstConnectionEngine} from './finite-first-connection-publication.mjs';
import {extendFiniteOwnerNoticeGet,captureNoticeBundle,instrumentFiniteNoticeGet} from './finite-owner-notice-get.mjs';
import {FINITE_PREPARATION_MONITORING_SCHEMA} from '../../lib/mcp-qa-finite-preparation-issuer-store.mjs';
import {instrumentFiniteOwnerIo,extendFiniteOwnerIo,delayFiniteOwnerIo} from './finite-owner-io-fanout.mjs';
import {extendFiniteOwnerQaSdk,finiteOwnerSdkWorkers,instrumentFiniteOwnerQaSdk,instrumentFiniteOwnerQaSdkLate} from './finite-owner-qa-sdk.mjs';
import {FINITE_PREPARATION_ISSUER_SCHEMA} from '../../lib/mcp-qa-finite-preparation-issuer-store.mjs';
import {extendFiniteOwnerPhaseContext,seedFiniteOwnerPhaseHistory} from './finite-owner-phase-context.mjs';
import {extendPreparationCleanupFixture} from './finite-preparation-cleanup-entry.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {encodeFiniteCandidateGzip} from '../../lib/mcp-qa-finite-candidate-codec.mjs';
import {readFile,mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {basename,join,resolve} from 'node:path';
import {build} from 'esbuild';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import {bootstrapWorld,qualifySyntheticBootstrapCandidate,UUID,GH,CF,qaProviderExports} from './finite-bootstrap-world.mjs';
import {initialHistoryFixture,seedInitialHistory} from './finite-initial-history-world.mjs';
import {QA_CLOUD_CLOSED_PINS as realPins} from '../../lib/mcp-qa-cloud-runtime-pins.mjs';
import {initialHash} from '../../lib/mcp-qa-finite-initial-material-records.mjs';
import {generateKeyPair,exportJWK,SignJWT} from 'jose';
import {AFW_FIXED_WORKFLOWS} from '../../lib/mcp-fixed-terminal-workflows.mjs';
import {qaClosedConfigurationHash} from '../../lib/mcp-restoration-configuration.mjs';
import {finitePublicProfileTemplate,finiteWranglerProfileTemplate} from '../../lib/mcp-qa-finite-profile.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),J=JSON.stringify;
function canaryProviderVersion(version){
 const bindings=version.bindings.map(b=>b.type==='d1'?{...b,database_id:b.id}:b).sort((a,b)=>a.name.localeCompare(b.name));
 return {...version,bindings,
  env:Object.fromEntries(bindings.map(({name,...binding})=>[name,binding]))};
}
const M='c'.repeat(40),TREE='d'.repeat(40),COMMAND=9001;
export async function initialEntryHarness(mode='normal',{negativeProfile=false,ownerCleanup=false,cleanupCheckpoint=false,budgetCompileOnly=false,budgetQualification=false}={}){
 if(budgetCompileOnly)assert((process.env.AFW_BUDGET_INSPECTION==='compile-only'||budgetQualification&&process.env.AFW_BUDGET_GROUP==='positive')&&mode==='first-connection-publication'&&ownerCleanup&&cleanupCheckpoint&&!negativeProfile,'SYN compile-only inspection route');
 if(budgetQualification)assert(mode==='first-connection-publication'&&ownerCleanup&&cleanupCheckpoint&&!negativeProfile&&!process.env.AFW_T3_MUTANT,'fixed positive budget composition');
 const budget=budgetQualification?createBudgetCompiler('QA'):null;
 const owned=budgetQualification&&!budgetCompileOnly?beginFixedBudgetOwnedAllocation():null;
 const compileInputs=new Map();
 const firstConnection=mode==='first-connection-publication',firstConnectionMutation=firstConnection?(process.env.AFW_T3_MUTANT??null):null;if(![null,'public-partial','existing-ack'].includes(firstConnectionMutation))throw Error('SYN unknown negative mutation');
 const mark=stage=>{if(firstConnection)console.info('T2 native stage',stage);};mark('harness-start');
 const enrollmentComponent=mode==='first-connection-enrollment-component';
 const pair=!budgetCompileOnly&&(firstConnection||enrollmentComponent||mode.startsWith('enrollment')||mode==='private-choice'||mode.startsWith('phase-context-sdk'))?await generateKeyPair('RS256'):null,privateKey=pair?.privateKey,jwk=pair?{...await exportJWK(pair.publicKey),kid:'enrollment-SYN',alg:'RS256'}:null;
 if(cleanupCheckpoint)assert(firstConnection&&ownerCleanup,'SYN checkpoint requires unchanged owner producer mode');
 const persist=!budgetCompileOnly&&(mode.endsWith('restart')||cleanupCheckpoint)?await mkdtemp(join(tmpdir(),'afw-entry-restart-')):null;
 if(persist)owned?.attachPersist(persist);
 const sdkProfile=mode.startsWith('phase-context-sdk')?finiteWranglerProfileTemplate('qaLive'):null;
 const base={...(firstConnection?{name:'qa-first-connection'}:{}),...(sdkProfile?{name:'qa-sdk'}:{}),...(persist?{resourcePersistencePath:persist}:{}),...(firstConnection?{kvNamespaces:{AFW_FINITE_OWNER_OAUTH_KV:'first-connection-oauth'}}:mode.startsWith('phase-context')?{kvNamespaces:{AFW_FINITE_OWNER_OAUTH_KV:'finite-sdk-shared'}}:{}),modules:true,compatibilityDate:sdkProfile?.compatibility_date??'2026-09-07',compatibilityFlags:sdkProfile?.compatibility_flags??['nodejs_compat'],ratelimits:{AFW_QA_OCCURRENCE_RATE_LIMITER:{namespace_id:'99122',simple:{limit:1000,period:60}}},bindings:{AFW_QA_VERSION:{id:UUID},AFW_MCP_CLOSURE_READ_TOKEN:'synthetic-native-reader',AFW_MCP_CLOSURE_PUBLISH_TOKEN:'synthetic-native-publisher',AFW_QA_GITHUB_READ_TOKEN:'github_pat_SYNTHETIC_AF_0123456789'},d1Databases:{RELEASE_DB:'initial-db'},durableObjects:{AFW_INDEPENDENT_CLOSURE:{className:'Initial',useSQLite:true,uniqueKey:'initial-c2a'},AFW_RELEASE_EVENTS_NODE:{className:'Node',useSQLite:true,uniqueKey:'initial-node'}}};
 const mf=budgetCompileOnly?null:new Miniflare(convertV4MiniflareOptions({...base,script:'import{DurableObject}from"cloudflare:workers";export class Initial extends DurableObject{} export class Node extends DurableObject{} export default{fetch(){return new Response(null,{status:404})}};'}));
 owned?.attachMiniflare(mf);
 let failedInitializationDisposal;
 const disposeFailedInitialization=()=>failedInitializationDisposal??=mf?.dispose();
 try{
 mark(budgetCompileOnly?'MODELED compile-only namespace DATA':'provisional-bindings-start');const b=budgetCompileOnly?null:await mf.getBindings();if(!budgetCompileOnly)mark('provisional-bindings-ready');const ns=b?.AFW_RELEASE_EVENTS_NODE,compileIds=budgetCompileOnly?{original:sha('MODELED compile-only original namespace'),candidate:sha('MODELED compile-only candidate namespace')}:null,x=initialHistoryFixture(compileIds??{original:ns.idFromName('afw-own-event-one-occurrence-v1').toString(),candidate:ns.idFromName('afw-own-event-first-successor-v1').toString()},mode);x.ids={original:x.original.containerId,candidate:compileIds?.candidate??ns.idFromName('afw-own-event-first-successor-v1').toString()};
 mark('M-compile-start');const firstCandidate=firstConnection?await compileFirstConnectionCandidate(M,TREE,{negativeProfile,budgetQualification}):null;mark('M-compile-done');
 const program=firstCandidate?.program??'SYNTHETIC actual resident candidate program',script='// SYNTHETIC B1 candidate bytes\nexport default{};',bytes=firstCandidate?.bytes??Buffer.from(script),compressed=Buffer.from(encodeFiniteCandidateGzip(bytes)),resident={purpose:'afw.finite-candidate-residency.v1',encoding:'gzip-base64.v1',sourceRevision:M,sourceTree:TREE,sourceCheck:'git-inputs-before-after-v1',programHash:sha(program),module:{name:'index.mjs',sha256:sha(bytes),bytes:bytes.length},compressedSha256:sha(compressed),compressedBytes:compressed.length,content:compressed.toString('base64')};
 const w=await bootstrapWorld({sourceRevision:M,sourceTree:TREE,modules:{qaLive:{module:{name:'index.mjs',sha256:sha('export default{};'),bytes:17,exports:[...finitePublicProfileTemplate('qaLive').exports]}}},files:{'qaLive/index.mjs':'export default{};'}});
 await qualifySyntheticBootstrapCandidate(w);
 const created=new Date(Math.floor((Date.now()-(['partial','upload-partial'].includes(mode)?40000:1000))/1000)*1000).toISOString().replace('.000Z','Z'),command={id:COMMAND,user:{id:290715446,login:'tokenizartinfo-ops',type:'User'},author_association:'OWNER',body:'/afw-qa-finite-prepare v1 '+M+' '+UUID,created_at:created,updated_at:created,issue_url:GH+'/issues/497'};w.map.set('/issues/comments/'+COMMAND,command);
 const approval=Date.now()+86400000;
 const opScript='// SYN operator closed\nexport default{};',opConfig={compatibility_date:'2026-09-07',compatibility_flags:['nodejs_compat'],main_module:'index.mjs',usage_model:'standard',containers:[],exports:{default:{type:'worker'}},bindings:[{name:'RELEASE_DB',type:'d1',id:'6a728254-1494-4039-802e-b39288a55fcc'},{name:'AFW_RELEASE_EVENTS_NODE',type:'durable_object_namespace',namespace_id:'d6fc71552de7494a863aca20365a572d',class_name:'AfwOwnEventNode'},{name:'AFW_RELEASE_OPERATOR_ENABLED',type:'plain_text',text:'false'}]},opPin={...realPins.operator,module:{name:'index.mjs',bytes:Buffer.byteLength(opScript),sha256:sha(opScript)},configurationHash:qaClosedConfigurationHash(opConfig)},opMetadata={...opConfig,id:opPin.id,urls:[],modules:[{name:'index.mjs',content_type:'application/javascript+module',content_base64:Buffer.from(opScript).toString('base64')}]};
 const f={mf,x,w,command,nowOffset:0,activations:[],restores:[],pointerMode:'baseline',alarmMode:'normal',requests:[],uploads:[],mode,pointerReads:0,tokenReads:0,publisherReads:0,baselineReads:0,held:null,release:null,commandReads:0,approval};
 owned?.attachFixture(f);
 let entry="\n import{DurableObject}from'cloudflare:workers';\n import*as workflowGate from'./lib/mcp-qa-finite-workflow-inventory.mjs';\n import*as activationWire from'./lib/mcp-qa-finite-initial-activation-wire.mjs';\n import{readPrivateQaFiniteCandidate}from'./lib/mcp-qa-finite-candidate-residency.mjs';\n import{observeFiniteOwnerRequestWork,observeFiniteOwnerStageWork}from'./lib/mcp-qa-finite-stage-work.mjs';\n import{readPrivateQaFiniteInitialOwnerSource}from'./lib/mcp-qa-finite-initial-owner-source.mjs';\n import{preparePrivateQaFiniteOwnerChoice}from'./lib/mcp-qa-finite-owner-preparation-qa.mjs';\n import{createFiniteOwnerRequestLease}from'./lib/mcp-qa-finite-owner-preparation.mjs';\n import*as historySchema from'./lib/mcp-qa-finite-initial-history-schema.mjs';\n import*as oldGuard from'./lib/mcp-qa-finite-initial-old-guard.mjs';\n import*as custodyProbe from'./lib/mcp-qa-finite-initial-custody-probe.mjs';\n import{IndependentClosure as FiniteClosure,PrivateQaBootstrap}from'./worker/independent-closure/finite.mjs';\n import{sealFiniteInitialCapsule}from'./lib/mcp-qa-finite-initial-capsule-records.mjs';\n import{initialCanonical,hashFiniteInitialMaterialRecord}from'./lib/mcp-qa-finite-initial-material-records.mjs';\n import{initialInstanceId}from'./lib/mcp-qa-finite-initial-material-records.mjs';\n import{sealFiniteInitialCleanupRecord as seal,encodeFiniteInitialCleanupRecord as enc}from'./lib/mcp-qa-finite-initial-cleanup-records.mjs';\n const P='afw.finite-initial-cleanup.v1:';\n const KEY='afw.finite-initial-preparation.v1:entry';\n export class Node extends DurableObject{}\n export class Initial extends FiniteClosure{\n async seed(rows){for(const[k,v]of rows)await this.ctx.storage.put(k,v);await this.ctx.storage.sync();}\n async snapshot(){return[...await this.ctx.storage.list()];}\n async mutateCleanup(key,mode){const k=P+key;if(mode==='delete')await this.ctx.storage.delete(k);else{const kinds={'activation-completion':'ActivationCompletion','restore-ack':'RestoreAck',receipt:'Receipt'},fields={'activation-completion':'ackHash','restore-ack':'sendHash',receipt:'restoreAckHash'},r=JSON.parse(await this.ctx.storage.get(k));delete r.purpose;delete r.recordHash;r[fields[key]]='a'.repeat(64);await this.ctx.storage.put(k,enc(kinds[key],seal(kinds[key],r)));}await this.ctx.storage.sync();}\n async capsuleFacts(){const s=this.ctx.storage,read=async k=>JSON.parse(await s.get(k)),prefix='afw.finite-initial-preparation.v1:',entry=await read(KEY),selector=await read(prefix+'selector');return {entry,claim:await read(prefix+'once'),selector,materialAck:await read(prefix+'ack'),material:await read(prefix+'material:'+selector.materialHash),plan:await read(P+'plan'),state:await read(P+'state'),arm:await read(P+'arm-ack'),send:await read(P+'activation-send'),activationAck:await read(P+'activation-ack'),completion:await read(P+'activation-completion'),recordedAt:Date.now()};}\n async probeCapsuleFacts(input){try{return{ok:true,capsule:sealFiniteInitialCapsule(input)};}catch{return{ok:false};}}\n async seedFutureActivation(kind='complete'){\n  // SYN FUTURE INPUT: production forward activation producer is deliberately ABSENT.\n  const p=JSON.parse(await this.ctx.storage.get(P+'plan')),annotation='afw-finite-initial-activate-'+p.recordHash,body=JSON.stringify({strategy:'percentage',versions:[{version_id:p.candidateVersionId,percentage:100}],annotations:{'workers/message':annotation}});\n  const arm=JSON.parse(await this.ctx.storage.get(P+'arm-ack')),issuedAt=kind==='pre-arm'?arm.acknowledgedAt-1:arm.acknowledgedAt,deadline=Math.min(p.forwardDeadline,issuedAt+5000);if(issuedAt<p.I0||deadline-issuedAt<4)throw Error('SYN forward deadline insufficient');const send=seal('ActivationSend',{planHash:p.recordHash,entryHash:p.entryHash,materialHash:p.materialHash,candidateVersionId:p.candidateVersionId,bodyHash:await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body)).then(b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')),annotation,issuedAt,deadline});\n  await this.ctx.storage.put(P+'activation-send',enc('ActivationSend',send));if(kind==='send')return;\n  const ack=seal('ActivationAck',{planHash:p.recordHash,sendHash:send.recordHash,deploymentId:'66666666-6666-4666-8666-666666666666',acknowledgedAt:issuedAt+1});\n  await this.ctx.storage.put(P+'activation-ack',enc('ActivationAck',ack));if(kind==='ack')return;\n  const completion=seal('ActivationCompletion',{planHash:p.recordHash,sendHash:send.recordHash,ackHash:ack.recordHash,candidateVersionId:p.candidateVersionId,deploymentId:ack.deploymentId,settledAt:issuedAt+2,observedAt:issuedAt+3});\n  await this.ctx.storage.put(P+'activation-completion',enc('ActivationCompletion',completion));await this.ctx.storage.sync();\n }\n async probeActivationWire(metadata,mode='normal'){\n  try{\n   const plan=JSON.parse(await this.ctx.storage.get(P+'plan')),arm=JSON.parse(await this.ctx.storage.get(P+'arm-ack')),entry=JSON.parse(await this.ctx.storage.get(KEY));\n   if(mode==='arm')arm.alarmAt++;\n   const issuedAt=arm.acknowledgedAt-(mode==='issued-before-arm'?1:0),deadline=mode==='deadline-too-long'?issuedAt+5001:Math.min(plan.forwardDeadline,issuedAt+5000),wire=activationWire.prepareFiniteInitialActivationWire({plan,arm,entry,issuedAt,deadline});\n   const result={id:'66666666-6666-4666-8666-666666666666',...JSON.parse(wire.body)};\n   if(mode==='wrong-version')result.versions[0].version_id=plan.baselineVersionId;\n   if(mode==='wrong-annotation')result.annotations['workers/message']='SYN invalid';\n   const ack=activationWire.qualifyFiniteInitialActivationAck({plan,send:wire.send,result,acknowledgedAt:mode==='ack-after-deadline'?deadline:issuedAt+1});\n   if(mode==='wrong-deployment')result.id='77777777-7777-4777-8777-777777777777';\n   if(mode==='wrong-module')metadata.modules[0].content_base64='AAAA';\n   let candidateBytes=readPrivateQaFiniteCandidate().bytes;\n   if(mode==='coherent-wrong-module'){candidateBytes=new TextEncoder().encode('SYN coherently altered module');metadata.modules[0].content_base64=Buffer.from(candidateBytes).toString('base64');}\n   if(mode==='same-size-wrong-module'){candidateBytes=candidateBytes.slice();candidateBytes[0]^=1;metadata.modules[0].content_base64=Buffer.from(candidateBytes).toString('base64');}\n   const completion=activationWire.qualifyFiniteInitialActivationCompletion({plan,send:wire.send,ack,pointer:result,confirmedPointer:structuredClone(result),metadata,bytes:candidateBytes,settledAt:issuedAt+2,observedAt:mode==='observation-after-deadline'?deadline:issuedAt+3});\n   return{status:'proposal_only',wire,ack,completion};\n  }catch{return{status:'rejected'};}\n }\n\n async ownerSourceRead(delta=400000,mode='normal',preconnectionId=null,token=null){\n  const s=this.ctx.storage,raw=JSON.parse(await s.get('afw.finite-initial-preparation.v1:capsule')),now=Date.now,get=s.get,list=s.list,alarm=s.getAlarm,put=s.put,transaction=s.transaction,sync=s.sync,fetcher=globalThis.fetch,version=this.env.AFW_QA_VERSION,node=this.env.AFW_RELEASE_EVENTS_NODE,db=this.env.RELEASE_DB,withSession=db.withSession;let offset=raw.I0+delta-now(),reads=0,capsuleReads=0;\n  Date.now=()=>now()+offset;\n  const requestAbort=new AbortController(),request=new Request('https://delegated-canary.agentfriendlyweb.dev/connections/finite-prepare',{signal:requestAbort.signal,headers:token?{'Cf-Access-Jwt-Assertion':token}:{}}),entry=createFiniteOwnerRequestLease(request);\n  if(mode==='request-budget')offset+=29900;this.ownerEffects=0;\n  const noWrite=()=>{this.ownerEffects++;throw Error('SYN owner reader attempted a write');};if(mode!=='private-choice'){s.put=noWrite;s.transaction=noWrite;s.sync=noWrite;}\n  if(['held-fetch','held-body','held-cancel'].includes(mode)){const owner=this;globalThis.fetch=(...args)=>Reflect.apply(fetcher,globalThis,args).then(async response=>{\n   if(mode==='held-fetch')return new Promise(resolve=>{owner.releaseHeld=()=>resolve(response);});\n   await response.body.cancel();\n   if(mode==='held-cancel')return new Response(new ReadableStream({cancel(){return new Promise(resolve=>{owner.releaseCancel=resolve;});}}),{status:401,headers:response.headers});\n   let pulled=false;return new Response(new ReadableStream({pull(controller){if(pulled)return;pulled=true;return new Promise(resolve=>{owner.releaseRead=()=>{controller.enqueue(new Uint8Array([123]));resolve();};});},cancel(){return new Promise(resolve=>{owner.releaseCancel=resolve;});}}),{headers:response.headers});\n  });}\n  s.get=async(...a)=>{const v=await Reflect.apply(get,s,a);reads++;const key=typeof a[0]==='string'?a[0]:'';if(key.endsWith(':capsule'))capsuleReads++;\n   if(['held-read','request-budget','nested-request-held-read'].includes(mode)&&reads===1)return new Promise(resolve=>{this.releaseHeld=()=>resolve(v);});\n   if(mode==='holder-drift'&&reads===1)this.env.AFW_RELEASE_EVENTS_NODE={};\n   if(mode==='backward'&&reads===1)offset-=100;\n   if(mode==='parent-deadline'&&reads===1)offset+=30001;\n   if(mode==='aborted'&&reads===1)entry.finish();if(mode==='request-abort'&&reads===1)requestAbort.abort();\n   if(mode==='missing'&&key.endsWith(':capsule'))return undefined;\n   if(mode==='malformed'&&key.endsWith(':capsule'))return v+' ';\n   if(mode==='hash'&&key.endsWith(':capsule')){const x=JSON.parse(v);x.bindingsHash='f'.repeat(64);return initialCanonical(x);}\n   if(mode==='material'&&key.includes(':material:'))return v+' ';\n   if(mode.startsWith('anchor-')&&key.endsWith(':'+mode.slice(7)))return v+' ';\n   if(mode==='changed-anchor'&&capsuleReads>1&&key.endsWith(':capsule'))return v+' ';\n   return v;\n  };\n  s.getAlarm=(...a)=>mode==='alarm'?Promise.resolve(raw.C0+1):Reflect.apply(alarm,s,a);\n  s.list=(...a)=>Reflect.apply(list,s,a).then(rows=>{if(mode.startsWith('anchor-')&&rows.has(P+mode.slice(7)))rows.set(P+mode.slice(7),rows.get(P+mode.slice(7))+' ');if(mode==='transition'&&a[0]?.prefix===P)rows.set(P+'restore-send','SYN transition');if(mode==='head'&&a[0]?.prefix==='afw.qa-finite-trial.v1:')rows.set('afw.qa-finite-trial.v1:head','SYN head');if(mode==='publication'&&a[0]?.prefix==='afw.finite-policy-effect.v1:')rows.set(a[0].prefix+'writer-head','SYN publication');return rows;});\n  if(mode==='wrong-version')this.env.AFW_QA_VERSION={id:'99999999-9999-4999-8999-999999999999'};\n  const ctx=mode==='wrong-actor'?{storage:s,id:this.env.AFW_INDEPENDENT_CLOSURE.idFromName('SYN-wrong')}:this.ctx;\n  const restore=()=>{Date.now=now;s.get=get;s.list=list;s.getAlarm=alarm;s.put=put;s.transaction=transaction;s.sync=sync;globalThis.fetch=fetcher;this.env.AFW_QA_VERSION=version;this.env.AFW_RELEASE_EVENTS_NODE=node;db.withSession=withSession;};\n  this.ownerRestore=restore;\n  try{if(mode==='private-choice')return await observeFiniteOwnerRequestWork({ctx,env:this.env,originalLease:entry.lease},()=>preparePrivateQaFiniteOwnerChoice({ctx,env:this.env,request},entry.lease));if(mode.startsWith('nested-request'))return await observeFiniteOwnerRequestWork({ctx,env:this.env,originalLease:entry.lease},()=>readPrivateQaFiniteInitialOwnerSource({ctx,env:this.env,parent:entry.lease,preconnectionId}));if(mode==='untrusted-parent')return await readPrivateQaFiniteInitialOwnerSource({ctx,env:this.env,parent:{signal:entry.lease.signal,assertCurrent:()=>{}},preconnectionId});return await readPrivateQaFiniteInitialOwnerSource({ctx,env:this.env,parent:entry.lease,preconnectionId});}\n  catch{return{status:'unavailable'};}finally{entry.finish();restore();}\n }\n\n async ownerEffectCount(){return this.ownerEffects??0;}\n async preEntryCustody(mode='normal'){const ctx=mode==='wrong-actor'?{storage:this.ctx.storage,id:this.env.AFW_INDEPENDENT_CLOSURE.idFromName('wrong-actor')}:this.ctx;return await custodyProbe.readFinitePreEntryCustody({ctx,env:this.env});}\n async probeStageAvailability(){const controller=new AbortController(),lease=Object.freeze({signal:controller.signal,assertCurrent:()=>{}}),admission=Object.freeze({lease});try{await observeFiniteOwnerStageWork({ctx:this.ctx,env:this.env,admission,originalLease:lease},async()=>true);return{available:true};}catch{return{available:false};}finally{controller.abort();}}\n async probeNativeCustody(mode='normal'){const controller=new AbortController(),lease=Object.freeze({signal:controller.signal,assertCurrent:()=>{if(mode==='expired')throw Error('SYN parent expired');}}),admission=Object.freeze({lease});try{if(mode==='aborted')controller.abort();if(mode==='unscoped')return await custodyProbe.readFiniteNativeCustodyProbe({ctx:this.ctx,env:this.env},lease);return await observeFiniteOwnerStageWork({ctx:this.ctx,env:this.env,admission,originalLease:lease},()=>custodyProbe.readFiniteNativeCustodyProbe({ctx:this.ctx,env:this.env},lease));}catch{return{status:'unavailable'};}finally{controller.abort();}}\n async probeOldGuard(mode='normal'){const clock=Date.now,began=clock();if(mode==='archived')Date.now=()=>Date.parse('2026-11-30T14:00:00Z')+clock()-began;try{const controller=new AbortController();if(mode==='aborted')controller.abort();return await oldGuard.readFiniteInitialOldGuard({env:this.env},{signal:controller.signal,assertCurrent:()=>{if(mode==='expired')throw Error('SYN parent expired');}});}catch{return{status:'unavailable'};}finally{if(mode==='archived')Date.now=clock;}}\n async probeHistorySchema(mode='normal'){try{const controller=new AbortController();if(mode==='aborted')controller.abort();return await historySchema.readFiniteInitialHistorySchema({env:this.env},{signal:controller.signal,assertCurrent:()=>{if(mode==='expired')throw Error('SYN parent expired');}});}catch{return{status:'unavailable'};}}\n async probeInitialInventory(){try{const raw=await this.ctx.storage.get(KEY),entry=JSON.parse(raw),read=async(path,query)=>{const url='https://api.cloudflare.com/client/v4/accounts/85d0d5dadac3341a564f22ce885e9eec'+path+(query?'?'+new URLSearchParams(query):''),r=await fetch(url,{headers:{Authorization:'Bearer '+this.env.AFW_MCP_CLOSURE_READ_TOKEN}}),v=await r.json();return{value:v.result,info:v.result_info};};return await workflowGate.readFiniteInitialAfwWorkflows({read,assertCurrent:()=>{},entry});}catch{return{status:'unavailable'};}}\n async initialAlarmAt(at){const original=Date.now,offset=at-original(),db=this.env.RELEASE_DB,withSession=db.withSession;\n  // SYN time advance: keep native D1 query and data, shift only its SQL clock to match worker clock.\n  db.withSession=(...args)=>{const session=Reflect.apply(withSession,db,args),prepare=session.prepare;session.prepare=sql=>Reflect.apply(prepare,session,[sql.replace(' AS INTEGER) dbNow',' AS INTEGER)+'+offset+' dbNow')]);return session;};\n  Date.now=()=>original()+offset;try{return await this.alarm();}finally{Date.now=original;db.withSession=withSession;}}\n async alarmInfo(){return this.ctx.storage.getAlarm();}\n async initialAlarm(){return this.alarm();}\n async nominalAlarmData(){const r=await this.alarm();return {state:await r?.state};}\n async installAlarm(at){return this.ctx.storage.setAlarm(at);}\n async configure(mode){\n  this.localBodyCancelled=false;const actualFetch=globalThis.fetch;\n  if(mode==='late-body-observe'){const owner=this;globalThis.fetch=(...args)=>Reflect.apply(actualFetch,globalThis,args).then(response=>{if(!String(args[0]).includes('/instances-v2?state=active'))return response;response.body?.cancel().catch(()=>{});return new Response(new ReadableStream({cancel(){owner.localBodyCancelled=true;}}),{headers:response.headers,status:response.status});});}\n  if(mode==='late-activation-cancel'){const owner=this;globalThis.fetch=(...args)=>Reflect.apply(actualFetch,globalThis,args).then(response=>{if(!String(args[0]).endsWith('/workers/scripts/agent-friendly-web-delegated-canary/deployments')||args[1]?.method!=='POST')return response;response.body?.cancel().catch(()=>{});return new Response(new ReadableStream({cancel(){return new Promise(resolve=>{owner.releaseCancel=resolve;});}}),{headers:response.headers,status:response.status});});}\n  if(mode==='late-activation-read'){const owner=this;globalThis.fetch=(...args)=>Reflect.apply(actualFetch,globalThis,args).then(response=>{if(!String(args[0]).endsWith('/workers/scripts/agent-friendly-web-delegated-canary/deployments')||args[1]?.method!=='POST')return response;response.body?.cancel().catch(()=>{});let requested=false;return new Response(new ReadableStream({pull(controller){if(requested)return;requested=true;return new Promise(resolve=>{owner.releaseRead=()=>{controller.enqueue(new Uint8Array([123]));resolve();};});},cancel(){return new Promise(resolve=>{owner.releaseCancel=resolve;});}}),{headers:response.headers,status:response.status});});}\n  this.fault=mode;this.transactions=0;this.syncs=0;this.callbacks=0;this.uploadStage=null;this.uploadTransactions=0;this.cleanupStage=null;this.activationStage=null;this.capsuleStage=false;this.capsuleTransactions=0;\n  const s=this.ctx.storage,nt=s.transaction,ns=s.sync,ng=s.get,db=this.env.RELEASE_DB,node=this.env.AFW_RELEASE_EVENTS_NODE,dbSession=db.withSession,nodeString=node.idFromString,nodeGet=node.get,publisher=this.env.AFW_MCP_CLOSURE_PUBLISH_TOKEN,nga=s.getAlarm,nlist=s.list;\n  this.restore=()=>{globalThis.fetch=actualFetch;s.transaction=nt;s.sync=ns;s.get=ng;s.getAlarm=nga;s.list=nlist;this.env.RELEASE_DB=db;this.env.AFW_RELEASE_EVENTS_NODE=node;db.withSession=dbSession;node.idFromString=nodeString;node.get=nodeGet;this.env.AFW_MCP_CLOSURE_PUBLISH_TOKEN=publisher;};\n  let closureReads=0;\n  s.transaction=(fn,...args)=>{\n   const n=++this.transactions;\n   if(n===1&&mode==='changed-db-with-session')db.withSession=(...args)=>Reflect.apply(dbSession,db,args);\n   if(n===1&&mode==='changed-node-id-from-string')node.idFromString=(...args)=>Reflect.apply(nodeString,node,args);\n   if(mode==='never-commit'&&n===1)return Promise.reject(Error('SYN precommit failure'));\n   if(mode==='callback-retry'&&n===1)return(async()=>{\n    let candidate;\n    await Reflect.apply(nt,s,[async tx=>{this.callbacks++;await fn(tx);candidate=await tx.get(KEY);tx.rollback();}]);\n    await s.put(KEY,candidate);await Reflect.apply(ns,s,[]);\n    return Reflect.apply(nt,s,[async tx=>{this.callbacks++;return fn(tx);}]);\n   })();\n   let stage,sendPair,arm=false,armRows=[],activationStage,capsuleWrite=false;\n   const capsuleTx=this.activationStage==='completion';if(capsuleTx)this.capsuleTransactions++;\n   const wrapped=async tx=>{\n    const actual=await fn({get:async(...a)=>{\n     const value=await tx.get(...a);\n     if(capsuleTx){\n      const k=a[0],prefix='afw.finite-initial-preparation.v1:',aliases={entry:KEY,claim:prefix+'once',selector:prefix+'selector',materialAck:prefix+'ack',material:k.startsWith(prefix+'material:')?k:null,plan:P+'plan',state:P+'state',arm:P+'arm-ack',send:P+'activation-send',activationAck:P+'activation-ack',completion:P+'activation-completion',head:'afw.qa-finite-trial.v1:head'};\n      if(mode.startsWith('capsule-missing-')&&k===aliases[mode.slice(16)])return undefined;\n      if(mode.startsWith('capsule-mismatch-')&&k===aliases[mode.slice(17)])return value+' ';\n      if(mode==='capsule-coherent-ack'&&k===prefix+'ack'){const v=JSON.parse(value);v.acknowledgedAt++;return initialCanonical(v);}\n      if(mode==='capsule-coherent-claim'&&k===prefix+'once'){const v=JSON.parse(value);v.deadline--;v.claimHash=hashFiniteInitialMaterialRecord('InitialClaim',v);return initialCanonical(v);}\n      if(mode==='capsule-finite-head'&&k===aliases.head)return {intentId:'SYN conflict'};\n     }\n     return value;\n    },getAlarm:(...a)=>tx.getAlarm(...a),list:async(...a)=>{const rows=await tx.list(...a);if(mode==='late-initial-journal'&&a[0]?.prefix===P&&rows.size===3&&rows.has(P+'arm-ack')&&++closureReads===2){rows.set(P+'activation-send','SYN conflict');}return rows;},setAlarm:mode==='cleanup-missing-tx-alarm'?undefined:(...a)=>tx.setAlarm(...a),deleteAlarm:(...a)=>tx.deleteAlarm(...a),put:async(k,v)=>{\n     if(k==='afw.finite-initial-preparation.v1:capsule')capsuleWrite=true;\n     if(k===P+'plan'||k===P+'state'){arm=true;armRows.push([k,v]);}\n     if(k.startsWith(P+'activation-'))activationStage=k.slice((P+'activation-').length);\n     if(k.startsWith('afw.finite-initial-upload.v1:')){stage=k.split(':').at(-1);if(stage==='send'){sendPair=[k,v];this.uploadTransactions++;if(mode==='upload-publisher-drift')this.env.AFW_MCP_CLOSURE_PUBLISH_TOKEN='changed-synthetic-publisher';}}\n     return tx.put(k,v);\n    }});\n    if(arm&&mode==='cleanup-callback-retry')tx.rollback();\n    if(arm&&mode==='cleanup-never-commit'){tx.rollback();throw Error('SYN cleanup precommit');}\n    if(stage==='send'&&mode==='upload-callback-retry')tx.rollback();\n    if(stage==='send'&&mode==='upload-never-commit'){tx.rollback();throw Error('SYN upload precommit rejected');}\n    return actual;\n   };\n   const actual=Reflect.apply(nt,s,[mode.startsWith('upload-')||mode.startsWith('cleanup-')||mode.startsWith('activation-storage-')||mode.startsWith('capsule-')||['late-initial-journal','preexisting-send'].includes(mode)?wrapped:fn,...args]).then(v=>{this.uploadStage=stage??this.uploadStage;if(arm)this.cleanupStage='plan';if(activationStage)this.activationStage=activationStage;if(capsuleWrite)this.capsuleStage=true;return v;});\n   if(mode==='capsule-held-transaction')return actual.then(v=>capsuleWrite?new Promise(resolve=>{this.releaseHeld=()=>resolve(v);}):v);\n   if(mode==='capsule-return-lost'||mode==='capsule-completion-return-lost')return actual.then(v=>{if(capsuleWrite||mode==='capsule-completion-return-lost'&&activationStage==='completion')throw Error('SYN journal transaction return lost');return v;});\n   if(mode==='activation-storage-return-lost')return actual.then(v=>{if(activationStage==='send')throw Error('SYN committed SEND return lost');return v;});\n   if(mode.startsWith('cleanup-'))return actual.then(async v=>{\n    if(arm&&mode==='cleanup-callback-retry'){for(const row of armRows)await s.put(...row);const p=JSON.parse(armRows.find(([k])=>k===P+'plan')[1]);await s.setAlarm(p.C0);await Reflect.apply(ns,s,[]);return Reflect.apply(nt,s,[fn]);}\n    if(arm&&mode==='cleanup-final-return-lost'){await Reflect.apply(ns,s,[]);throw Error('SYN final cleanup transaction return lost');}\n    return v;\n   });\n   if(mode.startsWith('upload-'))return actual.then(async v=>{\n    if(stage==='send'&&mode==='upload-callback-retry'){await s.put(...sendPair);await Reflect.apply(ns,s,[]);return Reflect.apply(nt,s,[fn]);}\n    if(stage==='send'&&mode==='upload-lost-send-ack'){await Reflect.apply(ns,s,[]);throw Error('SYN upload committed ACK lost');}\n    if(stage==='send'&&mode==='upload-held-send')return new Promise(resolve=>{this.releaseHeld=()=>resolve(v);});\n    return v;\n   });\n   if(mode==='lost-ack'&&n===1)return actual.then(async()=>{await Reflect.apply(ns,s,[]);throw Error('SYN committed ACK lost');});\n   if(mode==='changed-sync'&&n===1)return actual.then(v=>{s.sync=()=>Promise.resolve();return v;});\n   if(mode==='held-transaction'&&n===1)return actual.then(v=>new Promise(resolve=>{this.releaseHeld=()=>resolve(v);}));\n   return actual;\n  };\n  s.sync=(...args)=>{\n   const n=++this.syncs,actual=Reflect.apply(ns,s,args);\n   if(mode==='capsule-sync-lost'&&this.capsuleStage||mode==='capsule-completion-sync-lost'&&this.activationStage==='completion')return actual.then(()=>{throw Error('SYN capsule sync lost');});\n   if(mode==='capsule-held-sync'&&this.capsuleStage)return actual.then(()=>new Promise(resolve=>{this.releaseHeld=resolve;}));\n   if(mode==='capsule-holder-drift'&&this.capsuleStage)return actual.then(()=>{this.env.AFW_MCP_CLOSURE_PUBLISH_TOKEN='changed-synthetic-publisher';});\n   if(mode==='capsule-expired-completion'&&this.activationStage==='completion')return actual.then(()=>new Promise(resolve=>{this.releaseHeld=resolve;}));\n   if(mode==='activation-storage-sync-lost'&&this.activationStage==='send')return actual.then(()=>{throw Error('SYN SEND sync lost');});\n   if(mode==='cleanup-reject-sync'&&this.cleanupStage==='plan')return actual.then(()=>{throw Error('SYN cleanup sync lost');});\n   if(mode==='cleanup-hold-sync'&&this.cleanupStage==='plan')return actual.then(()=>new Promise(resolve=>{this.releaseHeld=resolve;}));\n   if(mode==='cleanup-nominal-conflict'&&this.uploadStage==='receipt')return actual.then(()=>s.put('afw.qa-finite-trial.v1:head',{intentId:'SYN conflict'}));\n   if(mode==='cleanup-publisher-drift'&&this.cleanupStage==='plan')return actual.then(()=>{this.env.AFW_MCP_CLOSURE_PUBLISH_TOKEN='changed-synthetic-publisher';});\n\n   if(mode==='upload-reject-sync'&&this.uploadStage==='send')return actual.then(()=>{throw Error('SYN upload sync ACK lost');});\n   if(mode==='upload-hold-sync'&&this.uploadStage==='send'||mode==='upload-hold-ack-sync'&&this.uploadStage==='ack')return actual.then(()=>new Promise(resolve=>{this.releaseHeld=resolve;}));\n   if(['upload-chunk-tamper','upload-config-tamper'].includes(mode)&&n===3)return actual.then(async()=>{for(const[k,v]of await s.list()){if(mode==='upload-chunk-tamper'?k.includes(':chunk:'):k.endsWith(':backup')){const x=JSON.parse(v);if(mode==='upload-chunk-tamper')x.content='AAAA';else x.rawConfiguration.usage_model='changed';await s.put(k,JSON.stringify(x));break;}}});\n\n   if(mode==='reject-sync'&&n===1||mode==='post-reject-sync'&&n===2)return actual.then(()=>{throw Error('SYN sync ACK lost');});\n   if(mode==='hold-sync'&&n===1||mode==='post-hold-sync'&&n===2)return actual.then(()=>new Promise(resolve=>{this.releaseHeld=resolve;}));\n   return actual;\n  };\n  if(mode.startsWith('capsule-'))s.get=async(...a)=>{\n   const value=await Reflect.apply(ng,s,a),key=a[0];\n   if(key==='afw.finite-initial-preparation.v1:capsule'&&value!==undefined){\n    if(mode==='capsule-readback-lost')throw Error('SYN capsule readback lost');\n    if(mode==='capsule-held-readback')return new Promise(resolve=>{this.releaseHeld=()=>resolve(value);});\n   }\n   if(mode==='capsule-completion-readback-lost'&&key===P+'activation-completion'&&value!==undefined)throw Error('SYN completion readback lost');\n   return value;\n  };\n  if(mode==='upload-readback-tamper')s.get=async(...a)=>{const value=await Reflect.apply(ng,s,a);return a[0].startsWith('afw.finite-initial-upload.v1:')&&a[0].endsWith(':send')&&value!==undefined?value+' ':value;};\n  if(mode==='gate-retention'){\n   db.withSession=(...args)=>{\n    const session=Reflect.apply(dbSession,db,args),prepare=session.prepare;\n    session.prepare=(sql,...more)=>{\n     const statement=Reflect.apply(prepare,session,[sql,...more]);\n     if(sql.includes('FROM sqlite_schema')){\n      const all=statement.all;\n      statement.all=(...params)=>Reflect.apply(all,statement,params).then(value=>new Promise(resolve=>{this.releaseHeld=()=>resolve(value);}));\n     }\n     return statement;\n    };\n    return session;\n   };\n  }\n  if(mode==='missing-get-alarm')s.getAlarm=undefined;\n  // Late journal corruption targets the second independent tx.list snapshot.\n  if(mode==='preexisting-send')s.list=(...args)=>Reflect.apply(nlist,s,args).then(async rows=>{if(args[0]?.prefix===P&&rows.size===0){await s.put(P+'activation-send','SYN conflict');rows.set(P+'activation-send','SYN conflict');}return rows;});\n  if(mode==='missing-list')s.list=undefined;\n  if(mode==='cleanup-alarm-ack-lost')s.getAlarm=(...a)=>this.cleanupStage==='plan'?Promise.reject(Error('SYN native alarm ACK lost')):Reflect.apply(nga,s,a);\n  if(mode==='missing-publisher')this.env.AFW_MCP_CLOSURE_PUBLISH_TOKEN=undefined;\n  if(mode==='invalid-publisher')this.env.AFW_MCP_CLOSURE_PUBLISH_TOKEN='bad token';\n  if(mode==='missing-sync')s.sync=undefined;\n  if(mode==='missing-db')this.env.RELEASE_DB=undefined;\n  if(mode==='missing-node')this.env.AFW_RELEASE_EVENTS_NODE=undefined;\n  if(mode==='missing-db-with-session')db.withSession=undefined;\n  if(mode==='noncallable-db-with-session')db.withSession=0;\n  if(mode==='missing-node-id-from-string')node.idFromString=undefined;\n  if(mode==='noncallable-node-id-from-string')node.idFromString=0;\n  if(mode==='no-canary-get')node.get=()=>{throw Error('SYN unexpected canary actor access');};\n }\n async invoke(refs){return typeof this.prepareFiniteInitialMaterial==='function'?this.prepareFiniteInitialMaterial(refs):{status:'admin_pending',mayRetry:false,operationalReadiness:false};}\n async release(){this.releaseHeld?.();this.releaseHeld=null;}\n async releaseBodyCancel(){this.releaseCancel?.();this.releaseCancel=null;}\n async releaseBodyRead(){this.releaseRead?.();this.releaseRead=null;}\n async stats(){return{transactions:this.transactions,capsuleTransactions:this.capsuleTransactions,capsuleStage:this.capsuleStage,syncs:this.syncs,callbacks:this.callbacks,uploadTransactions:this.uploadTransactions,uploadStage:this.uploadStage,held:typeof this.releaseHeld==='function',bodyCancelled:this.localBodyCancelled===true,cancelHeld:typeof this.releaseCancel==='function',readHeld:typeof this.releaseRead==='function'};}\n async restoreMethods(){this.releaseHeld?.();this.releaseRead?.();this.releaseCancel?.();this.restore?.();}\n\n }export default{async fetch(request,env){const refs=await request.json();\n  const event={payload:{operation:'finite_initial_preparation',commandId:refs.commandId,sourceRevision:refs.sourceRevision,qaVersionId:refs.qaVersionId,...refs.payloadExtras},timestamp:new Date(refs.createdAt),instanceId:refs.initialInstanceId,workflowName:refs.workflowName};\n  // Explicit SYN event/step delivery; actual production Workflow class/run and DO RPC.\n  let config;const step={do:async(name,options,fn)=>{config={name,options};return fn();}};\n  const result=await PrivateQaBootstrap.prototype.run.call({env:env},event,step);return Response.json({result,config});}};\n";
 if(mode==='native-rpc-step'){
  const fetchMarker=" }export default{async fetch(request,env){const refs=await request.json();";
  const stepMarker="  let config;const step={do:async(name,options,fn)=>{config={name,options};return fn();}};\n  const result=await PrivateQaBootstrap.prototype.run.call({env:env},event,step);return Response.json({result,config});";
  assert.equal(entry.split(fetchMarker).length,2);
  assert.equal(entry.split(stepMarker).length,2);
  entry=entry.replace("import{DurableObject}from'cloudflare:workers';","import{DurableObject,RpcTarget,WorkerEntrypoint}from'cloudflare:workers';")
   .replace(fetchMarker," }\n class WorkflowStepFixture extends RpcTarget{async do(name,options,fn){return fn();}}\n export class WorkflowStepFixtureService extends WorkerEntrypoint{create(){return new WorkflowStepFixture();}}\n export default{async fetch(request,env,ctx){const refs=await request.json();")
   .replace(stepMarker,"  const step=await ctx.exports.WorkflowStepFixtureService.create();\n  try{const stepMethodStable=step.do===step.do;const result=await PrivateQaBootstrap.prototype.run.call({env},event,step);return Response.json({result,stepMethodStable});}finally{step[Symbol.dispose]?.();}");
 }
 if(mode.startsWith('enrollment')||enrollmentComponent)entry=extendPreparationCleanupFixture(entry);
 if(firstConnection)entry=extendFirstConnectionPublication(entry);
 if(ownerCleanup){assert(firstConnection);entry=extendFiniteOwnerCleanup(entry);}
 if(enrollmentComponent)entry=extendEnrollmentComponent(entry,await readFile('lib/mcp-qa-finite-preparation-enrollment-writer.mjs','utf8').then(()=>true,()=>false));
 if(mode.startsWith('phase-context'))entry=extendFiniteOwnerPhaseContext(entry);
 if(mode.startsWith('phase-context-sdk'))entry=extendFiniteOwnerQaSdk(entry,{observed:mode.startsWith('phase-context-sdk-observed'),noticeGet:mode==='phase-context-sdk-token-notice-get'});
 if(mode==='phase-context-sdk-io'||mode==='phase-context-sdk-token-notice-get')entry=extendFiniteOwnerIo(entry);
 if(mode==='phase-context-sdk-token-notice-get')entry=extendFiniteOwnerNoticeGet(entry);
 let product;try{product=await readFile('lib/mcp-qa-finite-initial-material.mjs','utf8');}catch{product='export function createPrivateQaFiniteInitialMaterial(){return{collect:async()=>({status:"admin_pending"}),assertCurrent(){throw Error("missing original factual producer");}};}';}
 const approvalDecl="Date.parse('2026-11-03T02:59:00Z')";
 const sources=new Map();
 for(const name of ['initial-entry','initial-cleanup','bootstrap-native']){
  const file='mcp-qa-finite-'+name+'.mjs';
  sources.set(file,await readFile('lib/'+file,'utf8'));
 }
 const custody=await readFile('lib/mcp-qa-finite-initial-custody-profile.mjs','utf8');
 assert.equal(custody.split(approvalDecl).length,2);
 const syntheticCustody=custody.replace(approvalDecl,String(approval)).replace(/const approvedRenewals=Object\.freeze\([^\n]*\);/,'const approvedRenewals=Object.freeze([]);');
 if(firstConnection||mode.startsWith('phase-context-sdk-observed')){
  // Test-only original error frames; no return/guard/authority replacement.
  const frames=String.raw`console.info('T2 original upstream error',JSON.stringify({name:error?.name,status:error?.status??null,frames:String(error?.stack??'').split('\n').filter(line=>/^\s+at\s/.test(line)).slice(0,5)}));`;
  const instrument=source=>source.replaceAll('catch{return pending();}',()=>firstConnection?'catch(error){'+frames+'return pending();}':"catch(error){console.info('D02 initial failure frames',String(error?.stack??'').split('\\n').slice(1,5).join(' | '));if(/^Finite historical source unavailable:(input|custody|http|metadata|historical_slots|legacy|history|coherence|deadline)$/.test(error?.message??''))console.info('D02 historical gate',error.message);return pending();}").replaceAll('catch{fail();}',()=>firstConnection?'catch(error){'+frames+'fail();}':'catch{fail();}');
  product=instrument(product);
  sources.set('mcp-qa-finite-initial-entry.mjs',instrument(sources.get('mcp-qa-finite-initial-entry.mjs')));
  if(firstConnection){
   sources.set('mcp-qa-finite-bootstrap-native.mjs',instrument(sources.get('mcp-qa-finite-bootstrap-native.mjs')));
   let lease=await readFile('lib/mcp-qa-finite-initial-lease.mjs','utf8');
   const holder='holders();const at=Date.now()',parentClock='if(closed||controller.signal.aborted||!Number.isSafeInteger(at)||at<last||at>=end||!Number.isFinite(m)||m<lastMono||m-mono>=end-entered)fail();',childClock='if(!alive||c.signal.aborted||Date.now()>=until||performance.now()-m0>=until-began)fail();';
   for(const needle of [holder,parentClock,childClock])assert.equal(lease.split(needle).length,2,'SYN original lease seam');
   lease=lease.replace(holder,()=>"try{holders();}catch(error){console.info('T2 original parent holders rejected',JSON.stringify({closed,aborted:controller.signal.aborted,entered,end,last,mono,lastMono}));throw error;}const at=Date.now()");
   lease=lease.replace(parentClock,()=>parentClock.slice(0,-7)+"{console.info('T2 original parent clock rejected',JSON.stringify({closed,aborted:controller.signal.aborted,entered,end,last,at,mono,m,lastMono}));fail();}");
   lease=lease.replace(childClock,()=>childClock.slice(0,-7)+"{console.info('T2 original child clock rejected',JSON.stringify({alive,aborted:c.signal.aborted,began,until,m0,wall:Date.now(),monotonic:performance.now()}));fail();}");
   sources.set('mcp-qa-finite-initial-lease.mjs',lease);
   let initial=sources.get('mcp-qa-finite-initial-entry.mjs');
   const declaration='async function http(method,suffix,token,body,l,cap=3145728,observeStatus){',readLoop='for(;;){const read=await track(stream.read());guard(l);if(read.done)break;',ending='}finally{if(stream)track(stream.cancel()).catch(()=>{});else if(response?.body&&!response.body.locked)track(response.body.cancel()).catch(()=>{});}';
   for(const needle of [declaration,readLoop,ending])assert.equal(initial.split(needle).length,2,'SYN original upload HTTP seam');
   initial=initial.replace(declaration,()=>declaration+"const observed={reads:0,bytes:0,readMs:0,postReadGuardMs:0};");
   initial=initial.replace(readLoop,()=>"for(;;){const readAt=performance.now(),read=await track(stream.read());observed.readMs+=performance.now()-readAt;observed.reads++;observed.bytes+=read.value?.byteLength??0;const guardAt=performance.now();try{guard(l);}finally{observed.postReadGuardMs+=performance.now()-guardAt;}if(read.done)break;");
   initial=initial.replace(ending,()=>"}finally{console.info('T2 original upload HTTP scalars',JSON.stringify({method,path:suffix.split('?')[0],...observed}));"+ending.slice('}finally{'.length));
   sources.set('mcp-qa-finite-initial-entry.mjs',initial);
  }
 }
 const plugin={name:'explicit-SYN-external-data-not-whole-facts',setup(b){
  if(cleanupCheckpoint)b.onLoad({filter:/mcp-qa-finite-(?:owner-cleanup|initial-cleanup)\.mjs$/},async args=>{
   const name=basename(args.path),source=sources.get(name)??await readFile(args.path,'utf8');
   return {contents:instrumentCleanupConsumer(source),loader:'js'};
  });
  if(firstConnection)b.onLoad({filter:/mcp-qa-finite-owner-phase-context\.mjs$/},async args=>({contents:(ownerCleanup?instrumentFiniteOwnerCleanup:x=>x)(instrumentFirstConnection(await readFile(args.path,'utf8'),{mutation:firstConnectionMutation})),loader:'js'}));
  if(firstConnection)b.onLoad({filter:/mcp-qa-finite-fixed-policy-engine\.mjs$/},async args=>({contents:instrumentFirstConnectionEngine(await readFile(args.path,'utf8')),loader:'js'}));
  if(firstConnection)b.onLoad({filter:/mcp-qa-finite-initial-lease\.mjs$/},()=>({contents:sources.get('mcp-qa-finite-initial-lease.mjs'),loader:'js'}));
  if(mode==='phase-context-sdk-token-notice-get')b.onLoad({filter:/mcp-qa-finite-owner-phase-context\.mjs$/},async args=>({contents:instrumentFiniteNoticeGet(instrumentFiniteOwnerIo(await readFile(args.path,'utf8'))),loader:'js'}));
  if(mode==='phase-context-sdk-io')b.onLoad({filter:/mcp-qa-finite-owner-phase-context\.mjs$/},async args=>({contents:instrumentFiniteOwnerIo(await readFile(args.path,'utf8')),loader:'js'}));
  if(mode==='phase-context-sdk-token-late')b.onLoad({filter:/mcp-qa-finite-owner-phase-context\.mjs$/},async args=>({contents:instrumentFiniteOwnerQaSdkLate(await readFile(args.path,'utf8')),loader:'js'}));
  if(mode.startsWith('phase-context-sdk-observed'))b.onLoad({filter:/mcp-qa-finite-owner-phase-context\.mjs$/},async args=>({contents:instrumentFiniteOwnerQaSdk(await readFile(args.path,'utf8')),loader:'js'}));
  if(mode.startsWith('enrollment-pin-'))b.onLoad({filter:/mcp-qa-finite-initial-anchors\.mjs$/},async args=>{
   let contents=await readFile(args.path,'utf8');
   const needle='const compiledResidency=globalThis.__AFW_FINITE_CANDIDATE_RESIDENCY__??null;';
   assert.equal(contents.split(needle).length,2);
   const values={'enrollment-pin-absent':'null','enrollment-pin-foreign':"({...globalThis.__AFW_FINITE_CANDIDATE_RESIDENCY__,sourceRevision:'f'.repeat(40)})",'enrollment-pin-malformed':"({...globalThis.__AFW_FINITE_CANDIDATE_RESIDENCY__,module:{name:'index.mjs',sha256:'f',bytes:1}})",'enrollment-pin-accessor':"Object.defineProperty({...globalThis.__AFW_FINITE_CANDIDATE_RESIDENCY__},'module',{enumerable:true,get(){throw Error('SYN accessor executed');}})"};
   contents=contents.replace(needle,'const compiledResidency='+values[mode]+';');return {contents,loader:'js'};
  });
  if(mode.startsWith('enrollment')||enrollmentComponent)b.onResolve({filter:/mcp-qa-finite-(owner-source|connection-source)\.mjs$/},()=>({path:process.cwd()+'/test/fixtures/finite-preparation-cleanup-source.mjs'}));
  if(mode.startsWith('armed-closure-'))b.onLoad({filter:/mcp-qa-finite-initial-armed-closure\.mjs$/},async args=>{
   let source=await readFile(args.path,'utf8');
   const fault=mode.slice('armed-closure-'.length);
   const corrupt=fault==='missing'?"await storage.delete(P+'arm-ack');":fault==='alarm'?"await storage.setAlarm(Date.now()+60000);":
    "const raw=await storage.get(P+'plan'),{purpose,recordHash,...data}=JSON.parse(raw);void purpose;void recordHash;await storage.put(P+'plan',testEncode('Plan',testSeal('Plan',{...data,sourceRevision:'f'.repeat(40)})));";
   source="import {sealFiniteInitialCleanupRecord as testSeal,encodeFiniteInitialCleanupRecord as testEncode} from './mcp-qa-finite-initial-cleanup-records.mjs';\n"+source;
   const seam=' current();\n const observed=';assert.equal(source.split(seam).length,2);
   source=source.replace(seam,corrupt+seam);return {contents:source,loader:'js'};
  });
  b.onLoad({filter:/mcp-qa-finite-initial-material\.mjs$/},()=>({contents:product,loader:'js'}));
  b.onResolve({filter:/mcp-qa-finite-initial-material\.mjs$/},()=>({path:process.cwd()+'/lib/mcp-qa-finite-initial-material.mjs'}));
  b.onLoad({filter:/mcp-qa-finite-(initial-entry|initial-cleanup|bootstrap-native)\.mjs$/},args=>({contents:sources.get(basename(args.path)),loader:'js'}));
  b.onLoad({filter:/mcp-qa-finite-initial-custody-profile\.mjs$/},()=>({contents:syntheticCustody,loader:'js'}));
  b.onLoad({filter:/mcp-confirmation-frozen-artifact\.json$/},()=>({contents:J(x.receipt),loader:'json'}));
  b.onLoad({filter:/mcp-qa-legacy-historical-context\.json$/},()=>({contents:J(x.historical),loader:'json'}));
  b.onLoad({filter:/mcp-qa-cloud-(?:closed|runtime)-pins\.mjs$/},({path})=>({contents:'export const QA_CLOUD_CLOSED_PINS='+J({...(path.endsWith('cloud-closed-pins.mjs')?archivedPins:realPins),canary:x.pin,operator:opPin})+';',loader:'js'}));
 }};
 // Parse rows with the same synthetic identities, clock approvals and module
 // bindings that issued them. Never relax the deployed archive decoder.
 // Bind private evidence to this test world's own SQLite rows. Production has
 // no parameter, environment switch or RPC for replacing the commitment.
 f.loadSynBeforeForm=async proof=>{
  const binding={name:'synthetic-pre-form',setup(b){
   b.onLoad({filter:/mcp-qa-finite-before-form\.mjs$/},async({path})=>{
    const src=await readFile(path,'utf8'),command=/const commandId=\d+;/,pin=/const digest='[a-f0-9]{64}';/;
    assert.equal(src.split(command).length,2);assert.equal(src.split(pin).length,2);
    const digest=initialHash('afw.qa-restored-before-form.v1',proof);
    return {contents:src.replace(command,'const commandId='+COMMAND+';')
     .replace(pin,"const digest='"+digest+"';"),loader:'js'};
   });
  }};
  const out=await build({stdin:{contents:"export {archiveRestoredInitialEntry} from './lib/mcp-qa-finite-restored-history.mjs';export * from './lib/mcp-qa-finite-before-form.mjs';",resolveDir:process.cwd()},
   platform:'node',bundle:true,write:false,format:'esm',plugins:[binding,plugin]});
  return import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].contents).toString('base64'));
 };
 f.loadSynJournalReader=async()=>{
  const out=await build({stdin:{contents:"export {inspectPriorFinitePreparation} from './lib/mcp-qa-finite-initial-observation.mjs';export {finiteInitialCustodyAt} from './lib/mcp-qa-finite-initial-custody-profile.mjs';export {readArchivedExpiredForm} from './lib/mcp-qa-finite-restored-history.mjs';",resolveDir:process.cwd()},
   platform:'node',bundle:true,write:false,format:'esm',plugins:[plugin]});
  const reader=await import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].contents).toString('base64'));
  return {reader,approval};
 };
 if(firstConnection)f.loadSynIndependentArchive=async (pin,alarm=false)=>{
  // Replace only evidence pins for synthetic bytes. No runtime override path.
  const history={name:'syn-independent-history',setup(b){
   b.onLoad({filter:/mcp-qa-finite-independent-history\.mjs$/},async({path})=>{
    const text=await readFile(path,'utf8');
    if(alarm==='revoked'){
     const pattern=/export const revokedRead247=Object\.freeze\(\{[\s\S]*?\}\);/;
     assert.equal(text.split(pattern).length,2);
     return {contents:text.replace(pattern,()=>'export const revokedRead247=Object.freeze('+JSON.stringify(pin)+');'),loader:'js'};
    }
    if(alarm==='spent')return {contents:text.replace(/export const spentForm241=Object\.freeze\(\{[\s\S]*?\}\);/,
     'export const spentForm241=Object.freeze('+JSON.stringify(pin)+');'),loader:'js'};
    if(alarm)return {contents:text.replace(/export const alarmPreparation=Object\.freeze\(\{[\s\S]*?\}\);/,
     'export const alarmPreparation=Object.freeze('+JSON.stringify(pin)+');'),loader:'js'};
    return {contents:text.replace(/export const recoveredPreparation=Object\.freeze\(\{[\s\S]*?\}\);/,
     'export const recoveredPreparation=Object.freeze('+JSON.stringify(pin)+');'),loader:'js'};
   });
  }};
  if(alarm==='revoked'){
   const out=await build({stdin:{contents:`
    import {DurableObject} from 'cloudflare:workers';
    import {archiveRestoredInitialEntry} from './lib/mcp-qa-finite-restored-history.mjs';
    import {revokedRead247 as proof} from './lib/mcp-qa-finite-independent-history.mjs';
    import {inspectPriorFinitePreparation} from './lib/mcp-qa-finite-initial-observation.mjs';
    import {readSpentReservationBarrier} from './lib/mcp-qa-finite-reserved-read.mjs';
    export class Archive extends DurableObject {
     async seed(rows){
      await this.ctx.storage.transaction(async tx=>{for(const [key,raw] of rows)await tx.put(key,raw);});
     }
     async snapshot(){return [...await this.ctx.storage.list()];}
     async precheck(){
      const snapshot=await inspectPriorFinitePreparation({storage:this.ctx.storage,check(){}});
      return snapshot.oauthJournalKeys;
     }
     async attempt(actorId,mode){
      const storage=this.ctx.storage,key='afw.finite-initial-preparation.v1:entry';
      const previousEntry=await storage.get(key),I0=proof.I0+1080001;
      const successor={commandId:proof.commandId+1,initialInstanceId:'next',I0};
      // The test clock models expiry. The reader, primary SELECT, KV checks,
      // and atomic archive run unmodified in the same isolated Worker.
      const now=Date.now;
      let stage='barrier';
      try{
       Date.now=()=>mode==='early'?I0-1:I0;
       const barrier=await readSpentReservationBarrier(this.env.RELEASE_DB,()=>{},proof,this.env);
       stage='archive';
       await storage.transaction(async tx=>{
        const mark=value=>{if(mode==='trace')stage=value;};
        await archiveRestoredInitialEntry({tx,check(){},previousEntry,successor,proof,actorId,barrier,mark});
        if(await tx.get(key)!==previousEntry)throw Error('original entry lost');
        if(mode==='interrupt'){stage='interrupted';throw Error('SYN interrupted successor');}
       });
       return 'archived';
      }catch{return stage;}
      finally{Date.now=now;}
     }
    }
    export default {fetch(){return new Response(null,{status:404});}};
   `,resolveDir:process.cwd()},bundle:true,write:false,platform:'neutral',mainFields:['module','main'],
    format:'esm',target:'es2022',external:['node:*','cloudflare:*'],plugins:[history,plugin]});
   return new Miniflare(convertV4MiniflareOptions({
    modules:true,compatibilityDate:'2026-09-07',compatibilityFlags:['nodejs_compat'],
    script:out.outputFiles[0].text,outboundService:async()=>new Response(null,{status:503}),
    d1Databases:{RELEASE_DB:'syn-archive'},kvNamespaces:{AFW_FINITE_OWNER_OAUTH_KV:'syn-archive'},
    durableObjects:{HISTORY:{className:'Archive',useSQLite:true,uniqueKey:'syn-archive'}}
   }));
  }
  const out=await build({stdin:{contents:"export {archiveRestoredInitialEntry} from './lib/mcp-qa-finite-restored-history.mjs';export {recoveredPreparation,alarmPreparation,spentForm241} from './lib/mcp-qa-finite-independent-history.mjs'",resolveDir:process.cwd()},
   platform:'node',bundle:true,write:false,format:'esm',plugins:[history,plugin]});
  return import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].contents).toString('base64'));
 };
 if(firstConnection)f.loadSynArchiveReader=async()=>{
  const out=await build({stdin:{contents:"export {readSpentChoiceForArchive} from './lib/mcp-qa-finite-restored-history.mjs'",resolveDir:process.cwd()},
   platform:'node',bundle:true,write:false,format:'esm',plugins:[plugin]});
  return (await import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].contents).toString('base64'))).readSpentChoiceForArchive;
 };
 if(mode==='archive-restored-preparation'){
  entry=entry.replace('export class Initial extends FiniteClosure{',`
   import {archiveRestoredInitialEntry} from './lib/mcp-qa-finite-restored-history.mjs';
   export class Initial extends FiniteClosure{
    async dropTestKey(key){await this.ctx.storage.delete(key);}
    async archiveRestored(input,interrupt=false){
     try{
      await this.ctx.storage.transaction(async tx=>{
       await archiveRestoredInitialEntry({...input,tx,check(){}});
       if(interrupt)throw Error('SYN interrupted successor');
      });
      return true;
     }catch{return false;}
    }`);
 }
 if(['lost-http-ack','unexpected-container-name','archive-unissued-activation','donor-read-rejected'].includes(mode)){
  entry=entry.replace('export class Initial extends FiniteClosure{',`
   import {archiveInterruptedInitialEntry} from './lib/mcp-qa-finite-initial-history.mjs';
   export class Initial extends FiniteClosure{
    async archiveInactiveUpload(input){
     try{
      await this.ctx.storage.transaction(tx=>archiveInterruptedInitialEntry({...input,tx,check(){}}));
      return true;
     }catch{return false;}
    }`);
 }
 // Keep all synthetic guards and exports under the same 3 MiB boot limit.
 // The dedicated budget inspection still measures its unmodified graph.
 const built=await build({metafile:true,minifyWhitespace:firstConnection===true&&!budgetCompileOnly&&!budgetQualification,stdin:{contents:budget?await budget.entry(entry):entry,resolveDir:process.cwd()},bundle:true,write:false,platform:'neutral',mainFields:['module','main'],format:'esm',target:'es2022',external:['node:*','cloudflare:*'],plugins:[budget?budget.plugin(plugin):budgetCompileOnly?{name:'compile-only-record-actual-prepared-inputs',setup(builder){const recorder={...builder,onLoad(options,loader){builder.onLoad(options,async args=>{const result=await loader(args);if(result?.contents!==undefined)compileInputs.set(args.path,String(result.contents));return result;});}};plugin.setup(recorder);}}:plugin],define:{'globalThis.__AFW_FINITE_CANDIDATE_RESIDENCY__':J(resident),'globalThis.__AFW_QA_SOURCE_REVISION__':J(M),'globalThis.__AFW_FINITE_SOURCE_TREE__':J(TREE),'globalThis.__AFW_NODE_PROGRAM__':J(program),'globalThis.__AFW_FINITE_BOOTSTRAP_SOURCE__':J(w.expected)}});
 if(budgetCompileOnly){assert.equal(mf,null);assert.equal(persist,null);assert.equal(pair,null);return {purpose:'afw.finite-budget-compile-only-inputs.syn.v1',...budget?{budget:{M:firstCandidate.budget,QA:budget.records()}}:{},M:firstCandidate,QA:{script:built.outputFiles[0].text,metafile:built.metafile,entry},preparedSources:[...compileInputs],virtualSources:{'<stdin>':entry,'<define:globalThis.__AFW_FINITE_CANDIDATE_RESIDENCY__>':J(resident),'<define:globalThis.__AFW_QA_SOURCE_REVISION__>':J(M),'<define:globalThis.__AFW_NODE_SOURCE_REVISION__>':J(M),'<define:globalThis.__AFW_FINITE_ENTRYPOINT_PROFILE__>':J('finite_trial_event'),'<define:globalThis.__AFW_FINITE_SOURCE_TREE__>':J(TREE),'<define:globalThis.__AFW_NODE_PROGRAM__>':J(program),'<define:globalThis.__AFW_FINITE_BOOTSTRAP_SOURCE__>':J(w.expected)},modeledNamespaceIds:compileIds,compatibility:{QA:{date:base.compatibilityDate,flags:base.compatibilityFlags},M:finiteWranglerProfileTemplate('canaryLive')},nativeExecutionProduced:false,nativeCheckpointProduced:false,I0Opened:false};}
 if(mode.startsWith('phase-context-sdk'))console.info('D02 fixture QA compiler',JSON.stringify({bytes:built.outputFiles[0].contents.length,sha256:sha(built.outputFiles[0].contents),inputs:Object.keys(built.metafile.inputs).length}));
 if(mode==='phase-context-sdk-token-notice-get')await captureNoticeBundle(built,'QA',{'<stdin>':entry,'<define:globalThis.__AFW_FINITE_CANDIDATE_RESIDENCY__>':J(resident),'<define:globalThis.__AFW_QA_SOURCE_REVISION__>':J(M),'<define:globalThis.__AFW_FINITE_SOURCE_TREE__>':J(TREE),'<define:globalThis.__AFW_NODE_PROGRAM__>':J(program),'<define:globalThis.__AFW_FINITE_BOOTSTRAP_SOURCE__>':J(w.expected)});
 mark('QA-compile-done');if(firstConnection){
  w.record.qaLive.module={name:'index.mjs',sha256:sha(built.outputFiles[0].contents),bytes:built.outputFiles[0].contents.length,exports:[...finitePublicProfileTemplate('qaLive').exports]};w.refresh();
  f.firstConnectionBuild={...budget?{budget:{M:firstCandidate.budget,QA:budget.records()}}:{},negativeMutation:firstConnectionMutation,wrongProfileHash:firstCandidate.wrongProfileHash,M:{sha256:sha(bytes),bytes:bytes.length,inputs:Object.keys(firstCandidate.metafile.inputs)},QA:{sha256:sha(built.outputFiles[0].contents),bytes:built.outputFiles[0].contents.length,inputs:Object.keys(built.metafile.inputs)},spyHash:firstCandidate.spyHash,residency:resident};
  f.providerRegistry={requests:[],versions:{},pointer:null};
  const artifacts='output/t2-native-graphs/'+sha(built.outputFiles[0].contents);await mkdir(artifacts,{recursive:true});
  await Promise.all([
   writeFile(artifacts+'/native-syn.json',J({purpose:firstConnectionMutation?'afw.first-connection-negative-mutant-syn-build.v1':'afw.first-connection-native-syn-build.v1',negativeMutation:firstConnectionMutation,testRevision:process.env.GITHUB_SHA??null,M:{...f.firstConnectionBuild.M,inputs:undefined},QA:{...f.firstConnectionBuild.QA,inputs:undefined},resident:{...resident,content:undefined},negativeSpyHash:firstCandidate.spyHash,negativeCompiledProfileHash:firstCandidate.wrongProfileHash,completePackage:false,operationalReadiness:false})),
   writeFile(artifacts+'/metafiles.json',J({M:firstCandidate.metafile,QA:built.metafile})),
   writeFile(artifacts+'/canary-index.mjs',firstCandidate.bytes),
   writeFile(artifacts+'/qa-index.mjs',built.outputFiles[0].contents)
  ]);
 }
 let finalOptions={...base,script:built.outputFiles[0].text,outboundService:createInitialEntrySynOutbound({f,firstConnection,jwk,w,mode,created,approval,opPin,opMetadata,built,x,cleanupCheckpoint})};
 if(mode==='private-choice')finalOptions={...finalOptions,kvNamespaces:['AFW_FINITE_OWNER_OAUTH_KV']};
 if(mode.startsWith('phase-context-sdk')){finalOptions=await finiteOwnerSdkWorkers(finalOptions,{observed:mode.startsWith('phase-context-sdk-observed'),token:mode.includes('-token'),io:mode==='phase-context-sdk-io',noticeGet:mode==='phase-context-sdk-token-notice-get'});f.sdkProfiles=Object.fromEntries(finalOptions.workers.map(worker=>[worker.name,{compatibilityDate:worker.compatibilityDate,compatibilityFlags:worker.compatibilityFlags}]));console.info('D02 actual Miniflare SDK profiles',JSON.stringify(f.sdkProfiles));}
 if(firstConnection)finalOptions=firstConnectionWorkers(finalOptions,firstCandidate);
 if(cleanupCheckpoint)finalOptions={...finalOptions,resourcePersistencePath:persist};
 const rawFinalOptions=finalOptions;let currentMountedOptions=rawFinalOptions;
 finalOptions=convertV4MiniflareOptions(finalOptions);
 mark('harness-setOptions-start');await mf.setOptions(finalOptions);mark('harness-setOptions-ready');
 mark('QA-bindings-start');const bindings=await mf.getBindings(firstConnection?'qa-first-connection':mode.startsWith('phase-context-sdk')?'qa-sdk':undefined);f.stub=bindings.AFW_INDEPENDENT_CLOSURE.get(bindings.AFW_INDEPENDENT_CLOSURE.idFromName('afw-own-successor-closure-v1'));f.db=await mf.getD1Database('RELEASE_DB',firstConnection?'qa-first-connection':mode.startsWith('phase-context-sdk')?'qa-sdk':undefined);
 if(mode.startsWith('phase-context-sdk'))console.info('D02 native identity comparison',JSON.stringify({provisionalWorker:base.name,finalWorker:'qa-sdk',original:bindings.AFW_RELEASE_EVENTS_NODE.idFromName('afw-own-event-one-occurrence-v1').toString()===x.ids.original,candidate:bindings.AFW_RELEASE_EVENTS_NODE.idFromName('afw-own-event-first-successor-v1').toString()===x.ids.candidate}));
 if(budget)attachBudgetEpochCapture(f);
 mark('QA-bindings-ready');if(firstConnection||mode.startsWith('phase-context')){try{if(mode==='phase-context-init-failure')throw Error('SYN phase fixture initialization failed');await seedFiniteOwnerPhaseHistory(f.db,x,seedInitialHistory);for(const sql of FINITE_PREPARATION_ISSUER_SCHEMA)await f.db.prepare(sql).run();
 const oldMonitoringSql=(await f.db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE tbl_name='dossier_monitoring_consent_events' AND sql IS NOT NULL ORDER BY name LIMIT 5").all()).results;
 const oldMonitoringEvents=(await f.db.prepare('SELECT sequence,grant_id,project_id,user_id,client_id,resource,revision,action,purpose,request_id,issued_at,expires_at FROM dossier_monitoring_consent_events ORDER BY sequence LIMIT 4').all()).results;
 const originalGrants=(await f.db.prepare('SELECT id,user_id,client_id,project_id,resource,scopes_json,created_at,expires_at,revoked_at,exchanged_at FROM delegated_access_grants ORDER BY id LIMIT 3').all()).results;
 assert.equal(originalGrants.length,2);assert.equal(oldMonitoringSql.length,4);assert.equal(oldMonitoringEvents.length,3);
 for(const sql of FINITE_PREPARATION_MONITORING_SCHEMA)await f.db.prepare(sql).run();
 assert.deepEqual((await f.db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE tbl_name='dossier_monitoring_consent_events' AND sql IS NOT NULL ORDER BY name LIMIT 5").all()).results,oldMonitoringSql);
 assert.deepEqual((await f.db.prepare('SELECT sequence,grant_id,project_id,user_id,client_id,resource,revision,action,purpose,request_id,issued_at,expires_at FROM dossier_monitoring_consent_events ORDER BY sequence LIMIT 4').all()).results,oldMonitoringEvents);
 assert.equal((await f.db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE tbl_name IN ('dossier_monitoring_consent_events','dossier_monitoring_owner_tickets') AND sql IS NOT NULL ORDER BY name LIMIT 8").all()).results.length,7);
 assert.deepEqual((await f.db.prepare('SELECT id,user_id,client_id,project_id,resource,scopes_json,created_at,expires_at,revoked_at,exchanged_at FROM delegated_access_grants ORDER BY id LIMIT 3').all()).results,originalGrants);
 console.info('NOTICE SYN schema adapter',JSON.stringify({consentObjectsPreserved:4,consentRowsPreserved:3,grantsPreserved:2,objectsAfter:7,addedObjects:3}));}catch(error){await disposeFailedInitialization();error.fixtureDisposed=true;throw error;} }else{
  await seedInitialHistory(f.db,x);
  if(mode==='private-choice')for(const sql of FINITE_PREPARATION_MONITORING_SCHEMA)await f.db.prepare(sql).run();
 }
 await f.stub.seed(x.rows);f.resident=resident;
 if(mode==='invalid-owned-revision')await f.db.prepare('UPDATE site_projects SET revision=0').run();
 if(mode==='wrong-owned-subject')await f.db.prepare("UPDATE site_projects SET user_id='another-owner'").run();
 if(firstConnection){
  f.mountFirstConnection=async()=>{mark('mount-start');assert.equal(f.uploads.length,1);assert.equal(f.activations.length,1);assert.equal(f.pointerMode,'candidate');
   const vars=Object.fromEntries(f.uploaded.bindings.filter(b=>b.type==='plain_text').map(b=>[b.name,b.text]));
   const mountedRaw={...rawFinalOptions,workers:rawFinalOptions.workers.map(worker=>worker.name==='qa-first-connection'?worker:{...worker,bindings:{...vars,AFW_FINITE_TRIAL_VERSION:{id:f.uploaded.id}}})},mounted=convertV4MiniflareOptions(mountedRaw);
   mark('mount-updateOptions-start');try{if(budget)await f.captureBudgetEpoch('before-first-connection-remount');await mf.setOptions(mounted);if(budget)f.nextBudgetEpoch();currentMountedOptions=mountedRaw;}catch(error){f.mountFailed=true;console.info('T2 original mount error',JSON.stringify({name:error?.name,code:error?.code??null,issues:(error?.issues??[]).map(({path,code,expected})=>({path,code,expected})),frames:String(error?.stack??'').split('\n').filter(line=>/^\s+at\s/.test(line)).slice(0,5),workers:mounted.workers.map(worker=>({name:worker.name,keys:Object.keys(worker),bindings:Object.entries(worker.bindings??{}).map(([key,value])=>({key,type:typeof value,defined:value!==undefined}))}))}));throw error;}mark('mount-updateOptions-ready');const fresh=await mf.getBindings('qa-first-connection');f.stub=fresh.AFW_INDEPENDENT_CLOSURE.get(fresh.AFW_INDEPENDENT_CLOSURE.idFromName('afw-own-successor-closure-v1'));f.db=await mf.getD1Database('RELEASE_DB','qa-first-connection');f.negative=await mf.getWorker('negative-first-connection');if(firstCandidate.wrongProfileScript)f.wrongProfile=await mf.getWorker('wrong-profile-first-connection');mark('mount-ready');
  };
  f.adoptConnectionConfiguration=async({upstream=false,stage='connection'}={})=>{
   assert(['connection','notices'].includes(stage));
   const count=stage==='notices'?3:2;
   assert.equal(f.uploads.length,count);assert.equal(f.activations.length,count);
   const pointer=f.providerRegistry.pointer,version=f.providerRegistry.versions[pointer.versions[0].version_id],closed=f.providerRegistry.versions['55555555-5555-4555-8555-555555555555'];
   assert.equal(version.id,pointer.versions[0].version_id);
   assert.equal(version.modules[0].content_base64,closed.modules[0].content_base64);
   const candidate=structuredClone(closed);candidate.id=version.id;
   const binding=(config,name)=>config.bindings.find(b=>b.name===name);
   binding(candidate,'AFW_DELEGATED_OAUTH_ENABLED').text='true';
   if(stage==='notices'){
    binding(candidate,'AFW_DOSSIER_MONITORING_OWNER_ENABLED').text='true';
    const name='AFW_DOSSIER_MONITORING_OWNER_POLICY';
    const recordedPolicy=binding(version,name).text,policy=JSON.parse(recordedPolicy);
    assert.deepEqual(Object.keys(policy).sort(),['clientId','expiresAt','grantId','projectId','startAt']);
    assert(Number.isSafeInteger(policy.startAt)&&Number.isSafeInteger(policy.expiresAt)&&policy.startAt<policy.expiresAt);
    binding(candidate,name).text=recordedPolicy;
   }
   assert.deepEqual(version,candidate);
   const vars=Object.fromEntries(version.bindings.filter(b=>b.type==='plain_text').map(b=>[b.name,b.text]));const mountedRaw={...rawFinalOptions,...upstream?{upstream:'https://delegated-canary.agentfriendlyweb.dev'}:{},workers:rawFinalOptions.workers.map(worker=>worker.name==='qa-first-connection'?worker:{...worker,bindings:{...vars,AFW_FINITE_TRIAL_VERSION:{id:version.id}}})},mounted=convertV4MiniflareOptions(mountedRaw);f.transportNormalized=upstream;if(upstream)assert.equal(mounted.upstream,'https://delegated-canary.agentfriendlyweb.dev');
   const originalWorker=rawFinalOptions.workers.find(worker=>worker.name==='canary-first-connection');assert.equal(sha(originalWorker.script),f.firstConnectionBuild.M.sha256,'actual script input remains initial M');if(budget)await f.captureBudgetEpoch('before-connection-configuration-remount');await mf.setOptions(mounted);if(budget)f.nextBudgetEpoch();currentMountedOptions=mountedRaw;const fresh=await mf.getBindings('qa-first-connection');f.stub=fresh.AFW_INDEPENDENT_CLOSURE.get(fresh.AFW_INDEPENDENT_CLOSURE.idFromName('afw-own-successor-closure-v1'));f.db=await mf.getD1Database('RELEASE_DB','qa-first-connection');f.negative=await mf.getWorker('negative-first-connection');if(firstCandidate.wrongProfileScript)f.wrongProfile=await mf.getWorker('wrong-profile-first-connection');
  };
  f.negative=await mf.getWorker('negative-first-connection');if(firstCandidate.wrongProfileScript)f.wrongProfile=await mf.getWorker('wrong-profile-first-connection');f.call=(path,options)=>{f.providerPhase=(options?.method??'GET')+' '+new URL('https://delegated-canary.agentfriendlyweb.dev'+path).pathname;return mf.dispatchFetch('https://delegated-canary.agentfriendlyweb.dev'+path,options);};}
 if(firstConnection&&negativeProfile)f.wrongProfile=await mf.getWorker('wrong-profile-first-connection');
 if(cleanupCheckpoint){
  f.mountCleanupSdkOnly=async candidate=>{
   assert(!currentMountedOptions.workers.some(w=>w.name==='sdk-only-first-connection'));
   const m=currentMountedOptions.workers.find(w=>w.name==='canary-first-connection');
   const extra={name:'sdk-only-first-connection',modules:true,script:candidate.script,compatibilityDate:m.compatibilityDate,compatibilityFlags:m.compatibilityFlags,kvNamespaces:{OAUTH_KV:m.kvNamespaces.OAUTH_KV},outboundService:async()=>new Response(null,{status:503})};
   const next={...currentMountedOptions,workers:[...currentMountedOptions.workers,extra]};
   if(budget)await f.captureBudgetEpoch('before-sdk-only-remount');await mf.setOptions(convertV4MiniflareOptions(next));if(budget)f.nextBudgetEpoch();currentMountedOptions=next;
   const b=await mf.getBindings('qa-first-connection');f.stub=b.AFW_INDEPENDENT_CLOSURE.get(b.AFW_INDEPENDENT_CLOSURE.idFromName('afw-own-successor-closure-v1'));
   f.db=await mf.getD1Database('RELEASE_DB','qa-first-connection');f.kv=await mf.getKVNamespace('OAUTH_KV','canary-first-connection');
  };
  f.cleanupCheckpointInputs=()=>({persist,currentMountedOptions,factory:{firstConnection,jwk,mode,created,approval,opPin,opMetadata,qaScript:built.outputFiles[0].text,x,w:{map:[...w.map],pointer:w.pointer}},state:Object.fromEntries(['command','nowOffset','activations','restores','pointerMode','alarmMode','requests','uploads','mode','pointerReads','tokenReads','publisherReads','baselineReads','commandReads','approval','providerRegistry','uploaded','refs','activationAnnotation','inventoryMode','firstConnectionBuild','source','resident'].filter(k=>Object.hasOwn(f,k)).map(k=>[k,f[k]]))});
 }
 f.namespace=bindings.AFW_INDEPENDENT_CLOSURE;
 f.workflow=async refs=>(await f.mf.dispatchFetch('https://synthetic.invalid/workflow',{method:'POST',body:J(refs)})).json();
 f.restart=async()=>{assert.ok(persist);if(budget)await f.captureBudgetEpoch('before-restart');await f.mf.dispose();if(budget)f.nextBudgetEpoch();f.mf=new Miniflare(finalOptions);const b=await f.mf.getBindings(mode.startsWith('phase-context-sdk')?'qa-sdk':undefined);if(mode.startsWith('phase-context-sdk'))f.db=await f.mf.getD1Database('RELEASE_DB','qa-sdk');f.stub=b.AFW_INDEPENDENT_CLOSURE.get(b.AFW_INDEPENDENT_CLOSURE.idFromName('afw-own-successor-closure-v1'));};
 f.alarmAt=async at=>{f.nowOffset=at-Date.now();try{return await f.stub.initialAlarmAt(at);}finally{f.nowOffset=0;}};
 f.ownerRead=async(delta=400000,...args)=>{const rows=await f.stub.snapshot();let raw;try{raw=JSON.parse(rows.find(([k])=>k==='afw.finite-initial-preparation.v1:capsule')[1]);}finally{rows[Symbol.dispose]?.();}f.nowOffset=raw.I0+delta-Date.now();try{return await f.stub.ownerSourceRead(delta,...args);}finally{f.nowOffset=0;}};
 f.future=async(kind='complete')=>{await f.stub.seedFutureActivation(kind);const rows=await f.stub.snapshot(),plan=JSON.parse(rows.find(([k])=>k==='afw.finite-initial-cleanup.v1:plan')[1]);f.activationAnnotation='afw-finite-initial-activate-'+plan.recordHash;f.pointerMode='candidate';return plan;};
 f.cleanup=async()=>{if(persist){if(owned&&!await owned.beforeDelete())return;assert.ok(resolve(persist).startsWith(resolve(tmpdir())+'/afw-entry-restart-'));await rm(persist,{recursive:true,force:true});}};
 f.enrollmentToken=async (source,expiresAt=Math.floor((Date.now()+3600000)/1000))=>new SignJWT({email:'SYN@example.invalid'}).setProtectedHeader({alg:'RS256',kid:jwk.kid}).setSubject('owner').setIssuer('https://'+source.access.teamDomain).setAudience(source.access.audience).setIssuedAt().setExpirationTime(expiresAt).sign(privateKey);
 if(mode==='phase-context-sdk-token-notice-get')f.noticeToken=async({subject='owner',audience=f.source.access.audience,issuer='https://'+f.source.access.teamDomain,expiresAt=Math.floor((Date.now()+3600000)/1000)}={})=>new SignJWT({email:'SYN@example.invalid'}).setProtectedHeader({alg:'RS256',kid:jwk.kid}).setSubject(subject).setIssuer(issuer).setAudience(audience).setIssuedAt().setExpirationTime(expiresAt).sign(privateKey);
 if(firstConnection)f.firstConnectionToken=async(source,{subject='owner',issuer='https://'+source.access.teamDomain,audience=source.access.audience,expiresAt=Math.floor((Date.now()+3600000)/1000)}={})=>new SignJWT({email:'SYN@example.invalid'}).setProtectedHeader({alg:'RS256',kid:jwk.kid}).setSubject(subject).setIssuer(issuer).setAudience(audience).setIssuedAt().setExpirationTime(expiresAt).sign(privateKey);
 f.refs={commandId:COMMAND,sourceRevision:M,qaVersionId:UUID,initialInstanceId:'afw-finite-initial-'+initialHash('afw.finite-initial-instance.v1',{operation:'finite_initial_preparation',commandId:COMMAND,sourceRevision:M,qaVersionId:UUID}),workflowName:'afw-own-qa-private-bootstrap',createdAt:mode==='partial'?Date.now()-29700:mode==='upload-partial'?Date.now()-27000:Date.now()};
 mark('harness-ready');return f;
 }catch(error){mark('harness-error:'+String(error));try{await disposeFailedInitialization();}catch(disposalError){if(!owned)throw disposalError;}mark('harness-error-disposed');throw error;}
}
/** Fixed SYN provider behavior, reattached only to original checkpoint facts. */
export function createInitialEntrySynOutbound({f,firstConnection,jwk,w,mode,created,approval,opPin,opMetadata,built,x,cleanupCheckpoint=false}){
 if(cleanupCheckpoint)attachFixedBudgetRecoveryOwner(f);
 return async req=>{
  const providerPhase=f.providerPhase??'initial-upstream',providerUrl=new URL(req.url);
  const respond=(payload,options)=>{
   if(firstConnection){const encoded=J(payload);f.providerRegistry.responses??=[];f.providerRegistry.responses.push({phase:providerPhase,host:providerUrl.host,method:req.method,path:providerUrl.pathname,status:options?.status??200,bytes:Buffer.byteLength(encoded),sha256:sha(encoded)});}
   return Response.json(payload,options);
  };
  if(firstConnection)f.providerRegistry.requests.push({phase:providerPhase,url:req.url,method:req.method,...(req.method==='POST'?{body:await req.clone().text()}:{})});
  // Only the fresh inactive immutable version is allowed to lag. Both readers
  // must still obtain their own bytes, never another upload or deployment.
  if(firstConnection&&f.visibility&&req.method==='GET'&&f.uploads.length===2&&f.activations.length===1&&
     req.url===CF+'/workers/workers/agent-friendly-web-delegated-canary/versions/'+f.uploaded.id+'?include=modules'){
   const lane=req.headers.has('content-type')?'engine':'owner';
   const calls=f.visibility.calls;calls[lane]=(calls[lane]??0)+1;
   if(calls[lane]===1||f.visibility.mode==='absent'){
    const status=f.visibility.mode==='denied'?403:404;
    return new Response('{"success":false,"result":null}',{status,headers:{date:new Date().toUTCString(),'content-type':'application/json',
      ...(f.visibility.mode==='backoff'?{'Retry-After':'3'}:{})}});
   }
  }
  await delayFiniteOwnerIo(f,req);
  if(req.url.endsWith('/cdn-cgi/access/certs'))return respond({keys:[jwk]});
  f.requests.push(req.url);(f.observationTimes??=[]).push({at:Date.now(),method:req.method,kind:new URL(req.url).origin==='https://api.cloudflare.com'?'provider':'ledger'});(f.requestMethods??=[]).push(req.method);
  let value;
  if(req.url.startsWith(GH)){
   assert.equal(req.headers.get('authorization'),'Bearer github_pat_SYNTHETIC_AF_0123456789');
   if(mode==='github-user-agent'&&req.headers.get('user-agent')!=='Agent-Friendly-Web-QA/1'){
    return respond({message:'User-Agent required'},{status:403,headers:{date:new Date(Date.now()+f.nowOffset).toUTCString()}});
   }
   value=structuredClone(await w.get(req.url.slice(GH.length)));
   if(req.url===GH+'/issues/comments/'+COMMAND){f.commandReads++;if(mode==='wrong-owner')value.user.id=1;if(mode==='wrong-repository')value.issue_url='https://api.github.com/repos/other/repo/issues/497';if(mode==='wrong-issue')value.issue_url=GH+'/issues/498';if(mode==='wrong-source')value.body=value.body.replace(M,'e'.repeat(40));if(mode==='wrong-qa')value.body=value.body.replace(UUID,'44444444-4444-4444-8444-444444444444');if(mode==='edited')value.updated_at=new Date(Date.parse(created)+1).toISOString();if(mode==='expired-command')value.created_at=value.updated_at=new Date(Date.now()-300001).toISOString();if(mode==='command-drift'&&f.commandReads===2)value.body+=' '; }
  }else{
   assert.ok(['Bearer synthetic-native-reader','Bearer synthetic-native-publisher'].includes(req.headers.get('authorization')));
   let result;
   if(req.url===CF+'/tokens/verify'){if(mode==='custody-hold'){f.held='custody-read';await new Promise(resolve=>{f.release=resolve;});}result={id:req.headers.get('authorization')==='Bearer synthetic-native-reader'?'9aa97ad1fc9afe3021cf69ea497d5190':'05718105dcdfc92e55cc3624172c2740',status:'active',expires_on:new Date(approval+60000).toISOString(),not_before:null};}
   else if(req.url===CF+'/workers/scripts/agent-friendly-web-independent-closure-qa/deployments?per_page=1'){
    result=structuredClone(w.pointer);
    if(f.phaseDrift==='qa-pointer'&&++f.phaseQaObservation===2)result.deployments[0].id='99999999-9999-4999-8999-999999999999';
    if(mode==='parallel-custody'&&f.uploads.length&&!f.activations.length)
     f.qaReadsAfterUpload=(f.qaReadsAfterUpload??0)+1;
    if(f.uploads.length>0){f.gateReached=true;if(f.gateMode==='qa')result.deployments[0].id='99999999-9999-4999-8999-999999999999';}
   }
   else if(req.url===CF+'/workers/workers/agent-friendly-web-independent-closure-qa/versions/'+UUID+'?include=modules'){result={...structuredClone(finitePublicProfileTemplate('qaLive')),exports:qaProviderExports(),id:UUID,urls:[],modules:[{name:'index.mjs',content_type:'application/javascript+module',content_base64:Buffer.from(firstConnection?built.outputFiles[0].contents:'export default{};').toString('base64')}]};if(f.ownerFault==='qa-module')result.modules[0].content_base64='AAAA';if(f.ownerFault==='qa-namespace')result.bindings.find(b=>b.name==='AFW_INDEPENDENT_CLOSURE').namespace_id='f'.repeat(32);if(f.ownerFault==='sdk-alias')result.bindings.find(b=>b.name==='AFW_FINITE_OWNER_OAUTH_KV').namespace_id='f'.repeat(32);if(f.ownerFault==='sdk-extra')result.bindings.push({name:'EXTRA_SAME_ACCOUNT',type:'kv_namespace',namespace_id:'6b94ff702e504e14a7730cee73a0f6ff'});}
   else if(req.url===CF+'/workers/scripts/agent-friendly-web-release-operator/deployments?per_page=1'){if(['primary-retention','primary-late-headers'].includes(f.gateMode))await new Promise(resolve=>setTimeout(resolve,500));result={deployments:[{id:['primary-retention','primary-late-headers','operator-pointer'].includes(f.gateMode)?'99999999-9999-4999-8999-999999999999':opPin.deploymentId,strategy:'percentage',versions:[{version_id:opPin.id,percentage:100}]}]};}
   else if(req.url===CF+'/workers/workers/agent-friendly-web-release-operator/versions/'+opPin.id+'?include=modules'){result=structuredClone(opMetadata);if(f.gateMode==='operator-version')result.modules[0].content_base64=Buffer.from('SYN operator drift').toString('base64');}
   else if(req.url===CF+'/workers/scripts/agent-friendly-web-delegated-canary/versions?deployable=true&per_page=100&page=1'){
    const items=Array.from({length:100},(_,i)=>({id:i===5&&f.alarmMode!=='ineligible'?x.pin.id:'00000000-0000-4000-8000-'+String(i+1).padStart(12,'0'),number:171-i}));
    result={items};
    return respond({success:true,errors:null,messages:null,result,result_info:{page:0,per_page:100,count:100,total_count:100}},{headers:{date:new Date(Date.now()+f.nowOffset).toUTCString()}});
   }
   else if(req.url===CF+'/workflows/afw-own-qa-private-bootstrap/instances?per_page=100'){
    assert.equal(req.method,'GET');assert.equal(req.headers.get('authorization'),'Bearer synthetic-native-reader');
    const headers={date:new Date(Date.now()+f.nowOffset).toUTCString()};
    if(f.oldGuardMode==='retention-401')await new Promise(resolve=>setTimeout(resolve,500));
    if(['http-401','retention-401'].includes(f.oldGuardMode))return respond({success:false,errors:[],messages:[],result:null},{status:401,headers});
    const row={id:f.refs.initialInstanceId,workflow_id:AFW_FIXED_WORKFLOWS[2].id,status:'running'};
    return respond({success:true,errors:[],messages:[],result:[row],result_info:{count:1,total_count:1,per_page:100}},{headers});
   }
   else if(req.url===CF+'/workflows/afw-own-qa-private-bootstrap/instances/afw-mcp-closure-d56b5e850d24cc23058a024d73bae4c830a91c1fb9659f2e96282854ccae2c04'){
    assert.equal(req.method,'GET');assert.equal(req.headers.get('authorization'),'Bearer synthetic-native-reader');
    if(f.oldGuardMode==='retention-401')await new Promise(resolve=>setTimeout(resolve,500));
    if(['http-401','retention-401'].includes(f.oldGuardMode))return respond({success:false,errors:[],messages:[],result:null},{status:401,headers:{date:new Date().toUTCString()}});
    if(f.oldGuardMode==='expired-instance')return respond({success:false,messages:[],
     errors:[{code:10400,message:'workflows.api.error.instance.not_found'}],result:null},
     {status:404,headers:{date:new Date(Date.now()+f.nowOffset).toUTCString()}});
    const step={name:'restore-own-closed-canary-1',start:'2026-10-30T16:41:01.564Z',end:'2026-10-30T16:41:01.675Z',success:true};
    const output={status:'blocked',dispatchStatus:'uncertain',nativeWithdrawalVerified:false,operationalReadiness:false,mayRetry:false};
    result={status:'complete',step_count:6,output,steps:[{name:'SYN-1'},step,{name:'SYN-2'},{name:'SYN-3'},{name:'SYN-4'},{name:'SYN-5'}]};
    if(f.oldGuardMode==='active')result.status='running';
    if(f.oldGuardMode==='changed-output')output.status='complete';
    if(f.oldGuardMode==='changed-dispatch')output.dispatchStatus='complete';
    if(f.oldGuardMode==='changed-withdrawal')output.nativeWithdrawalVerified=true;
    if(f.oldGuardMode==='changed-readiness')output.operationalReadiness=true;
    if(f.oldGuardMode==='retry')output.mayRetry=true;
    if(f.oldGuardMode==='bad-step')step.success=false;
    if(f.oldGuardMode==='bad-time')step.end='2026-10-30T16:41:01.676Z';
    if(f.oldGuardMode==='duplicate')result.steps[0]={...step};
    if(f.oldGuardMode==='short')result.steps.pop();
   }
   else if(req.url===CF+'/workflows?per_page=100&page=1'){
    return respond({success:true,errors:[],messages:[],result:AFW_FIXED_WORKFLOWS.map(s=>({name:s.name,id:s.id,script_name:s.script,class_name:s.className})),result_info:{per_page:100,count:3,total_count:3,page:1,total_pages:1}},{headers:{date:new Date(Date.now()+f.nowOffset).toUTCString()}});
   }
   else if(req.url.startsWith(CF+'/workflows/')){
    const name=new URL(req.url).pathname.split('/').at(req.url.includes('/instances?')?-2:-1),s=AFW_FIXED_WORKFLOWS.find(x=>x.name===name);assert.ok(s,req.url);
    if(req.url.includes('/instances?')&&(f.inventoryProbe||f.uploads.length>0&&f.nowOffset===0)){
     const own=s.name==='afw-own-qa-private-bootstrap',self={id:f.refs.initialInstanceId,status:'running',workflow_id:s.id};
     result=own&&f.inventoryMode!=='missing'?[self]:[];
     if(own&&f.inventoryMode==='terminal')result=[{...self,status:'complete'}];
     if(own&&f.inventoryMode==='waiting')result=[{...self,status:'waiting'}];
     if(own&&f.inventoryMode==='duplicate')result=[self,self];
     if(own&&f.inventoryMode==='wrong-id')result=[{...self,id:'afw-finite-initial-'+'b'.repeat(64)}];
     if(own&&f.inventoryMode==='foreign')result.push({id:'SYN-foreign',status:'running',workflow_id:s.id});
     if(!own&&f.inventoryMode==='other-active')result=[{id:'SYN-other',status:'waiting',workflow_id:s.id}];
    }else result=req.url.includes('/instances?')?(f.alarmMode==='active-workflow'?[{id:'SYN-active',status:'running',workflow_id:s.id}]:[]):{name:s.name,id:s.id,script_name:s.script,class_name:s.className};
    return respond({success:true,errors:[],messages:[],result,...Array.isArray(result)?{result_info:{per_page:100,count:result.length,total_count:result.length,page:1,total_pages:1}}:{}},{headers:{date:new Date(Date.now()+f.nowOffset).toUTCString()}});
   }
   else if(req.url.includes('/instances-v2?state=active&per_page=100')){
    if(['primary-retention','primary-late-headers'].includes(f.gateMode)){f.held='provider-read';await new Promise(resolve=>{f.release=resolve;});}
    return respond({success:true,errors:[],messages:[],result:f.alarmMode==='active-container'?[{id:'SYN'}]:[],result_info:{per_page:100}},{headers:{date:new Date(Date.now()+f.nowOffset).toUTCString()}});
   }
   else if(['/schedules','/tails'].some(p=>req.url.endsWith(p)))result=f.alarmMode==='schedule'||f.gateMode==='tails'&&req.url.endsWith('/tails')?[{id:'SYN'}]:[];
   else if(cleanupCheckpoint&&f.cleanupRestorePlan&&req.url===CF+'/workers/scripts/agent-friendly-web-delegated-canary/deployments'){
    assert.equal(req.method,'POST');const body=await req.text(),data=JSON.parse(body),p=f.cleanupRestorePlan;
    assert.deepEqual(data,{strategy:'percentage',versions:[{version_id:p.baselineVersionId,percentage:100}],annotations:{'workers/message':'afw-finite-initial-restore-'+p.recordHash}});
    assert.equal(f.providerRegistry.versions[p.baselineVersionId].id,p.baselineVersionId);
    const id='77777777-7777-4777-8777-777777777777';assert.notEqual(id,f.providerRegistry.pointer.id);
    f.restores.push({body,data});result={id,...data};f.restored=result;f.providerRegistry.pointer=structuredClone(result);f.pointerMode='restored';
    if(f.alarmMode==='restore-ack-lost')throw Error('SYN restore applied ACK lost');
   }
   else if(firstConnection&&f.uploads.length>1&&req.url===CF+'/workers/scripts/agent-friendly-web-delegated-canary/deployments'){
    assert.equal(req.method,'POST');const body=await req.text(),data=JSON.parse(body);assert.equal(data.versions[0].percentage,100);assert.ok(f.providerRegistry.versions[data.versions[0].version_id]);
    const id=f.activations.length===1?'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb':'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
    assert.notEqual(id,f.providerRegistry.pointer.id);
    f.activations.push({body,data});result={id,...data};f.providerRegistry.pointer=structuredClone(result);if(f.compactDeployment==='both')result={id};
   }
   else if(firstConnection&&f.uploads.length>1&&req.url===CF+'/workers/scripts/agent-friendly-web-delegated-canary/deployments?per_page=1')result={deployments:[structuredClone(f.providerRegistry.pointer)]};
   else if(firstConnection&&f.uploads.length>1&&req.url.includes('/workers/workers/agent-friendly-web-delegated-canary/versions/')&&f.providerRegistry.versions[new URL(req.url).pathname.split('/').at(-1)])result=structuredClone(f.providerRegistry.versions[new URL(req.url).pathname.split('/').at(-1)]);
   else if(req.url===CF+'/workers/scripts/agent-friendly-web-delegated-canary/deployments'){
    assert.equal(req.method,'POST');const body=await req.text(),data=JSON.parse(body);
    if(data.annotations?.['workers/message']?.startsWith('afw-finite-initial-activate-')){
     if(f.alarmMode==='activation-http-rejected')return respond({success:false,errors:[{code:10000,message:'SYN provider diagnostic'}],messages:[],result:null},{status:403,headers:{date:new Date(Date.now()+f.nowOffset).toUTCString()}});
     f.activations.push({body,data});f.activationAnnotation=data.annotations['workers/message'];
     result={id:'66666666-6666-4666-8666-666666666666',...data};if(firstConnection)f.providerRegistry.pointer=structuredClone(result);f.pointerMode=f.alarmMode==='activation-pointer-drift'?'foreign':'candidate';
     if(f.compactDeployment==='both')result={id:result.id};
     if(f.compactDeployment==='drift')result={id:'88888888-8888-4888-8888-888888888888'};
     if(f.compactDeployment==='partial')result={id:result.id,strategy:'percentage'};
     if(f.alarmMode==='activation-ack-bad')result.versions[0].percentage=99;
     if(f.alarmMode==='activation-held'){f.held='activation';await new Promise(resolve=>{f.release=resolve;});}
     if(f.alarmMode==='activation-ack-lost')throw Error('SYN activation applied ACK lost');
    }else{
     f.restores.push({body,data});result={id:'77777777-7777-4777-8777-777777777777',...data};f.restored=result;f.pointerMode='restored';
if(f.compactDeployment==='both')result={id:result.id};
     if(f.compactDeployment==='restore-drift')result={id:'99999999-9999-4999-8999-999999999999'};
     if(f.alarmMode==='restore-ack-lost')throw Error('SYN restore applied ACK lost');
    }
   }
   else if(req.url===CF+'/workers/scripts/agent-friendly-web-delegated-canary/deployments?per_page=1'){f.pointerReads++;if(f.phaseDrift&&++f.phaseObservation===2){if(f.phaseDrift==='schema')await f.db.prepare('DROP TABLE finite_preparation_issuer_fences').run();if(f.phaseDrift==='revision')await f.db.prepare('UPDATE site_projects SET revision=revision+1').run();if(f.phaseDrift==='owner')await f.db.prepare("UPDATE site_projects SET user_id='SYN drift'").run();if(f.phaseDrift==='configuration')f.phaseFault='configuration';if(f.phaseDrift==='original-open')f.ownerFault='original-open';if(f.phaseDrift==='pointer')f.phaseCurrent.receipt.deploymentId='11111111-1111-4111-8111-111111111111';if(f.phaseDrift==='grant')await f.db.prepare("UPDATE delegated_access_grants SET revoked_at=?").bind(new Date().toISOString()).run();if(f.phaseDrift==='exchange')await f.db.prepare('UPDATE delegated_access_grants SET exchanged_at=? WHERE id=?').bind(f.exchangeDrift.exchangedAt,f.exchangeDrift.grantId).run();}if(f.phaseCurrent)result={deployments:[{id:f.phaseCurrent.receipt.deploymentId,strategy:'percentage',versions:[{version_id:f.phaseCurrent.receipt.versionId,percentage:100}]}]};else if(f.pointerMode==='restored')result={deployments:[f.restored]};else if(f.pointerMode==='candidate'||f.pointerMode==='foreign'){
    f.activationPointerReads=(f.activationPointerReads??0)+1;
    const drift=f.alarmMode==='activation-second-pointer-drift'&&f.activationPointerReads===2;
    result={deployments:[{id:f.pointerMode==='foreign'||drift?'99999999-9999-4999-8999-999999999999':'66666666-6666-4666-8666-666666666666',strategy:'percentage',versions:[{version_id:f.uploaded.id,percentage:100}],annotations:{'workers/message':f.activationAnnotation}}]};
   }else result={deployments:[{id:mode==='baseline-drift'||mode==='pointer-drift'&&f.uploads.length||(f.gateMode==='canary-pointer'&&f.gateReached||f.gateMode==='final-pointer'&&f.pointerReads>=5)?'99999999-9999-4999-8999-999999999999':x.pin.deploymentId,strategy:'percentage',versions:[{version_id:x.pin.id,percentage:100}]}]};}
   else if(req.url===CF+'/workers/workers/agent-friendly-web-delegated-canary/versions?deploy=false'){
    assert.equal(req.method,'POST');assert.equal(req.headers.get('authorization'),'Bearer synthetic-native-publisher');assert.match(req.headers.get('content-type'),/^application\/json/);
    const body=await req.text(),data=JSON.parse(body);f.uploads.push({body,data});f.uploaded={...data,id:firstConnection&&f.uploads.length>1?(f.uploads.length===2?'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa':'cccccccc-cccc-4ccc-8ccc-cccccccccccc'):'55555555-5555-4555-8555-555555555555',urls:[],bindings:data.bindings.map(b=>b.type==='inherit'?{name:b.name,type:'secret_text'}:b)};
    if(firstConnection){assert(!f.providerRegistry.versions[f.uploaded.id],'synthetic publication requires a new version');f.providerRegistry.versions[f.uploaded.id]=structuredClone(f.uploaded);}
    result={id:mode==='ack-baseline'?x.pin.id:mode==='ack-qa'?UUID:mode==='ack-latest'?'latest':mode==='ack-invalid'?'not-a-uuid':f.uploaded.id};
    if(mode==='provider-version-envelope'){
     f.uploaded=canaryProviderVersion(f.uploaded);
     result={...Object.fromEntries(Object.entries(f.uploaded).filter(([key])=>key!=='modules')),
      number:174,created_on:'2026-12-08T23:17:31.200062Z',exports_reconciliation:{updated:['AfwOwnEventNode']}};
    }
    if(mode==='lost-http-ack')throw Error('SYN provider ACK lost after version creation');
    if(mode==='held-http'){f.held='fetch';await new Promise(resolve=>{f.release=resolve;});}
    if(mode==='held-body'){
     f.held='body';return new Response(new ReadableStream({start(controller){f.release=()=>{controller.enqueue(new TextEncoder().encode(JSON.stringify({success:true,errors:[],messages:[],result})));controller.close();};}}),{headers:{date:new Date().toUTCString(),'content-type':'application/json'}});
    }
   }else if(req.url===CF+'/workers/workers/agent-friendly-web-delegated-canary/versions/fd17aa4a-4b37-46b5-bea6-42f7f63436d8?include=modules'){
    if(mode==='donor-read-rejected')return respond({success:false,errors:[{message:'SYNTHETIC_SHOULD_NEVER_PERSIST'}],result:null},{status:403,headers:{date:new Date().toUTCString()}});
    if(mode==='parallel-upload-pair')f.donorStarted=true;
    result=structuredClone(x.metadata);result.id='fd17aa4a-4b37-46b5-bea6-42f7f63436d8';
    if(mode!=='missing-callback-donor-binding')result.bindings.push({name:'AFW_DOSSIER_FINITE_CALLBACK_SECRET',type:'secret_text'});
   }else if(req.url===CF+'/workers/workers/agent-friendly-web-delegated-canary/versions/55555555-5555-4555-8555-555555555555?include=modules'){assert.ok(f.uploaded);result=structuredClone(f.uploaded);
    if(f.ownerFault==='module')result.modules[0].content_base64='AAAA';
    if(f.ownerFault==='configuration')result.bindings.find(b=>b.name==='ACCESS_AUD').text='SYN drift';if(f.ownerFault==='original-open')result.bindings.find(b=>b.name==='AFW_DELEGATED_OAUTH_ENABLED').text='true';
    if(mode==='upload-readback-rejected')return respond({success:false,errors:[{message:'SYNTHETIC_SHOULD_NEVER_PERSIST'}],result:null},{status:404,headers:{date:new Date().toUTCString()}});
    if(mode==='wrong-uploaded-module'||f.alarmMode==='candidate-module'&&f.gateReached||f.alarmMode==='activation-completion-module'&&f.activations.length)result.modules[0].content_base64=Buffer.from(x.script).toString('base64');
    if(mode==='unexpected-container-name')result.containers[0].name='unexpected-container';
    if(mode==='missing-container-name'||f.alarmMode==='candidate-container-name'&&f.gateReached)delete result.containers[0].name;
    if(mode==='unlinked-container')delete result.exports.AfwOwnEventNode.container;
    if(mode==='qa-uploaded-module')result.modules[0].content_base64=Buffer.from('export default{};').toString('base64');
    if(mode==='literal-secret'||f.alarmMode==='candidate-secret'&&f.gateReached)result.bindings.find(b=>b.type==='secret_text').text='SYNTHETIC_SHOULD_NEVER_PERSIST';
    if(mode==='new-resource'||f.alarmMode==='candidate-resource'&&f.gateReached)result.bindings.find(b=>b.name==='AFW_FINITE_TRIAL_CONTROL').namespace_id='f'.repeat(32);
    if(mode==='new-class')result.exports.NewClass={type:'durable-object',storage:'sqlite'};
    if(mode==='new-migration')result.migrations=[];
    if(mode==='enabled-cache')result.exports.default.cache={enabled:true};
   }
   else if(f.noticePredecessor&&req.url===CF+'/workers/workers/agent-friendly-web-delegated-canary/versions/'+f.noticePredecessor.receipt.versionId+'?include=modules'){
    const {receipt,configuration}=f.noticePredecessor;
    result={...structuredClone(configuration),id:receipt.versionId,urls:[],modules:structuredClone(f.uploaded.modules)};
   }
   else if(f.phaseCurrent&&req.url===CF+'/workers/workers/agent-friendly-web-delegated-canary/versions/'+f.phaseCurrent.receipt.versionId+'?include=modules'){result={...structuredClone(f.phaseCurrent.configuration),id:f.phaseCurrent.receipt.versionId,urls:[],modules:structuredClone(f.uploaded.modules)};if(f.phaseFault==='module')result.modules[0].content_base64='AAAA';if(f.phaseFault==='configuration')result.bindings.find(b=>b.name==='ACCESS_AUD').text='SYN drift';if(f.phaseFault==='later')result.bindings.find(b=>b.name==='AFW_DOSSIER_MONITORING_OWNER_ENABLED').text='true';if(f.phaseFault==='empty-private'||f.phaseFault==='placeholder-private'){result.bindings.find(b=>b.name==='AFW_DOSSIER_EVENTS_POLICY').text=f.phaseFault==='empty-private'?'':'SYNTHETIC-PRIVATE-AFW_DOSSIER_EVENTS_POLICY';result.bindings.find(b=>b.name==='AFW_DOSSIER_EVENTS_ENABLED').text='true';}}
   else if(req.url===CF+'/workers/workers/agent-friendly-web-delegated-canary/versions/'+x.archive.id){assert.equal(req.method,'GET');result=structuredClone(x.archive);}
   else{assert.equal(req.method,'GET');assert.equal(req.url,CF+'/workers/workers/agent-friendly-web-delegated-canary/versions/2607abae-cec3-4e35-89eb-8b8572262b54?include=modules');result=structuredClone(x.metadata);f.baselineReads++;if(f.gateMode==='history'&&f.uploads.length>0)result.modules[0].content_base64=Buffer.from('SYN drift').toString('base64');
    if(f.baselineReads>=3){
     if(mode==='parallel-upload-pair'&&!f.uploads.length){
      for(let i=0;i<75&&!f.donorStarted;i++)await new Promise(resolve=>setTimeout(resolve,10));
      assert.equal(f.donorStarted,true);
     }
     if(mode==='baseline-read-rejected')return respond({success:false,errors:[{message:'SYNTHETIC_SHOULD_NEVER_PERSIST'}],result:null},{status:503,headers:{date:new Date().toUTCString()}});
     if(mode==='baseline-secret')result.bindings.find(b=>b.type==='secret_text').text='SYNTHETIC_SHOULD_NEVER_PERSIST';
     if(mode==='baseline-new-resource')result.bindings.find(b=>b.name==='OAUTH_KV').namespace_id='f'.repeat(32);
     if(mode==='baseline-unknown')result.assets={};
     if(mode==='baseline-cache')result.exports.default.cache={enabled:true};
     if(mode==='baseline-module')result.modules[0].content_base64=Buffer.from('export default{};').toString('base64');
    }
   }
   if(req.url===CF+'/tokens/verify'){
    if(f.gateMode==='custody'&&f.gateReached)result.status='disabled';
    if(mode==='short-cleanup-custody')result.expires_on=new Date(Date.parse(created)+1000000).toISOString();
    if(f.alarmMode==='custody-drift')result.expires_on=new Date(approval+60001).toISOString();
    f.tokenReads++;const role=req.headers.get('authorization')==='Bearer synthetic-native-reader'?'reader':'publisher';
    if(role==='publisher')f.publisherReads++;
    // The history guard also verifies the reader alone. Only enforce a
    // barrier at entry and after the final QA pointer, outside that guard.
    if(mode==='parallel-custody'&&(f.tokenReads<=2||f.qaReadsAfterUpload===2&&!f.activations.length)){
     const counts=f.pairCounts??={reader:0,publisher:0};
     const n=++counts[role];
     if(role==='reader'){
      for(let i=0;i<100&&counts.publisher<n;i++)await new Promise(resolve=>setTimeout(resolve,10));
      assert.ok(counts.publisher>=n,'publisher GET was serialized behind reader GET');
     }
    }
    if(mode==='first-'+role+'-refused'&&f.tokenReads<=2)
     return respond({success:false,errors:[{message:'synthetic error'}],result:null},{status:role==='reader'?403:503,headers:{date:new Date().toUTCString()}});
    if(mode==='publisher-revoked-before-send'&&role==='publisher'&&f.publisherReads>=3)result.status='disabled';
    if(mode===role+'-wrong-id')result.id='0'.repeat(32);
    if(mode===role+'-inactive')result.status='disabled';
    if(mode===role+'-expired')result.expires_on=new Date(Date.now()-1).toISOString();
    if(mode===role+'-not-before')result.not_before=new Date(Date.now()+60000).toISOString();
   }
   // Negative-only corruption of the actual fixed provider READ response.
   // Registry artifacts and native POST results remain their genuine originals.
   if(firstConnection&&f.connectionReadbackFault&&f.uploads.length>1){
    const fault=f.connectionReadbackFault,stage=f.activations.length===1?'upload':'activation',pointer=req.url===CF+'/workers/scripts/agent-friendly-web-delegated-canary/deployments?per_page=1',candidate=req.url===CF+'/workers/workers/agent-friendly-web-delegated-canary/versions/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa?include=modules';
    if(fault.startsWith(stage+'-')&&(pointer&&['upload-pointer','activation-pointer','activation-percentage','activation-version'].includes(fault)||candidate&&['upload-module','upload-config','upload-container-name','activation-config','activation-secret'].includes(fault))){
     f.connectionReadbackHits=(f.connectionReadbackHits??0)+1;
     if(fault.endsWith('-module'))result.modules[0].content_base64='AAAA';
     if(fault.endsWith('-config'))result.bindings.find(binding=>binding.name==='ACCESS_AUD').text='SYN readback mismatch';
     if(fault==='upload-container-name')delete result.containers[0].name;
     if(fault==='activation-secret')result.bindings.find(binding=>binding.type==='secret_text').text='SYN negative secret metadata';
     if(fault.endsWith('-pointer'))result.deployments[0].id='dddddddd-dddd-4ddd-8ddd-dddddddddddd';
     if(fault==='activation-percentage')result.deployments[0].versions[0].percentage=99;
     if(fault==='activation-version')result.deployments[0].versions[0].version_id='55555555-5555-4555-8555-555555555555';
    }
   }
   // The recovered registry also retains the exact historical rollback version.
   if(firstConnection&&req.method==='GET'&&result?.id!==x.pin.id&&
      req.url.startsWith(CF+'/workers/workers/agent-friendly-web-delegated-canary/versions/')&&
      Object.hasOwn(f.providerRegistry.versions,result?.id??''))result=canaryProviderVersion(result);
   value={success:true,errors:[],messages:[],result};
  }
  return respond(value,{headers:{date:new Date(Date.now()+f.nowOffset).toUTCString(),'x-ratelimit-remaining':'60'}});
 };
}
