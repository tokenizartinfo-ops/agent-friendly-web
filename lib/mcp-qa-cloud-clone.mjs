import {readQaPublisherResourceBacking} from './mcp-qa-first-publisher-resources.mjs';
import {requireQaCandidatePublicationPrepared} from './mcp-qa-first-publisher-preparation.mjs';
import {qaCandidateUploadProjection,qualifyQaPublishedCandidate,qaCandidateProjectionBlocker} from './mcp-qa-first-publisher-profile.mjs';
import {qualifyOwnClosedVersionMetadata,readOwnQaCandidateRuntime} from './mcp-qa-own-closed-readback.mjs';
import {createOwnQaCandidateReadbackApi,createOwnQaPublisherResourcesApi} from './mcp-qa-own-closed-api.mjs';
import {assertQaCandidatePublicationAdmission,assertQaCandidatePublicationClaim,claimQaCandidatePublicationOnce} from './mcp-qa-cloud-lifecycle-admission.mjs';
import {finiteSeedWire} from './mcp-qa-finite-seed-wire.mjs';
import {isDirectQaQueueIncident,isKnownQueueIncident} from './mcp-qa-event-subscriptions-incident.mjs';
import {createHash} from 'node:crypto';
import {QA_CLOUD_CLOSED_PINS as P} from './mcp-qa-cloud-runtime-pins.mjs';
import {assertHistoricalQaMigrationMetadata,qaClosedConfigurationHash} from './mcp-restoration-configuration.mjs';
import {QA_GITHUB_READ_BINDING,readQaGithubCredential} from './mcp-qa-github-read.mjs';
import {createOwnClosedReadbackApi} from './mcp-qa-own-closed-api.mjs';
import {readOwnClosedRuntime} from './mcp-qa-own-closed-readback.mjs';
import {validateQaNativeArtifact} from './mcp-qa-native-artifact.mjs';
import {validateQaNativeObservationResult} from './mcp-qa-native-observation-result.mjs';
import {createQaPreEntryCustodyContext,readQaPreEntryCustodyWorkflowParams,renderQaPreEntryCustodyModule,validateQaPreEntryCustodyReceipt} from './mcp-qa-finite-pre-entry-context.mjs';
import {assertFiniteInitialToken,finiteInitialCustodyAt} from './mcp-qa-finite-initial-custody-profile.mjs';
import {finiteCfEnvelope} from './mcp-qa-finite-custody.mjs';
import {RELEASE_TARGET} from './mcp-release-operator-policy.mjs';
import {normalizeProviderVersionD1Binding} from './mcp-qa-finite-provider-bindings.mjs';
import {AFW_FIXED_WORKFLOWS} from './mcp-fixed-terminal-workflows.mjs';
import {assertQaNativeObservationClaim,claimQaNativeObservationOnce,assertQaPreEntryCustodyClaim,claimQaPreEntryCustodyOnce,publishQaPreEntryCustodyReadyOnce,assertQaLifecycleWindow,remainingQaLifecycleWindow,assertQaLifecycleClaim,claimQaLifecycleOnce,isQaGithubBearerTransportValue} from './mcp-qa-cloud-lifecycle-admission.mjs';
const ROOT='/accounts/85d0d5dadac3341a564f22ce885e9eec',ORIGIN='https://api.cloudflare.com/client/v4',QA=P.qaClosed.name,BASE=P.qaClosed.id;
const CONFIG=['compatibility_date','compatibility_flags','main_module','containers','exports','limits','placement','usage_model','cache_options','assets','package_dependencies'];
const CUSTODY_READER='AFW_MCP_CLOSURE_READ_TOKEN',CUSTODY_PUBLISHER='AFW_MCP_CLOSURE_PUBLISH_TOKEN';
const temporaryVersionReadStatuses=new Set([500,502,503,504]);
// Recognize Cloudflare's validation categories without retaining response text.
function workerValidationReason(message){
 if(typeof message!=='string')return 'unclassified';
 const detail=message.slice(0,512).trimStart().replace(/^validation error:\s*/i,'');
 if(/^Script startup exceeded CPU time limit\b/i.test(detail))return 'startup_cpu_limit';
 if(/^Script startup exceeded memory limit\b/i.test(detail))return 'startup_memory_limit';
 if(/^(?:Uncaught\s+)?SyntaxError\b/.test(detail))return 'syntax_error';
 if(/^(?:Uncaught\s+)?(?:TypeError|ReferenceError|RangeError|EvalError)\b/.test(detail))return 'startup_exception';
 if(/^(?:Uncaught\s+)?(?:Error:\s*)?(?:No such module|Could not resolve module)\b/i.test(detail))return 'module_resolution_error';
 return 'unclassified';
}
// Only own data descriptors can contribute to the bounded diagnostic.
function providerErrorDetails(envelope,inspectValidation){
 const data=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
 if(!envelope||Object.getPrototypeOf(envelope)!==Object.prototype||data(envelope,'success')!==false)return null;
 const errors=data(envelope,'errors'),messages=data(envelope,'messages');
 if(!Array.isArray(errors)||!Array.isArray(messages)||errors.length<1||errors.length>8)return null;
 const errorCodes=new Set(),reasons=new Set();
 for(let i=0;i<errors.length;i++){
  const error=data(errors,String(i));if(!error||Object.getPrototypeOf(error)!==Object.prototype)return null;
  const code=data(error,'code');if(!Number.isSafeInteger(code)||code<0||code>2147483647)return null;
  errorCodes.add(code);
  if(inspectValidation&&code===10021)reasons.add(workerValidationReason(data(error,'message')));
 }
 const validationReason=reasons.size===0?null:reasons.size===1?reasons.values().next().value:'unclassified';
 return {errorCodes:[...errorCodes],validationReason};
}
const fail=()=>{throw Error('Closed QA cloud clone unavailable');};
const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(v);
function exact(o,keys){if(!o||Object.getPrototypeOf(o)!==Object.prototype||Reflect.ownKeys(o).length!==keys.length)fail();return Object.fromEntries(keys.map(k=>{const d=Object.getOwnPropertyDescriptor(o,k);if(!d?.enumerable||!Object.hasOwn(d,'value'))fail();return[k,d.value];}));}
function closed(v,id,tag){
 const pin=P.qaClosed;
 if(v?.id!==id||v.main_module!==pin.module.name||!Array.isArray(v.modules)||v.modules.length!==1||!Array.isArray(v.bindings)||v.bindings.length!==pin.bindingCount||new Set(v.bindings.map(b=>b.name)).size!==pin.bindingCount||!Array.isArray(v.urls)||v.urls.length)fail();
 assertHistoricalQaMigrationMetadata(v);
 const m=v.modules[0];if(m?.name!==pin.module.name||m.content_type!=='application/javascript+module'||typeof m.content_base64!=='string')fail();
 const bytes=Buffer.from(m.content_base64,'base64');if(bytes.toString('base64')!==m.content_base64||bytes.length!==pin.module.bytes||createHash('sha256').update(bytes).digest('hex')!==pin.module.sha256||qaClosedConfigurationHash(v)!==pin.configurationHash)fail();
 const flags=v.bindings.filter(b=>b.name?.startsWith('AFW_')&&b.name.endsWith('_ENABLED'));
 if(flags.length!==pin.flagCount||flags.some(b=>b.type!=='plain_text'||b.text!=='false'))fail();
 for(const b of v.bindings)if(typeof b.name!=='string'||b.type==='secret_text'&&(Reflect.ownKeys(b).length!==2||Reflect.ownKeys(b).some(k=>!['name','type'].includes(k))))fail();
 if(tag!==undefined&&v.annotations?.['workers/tag']!==tag)fail();return v;
}
function custodyWrapper(artifact,admission){
 const a=exact(artifact,['sourceRevision','bytes','sha256','base64']);
 if(a.sourceRevision!==admission.sourceRevision||a.sha256!==admission.wrapperSha256||
    !Number.isSafeInteger(a.bytes)||a.bytes<1||a.bytes>131072||
    typeof a.base64!=='string'||a.base64.length!==4*Math.ceil(a.bytes/3))fail();
 const bytes=Buffer.from(a.base64,'base64');
 if(bytes.length!==a.bytes||bytes.toString('base64')!==a.base64||
    createHash('sha256').update(bytes).digest('hex')!==a.sha256)fail();
 return a;
}

const historyDatabase=Object.freeze({name:'RELEASE_DB',type:'d1',id:RELEASE_TARGET.databaseId});
const historyNode=Object.freeze({name:'AFW_RELEASE_EVENTS_NODE',type:'durable_object_namespace',
 class_name:'AfwOwnEventNode',script_name:RELEASE_TARGET.workerName,namespace_id:RELEASE_TARGET.namespaceId});
function closedCustodyProfile(v,id,tag,mountsGithub){
 if(!mountsGithub)return closed(v,id,tag);
 if(!Array.isArray(v?.bindings))fail();
 const github=v.bindings.filter(binding=>binding.name===QA_GITHUB_READ_BINDING);
 if(github.length!==1||github[0].type!=='secret_text'||
    Reflect.ownKeys(github[0]).length!==2||!Object.hasOwn(github[0],'name')||!Object.hasOwn(github[0],'type'))fail();
 for(const expected of [historyDatabase,historyNode]){
  const found=v.bindings.filter(b=>b.name===expected.name);
  if(found.length!==1)fail();
  const b=exact(expected===historyDatabase?normalizeProviderVersionD1Binding(found[0]):found[0],Object.keys(expected));
  if(Object.entries(expected).some(([k,value])=>b[k]!==value))fail();
 }
 const extras=new Set([QA_GITHUB_READ_BINDING,historyDatabase.name,historyNode.name]);
 return closed({...v,bindings:v.bindings.filter(binding=>!extras.has(binding.name))},id,tag);
}

/** Fixed immutable historical profile validation only, without a transport capability. */
export function validateQaClosedBaseVersion(value){return closed(value,BASE);}
/** Trusted Node entry point only. Fixed literal-copy operation; no public target, mode or policy. */
export async function runQaClosedCloudClone(options){return runQaCloudOperation(options,false);}
/** Fixed metadata-only native operation; never ARM or owner-data authority. */
export async function runQaNativeMetadataObservation(options){return runQaCloudOperation(options,true);}
/** Fixed QA-only custody observation. No notice, permission, or release write. */
export async function runQaClosedCustodyObservation(options){return runQaCloudOperation(options,true,true);}
export async function runQaCandidatePublication(options){return runQaCloudOperation(options,false,false,true);}
async function runQaCloudOperation(options,native,custody=false,publication=false){
 const mountsGithub=custody&&options!=null&&Object.hasOwn(options,'githubReadCredential');
 const optionKeys=['admission','credential','githubCredential','fetchImpl','now',...(native?['artifact']:[]),
  ...(custody?['readerCredential','publisherCredential']:[]),...mountsGithub?['githubReadCredential']:[],
  ...(publication?['prepared','prepareOnly']:[])];
 const o=exact(options,optionKeys),{admission,credential,githubCredential,fetchImpl,now,readerCredential,publisherCredential}=o;
 if(typeof credential!=='string'||!/^[A-Za-z0-9_-]{20,512}$/.test(credential)||!isQaGithubBearerTransportValue(githubCredential)||typeof fetchImpl!=='function'||typeof now!=='function')fail();
 if(custody&&([readerCredential,publisherCredential].some(value=>typeof value!=='string'||!/^[A-Za-z0-9_-]{20,512}$/.test(value))||
    new Set([credential,readerCredential,publisherCredential]).size!==3))fail();
 if(mountsGithub&&(readQaGithubCredential({[QA_GITHUB_READ_BINDING]:o.githubReadCredential})===githubCredential||
    [credential,readerCredential,publisherCredential].includes(o.githubReadCredential)))fail();
 if(publication&&(typeof o.prepareOnly!=='boolean'))fail();
 const materials=publication?requireQaCandidatePublicationPrepared(o.prepared,admission,{credential,githubToken:githubCredential,fetchImpl,now}):null;
 const commandPurpose=publication?'afw.qa-candidate-publication-command.v1':custody?'afw.qa-pre-entry-custody-command.v1':native?'afw.qa-native-observation-command.v1':'afw.qa-closed-lifecycle-command.v1';
 if(admission?.purpose!==commandPurpose)fail();
 assertQaLifecycleWindow(admission,'cleanup');
 const wrapper=custody?custodyWrapper(o.artifact,admission):
  native?validateQaNativeArtifact({artifact:o.artifact,sourceRevision:admission.sourceRevision}):null;
 const claimOnce=publication?claimQaCandidatePublicationOnce:custody?claimQaPreEntryCustodyOnce:native?claimQaNativeObservationOnce:claimQaLifecycleOnce;
 const assertClaim=publication?assertQaCandidatePublicationClaim:custody?assertQaPreEntryCustodyClaim:native?assertQaNativeObservationClaim:assertQaLifecycleClaim;
 const custodyContext=custody?createQaPreEntryCustodyContext({sourceRevision:admission.sourceRevision,
  releaseZipSha256:admission.releaseZipSha256,startAt:admission.createdAt,expiresAt:admission.expiresAt}):null;
 let wall=now(),mono=performance.now(),poisoned=false;
 if(!Number.isSafeInteger(wall)||wall<0||!Number.isFinite(mono)||mono<0)fail();
 let uploadProjection=null,publicationReadback=null,preparedOnly=false,preparationBlocker=null;
 const versionReadFailures=[];
 let stage='admission',candidate=null,activationDeployment=null,restorationDeployment=null,claimAck=false,candidateObserved=false,restorationAcknowledged=false,finalReadback=null,uncertain=false,conflict=false,normal=false,providerChecked=false,otherIncidentCount=0,eventSubscriptionIncidentExcluded=false,failureStage=null,cleanupFailureStage=null;
 const posts={upload:0,activate:0,restore:0,...native?{createWorkflow:0,terminateWorkflow:0}:{}},outcomes={upload:'not_sent',activate:'not_sent',restore:'not_sent',...native?{createWorkflow:'not_sent',terminateWorkflow:'not_sent'}:{}},reads={nominal:0,cleanup:0};
 const effectNames=native?['upload','activate','createWorkflow','restore','terminateWorkflow']:['upload','activate','restore'];
 const effectHttp=native||publication?Object.fromEntries(effectNames.map(k=>[k,{httpStatus:null,errorCodes:[]}])):null;let settled=false;
 const credentialPreflight=custody?{reader:{httpStatus:null,verified:false},publisher:{httpStatus:null,verified:false}}:null;
 const tokenVerifyUrl=ORIGIN+ROOT+'/tokens/verify';
 let instanceReadStage=null;
 let expectedModules=null,workflowStatus='not_created',nativeResult=null,workflowCreateAcknowledged=false,workflowCleanupFailure=false,externalStartReady=false,externalInstanceObserved=false,subBudget=null;
 const spec=AFW_FIXED_WORKFLOWS[2],workflowPath='/workflows/'+spec.name;
 const observationId=custody?custodyContext.id:admission.intentId;
 const instanceId=(custody?'afw-qa-custody-':'afw-qa-arm-')+observationId,instancePath=workflowPath+'/instances/'+instanceId;
 const operation=custody?'inspect_pre_entry_custody':'inspect_closed_quiescence';
 const params=JSON.stringify({operation,observationId});
 const message=(publication?'AFW finite QA candidate ':custody?'AFW closed QA custody ':native?'AFW closed native metadata ':'AFW closed QA clone ')+admission.intentId;
 const check=(phase,margin=0)=>{
  const c=exact(options,optionKeys);if(Object.keys(o).some(k=>c[k]!==o[k])||poisoned)fail();
  let w,m;try{w=now();m=performance.now();}catch{poisoned=true;fail();}
  if(!Number.isSafeInteger(w)||w<wall||!Number.isFinite(m)||m<mono){poisoned=true;fail();}wall=w;mono=m;
  assertQaLifecycleWindow(admission,phase,margin);if(subBudget&&(subBudget.closed||w>=subBudget.wallEnd||m>=subBudget.monoEnd))fail();return w;
 };
 // Each request has its own abort, but all authorization ends at the original N1/R1.
 async function json(phase,method,url,body,publicStatus=false,allowAbsent=false,effectKind=null,verifyRole=null,versionRead=null){
  if(verifyRole!==null&&(!custody||phase!=='nominal'||method!=='GET'||url!==tokenVerifyUrl||
    publicStatus||allowAbsent||body!==undefined||effectKind!==null||!Object.hasOwn(credentialPreflight,verifyRole)))fail();
  const requestCredential=verifyRole==='reader'?readerCredential:verifyRole==='publisher'?publisherCredential:credential;
  let timer,reader,httpStatus=null,requestOpen=true;const observesEffect=effectHttp!==null&&effectKind!==null;const abort=new AbortController(),began=check(phase),origin=mono;
  const localBudget=subBudget,duration=Math.min(5000,remainingQaLifecycleWindow(admission,phase),localBudget?Math.min(localBudget.wallEnd-wall,localBudget.monoEnd-mono):Infinity);
  if(duration<1)fail();
  const current=()=>{check(phase);if(abort.signal.aborted||localBudget?.closed||wall-began>=duration||mono-origin>=duration)fail();};
  const observeVersionRead=value=>{if(versionRead&&requestOpen&&!abort.signal.aborted)versionRead.stage=value;};
  try{
   const stopped=new Promise((_,reject)=>{timer=setTimeout(()=>{observeVersionRead('timeout');abort.abort();reject(Error('Closed QA request stopped'));},duration);});
   const work=async()=>{
    current();if(method==='GET'&&++reads[phase]>128)fail();
    const headers={Accept:'application/json','Cache-Control':'no-cache'};if(!publicStatus)headers.Authorization='Bearer '+requestCredential;
    if(body!==undefined)headers['Content-Type']='application/json';
    const serialized=body===undefined?undefined:JSON.stringify(body);current();
    observeVersionRead('transport');
    const r=await fetchImpl(url,{method,redirect:'error',cache:'no-store',headers,signal:abort.signal,...(serialized===undefined?{}:{body:serialized})});
    // Observation precedes validation; the classification latch below stays after current().
    if(observesEffect&&requestOpen&&!settled&&!abort.signal.aborted&&r instanceof Response){
     const observed=Object.getOwnPropertyDescriptor(Response.prototype,'status').get.call(r);
     if(Number.isSafeInteger(observed)&&observed>=100&&observed<=599)effectHttp[effectKind].httpStatus=observed;
    }
    observeVersionRead('response');
    current();
    if(!(r instanceof Response))fail();httpStatus=r.status;
    if(versionRead){
     versionRead.httpStatus=httpStatus;
     versionRead.retryAfter=r.headers.has('retry-after');
    }
    if(verifyRole)credentialPreflight[verifyRole].httpStatus=httpStatus;
    const absent=allowAbsent&&r.status===404,rejected=r.status!==200&&!(effectKind==='createWorkflow'&&r.status===201)&&!absent;
    if(rejected&&!observesEffect){observeVersionRead('http');fail();}
    observeVersionRead('headers');
    if(!(r.headers.get('content-type')??'').toLowerCase().startsWith('application/json'))fail();
    if(!publicStatus){const date=Date.parse(r.headers.get('date')??'');if(!Number.isFinite(date)||Math.abs(wall-date)>5000||r.headers.has('age')&&r.headers.get('age')!=='0'||['HIT','REVALIDATED','STALE','UPDATING'].includes(r.headers.get('cf-cache-status')?.toUpperCase()))fail();}
    const cap=verifyRole||rejected&&observesEffect?8192:publicStatus?131072:4194304,length=r.headers.get('content-length');
    if(length!==null&&(!/^\d+$/.test(length)||Number(length)>cap)||!r.body)fail();
    observeVersionRead('body');
    reader=r.body.getReader();let size=0;const chunks=[];
    while(true){current();const b=await reader.read();current();if(b.done)break;if(!(b.value instanceof Uint8Array)||(size+=b.value.length)>cap)fail();chunks.push(b.value);}
    const e=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks,size)));current();
    observeVersionRead('envelope');
    if(observesEffect&&size<=8192&&requestOpen&&!settled&&!abort.signal.aborted){
     const diagnostic=effectHttp[effectKind];
     const details=providerErrorDetails(e,publication&&effectKind==='upload'&&httpStatus===400);
     diagnostic.errorCodes=details?.errorCodes??[];
     if(details?.validationReason){
      const rayId=r.headers.get('cf-ray');
      diagnostic.validation=Object.freeze({
       reason:details.validationReason,
       rayId:rayId&&/^[0-9a-f]{16}(?:-[A-Z]{3})?$/.test(rayId)?rayId:null,
      });
     }
    }
    if(rejected)fail();
    if(publicStatus)return e;
    if(absent){if(e?.success!==false||!Array.isArray(e.errors)||!e.errors.length||e.errors.length>8||!Array.isArray(e.messages))fail();return null;}
    // The token endpoint can include a successful informational message.
    if(verifyRole){if(e?.messages?.length>16)fail();return finiteCfEnvelope(e);}
    // Workers Scripts lists use null for both empty diagnostics. Accept
    // that exact paired shape only for this one-row read, never for a
    // write, an individual version, or an incomplete/error response.
    if(phase==='nominal'&&method==='GET'&&httpStatus===200&&
       url===ORIGIN+ROOT+'/workers/scripts/'+QA+'/versions?per_page=1'&&
       e?.success===true&&e.errors===null&&e.messages===null&&
       e.result_info?.page===1&&e.result_info.per_page===1&&e.result_info.count===1&&
       Array.isArray(e.result?.items)&&e.result.items.length===1)return e.result;
    if(!e||Object.getPrototypeOf(e)!==Object.prototype||e.success!==true||!Array.isArray(e.errors)||e.errors.length||!Array.isArray(e.messages)||e.messages.length||!Object.hasOwn(e,'result'))fail();
    return e.result;
   };
   const v=await Promise.race([work(),stopped]);current();return v;
  }catch{if(effectKind){const kind=effectKind;outcomes[kind]=httpStatus!==null&&httpStatus>=400&&httpStatus<500?'denied':'unknown';if(outcomes[kind]==='unknown')uncertain=true;}fail();}
  finally{
   requestOpen=false;clearTimeout(timer);abort.abort();
   if(reader){if(observesEffect){try{void Promise.resolve(reader.cancel()).catch(()=>{});}catch{/* Best effort; never replace failure or wait for cancellation. */}}else void reader.cancel().catch(()=>{});}
  }
 }
 const read=async(phase,path,query,versionRead=null)=>{const u=new URL(ORIGIN+ROOT+path);for(const[k,v]of Object.entries(query??{}))u.searchParams.set(k,String(v));return json(phase,'GET',u.href,undefined,false,false,null,null,versionRead);};
 async function readQaVersion(role){
  const versionId=role==='baseline'?BASE:candidate;
  const path='/workers/workers/'+QA+'/versions/'+versionId;
  // A new inactive version may briefly be unreadable. Repeat only its exact
  // GET, never the upload, the live read, a workflow, or a cleanup operation.
  const inactiveCustody=custody&&role==='candidate'&&stage==='inactive_readback'&&
   claimAck&&posts.upload===1&&outcomes.upload==='acknowledged'&&posts.activate===0;
  if(!publication&&!inactiveCustody)return read('nominal',path,{include:'modules'});
  const reserve=inactiveCustody?180000:0;
  for(let attempt=1;attempt<=2;attempt++){
   const observation={role,attempt,stage:'window',httpStatus:null,retryAfter:false};
   try{return await read('nominal',path,{include:'modules'},observation);}
   catch(error){
    versionReadFailures.push(Object.freeze({...observation}));
    const temporary=observation.stage==='transport'||observation.stage==='timeout'||
     observation.stage==='http'&&(temporaryVersionReadStatuses.has(observation.httpStatus)||
      role==='candidate'&&observation.httpStatus===404);
    // Only a read of the same exact version can be repeated within the original window.
    if(attempt===2||!temporary||observation.retryAfter)throw error;
    check('nominal',5250);
    if(inactiveCustody&&remainingQaLifecycleWindow(admission,'nominal')<reserve+5250)throw error;
    await new Promise(resolve=>setTimeout(resolve,250));
    check('nominal',5000);
    if(inactiveCustody&&remainingQaLifecycleWindow(admission,'nominal')<reserve+5000)throw error;
   }
  }
  fail();
 }
 async function verifyCustodyInputs(){
  const at=check('nominal',180000),profile=finiteInitialCustodyAt(at);
  if(profile.endAt<admission.cleanupExpiresAt)fail();
  for(const role of ['reader','publisher']){
   const result=await json('nominal','GET',tokenVerifyUrl,undefined,false,false,null,role);
   if(assertFiniteInitialToken(result,profile[role],check('nominal',180000))<admission.cleanupExpiresAt)fail();
   credentialPreflight[role].verified=true;
  }
 }
 const active=async(phase,role='qa')=>{
  const pin=role==='qa'?P.qaClosed:P[role];if(!pin||!['qa','canary','operator'].includes(role)||phase==='cleanup'&&role!=='qa')fail();
  const r=await read(phase,'/workers/scripts/'+pin.name+'/deployments',{per_page:1}),d=r?.deployments?.[0];
  if(r?.deployments?.length!==1||!uuid(d.id)||d.strategy!=='percentage'||d.versions?.length!==1||d.versions[0].percentage!==100||!uuid(d.versions[0].version_id))fail();
  return{versionId:d.versions[0].version_id,deploymentId:d.id,message:d.annotations?.['workers/message']??null};
 };
 // A freshly acknowledged deployment can take time to reach the read endpoint.
 // Read again only while the exact previous pointer is visible, within the original window.
 const activeAfter=async(phase,previous)=>{
  let result=await active(phase);
  if(!previous)return result;
  for(const delay of [200,400,800]){
   if(result.deploymentId!==previous.deploymentId||result.versionId!==previous.versionId||result.message!==previous.message)break;
   check(phase,delay+1);
   await new Promise(resolve=>setTimeout(resolve,delay));
   result=await active(phase);
  }
  return result;
 };
 const post=async(kind,path,body,query)=>{
  const phase=['restore','terminateWorkflow'].includes(kind)?'cleanup':'nominal';check(phase);
  if(!claimAck||posts[kind]!==0)fail();if(phase==='nominal')assertClaim(admission);
  posts[kind]++;outcomes[kind]='sent';const u=new URL(ORIGIN+ROOT+path);for(const[k,v]of Object.entries(query??{}))u.searchParams.set(k,String(v));
  const v=await json(phase,kind==='terminateWorkflow'?'PATCH':'POST',u.href,body,false,false,kind);outcomes[kind]='received';return v;
 };
 async function snapshot(phase,published=false){
  check(phase);
  // The existing GET-only allowlist is not broadened by this writer.
  const stop=new AbortController(),remaining=Math.min(120000,remainingQaLifecycleWindow(admission,phase),subBudget?Math.min(subBudget.wallEnd-wall,subBudget.monoEnd-mono):Infinity);
  let c,rejectPhase;
  const expired=new Promise((_,reject)=>{rejectPhase=reject;});
  const phaseTimer=setTimeout(()=>{stop.abort();c?.close();rejectPhase(Error('Closed QA snapshot stopped'));},Math.max(1,Math.floor(remaining)));
  try{
   const candidateFacts=published?{versionId:candidate,deploymentId:activationDeployment,descriptor:materials.descriptor,moduleBase64:materials.bytes.toString('base64'),intentId:admission.intentId}:null;
   const factory=published?createOwnQaCandidateReadbackApi:createOwnClosedReadbackApi;
   c=factory({credential,now,...published?{candidateVersionId:candidate}:{},fetchImpl:async(url,init)=>{check(phase);if(++reads[phase]>128||stop.signal.aborted)fail();return fetchImpl(url,{...init,signal:AbortSignal.any([init.signal,stop.signal])});}});
   const proof=await Promise.race([(published?readOwnQaCandidateRuntime:readOwnClosedRuntime)({...published?{candidate:candidateFacts}:{},request:async q=>{check(phase);const v=await c.request(q);check(phase);return v;},now}),expired]);c.assertCurrent();if(proof.purpose!==(published?'afw.own-qa-candidate-readback.v1':'afw.own-closed-readback.v1')||proof.status!==(published?'qa_candidate_published':'closed')||proof.operationalReadiness!==false||proof.authorizesEffects!==false)fail();check(phase);return proof;
  }finally{c?.close();clearTimeout(phaseTimer);stop.abort();}
 }

 async function publicationResources(){
  const api=createOwnQaPublisherResourcesApi({credential,now,fetchImpl:async(url,init)=>{check('nominal');if(++reads.nominal>128)fail();return fetchImpl(url,init);}});
  try{return await readQaPublisherResourceBacking({read:async(path,query)=>{check('nominal');const e=await api.request({method:'GET',path:ROOT+path,query});check('nominal');return{value:finiteCfEnvelope(e),info:e.result_info};},assertCurrent:()=>check('nominal'),now});}finally{api.close();}
 }
 async function currentPublicationSource(minimumRemaining=180000){
  if(!publication)return;
  const originStage=stage;
  const sourceGuard=()=>{
   if(minimumRemaining)stage=posts.upload?'inactive_source_margin':'publication_source_margin';
   check('nominal',minimumRemaining);
   stage=originStage;
  };
  sourceGuard();assertQaCandidatePublicationAdmission(admission);
  const gh=finiteSeedWire({fetchImpl,now,signal:AbortSignal.timeout(Math.max(1,Math.floor(remainingQaLifecycleWindow(admission,'nominal')))),credential:githubCredential,origin:'https://api.github.com/repos/tokenizartinfo-ops/agent-friendly-web',check:()=>check('nominal'),duration:5000,limit:32768,requests:3});
  try{
   const r=await gh.request('/git/ref/heads/main');if(r.value.ref!=='refs/heads/main'||r.value.object?.type!=='commit'||r.value.object.sha!==admission.sourceRevision)fail();
   const c=(await gh.request('/issues/comments/'+admission.commentId)).value;
   const actor=v=>v?.id===290715446&&v.login==='tokenizartinfo-ops'&&v.type==='User';
   if(String(c.id)!==admission.commentId||!actor(c.user)||c.author_association!=='OWNER'||c.issue_url!=='https://api.github.com/repos/tokenizartinfo-ops/agent-friendly-web/issues/497'||Date.parse(c.created_at)!==admission.createdAt||c.updated_at!==c.created_at||c.body!=='/afw-qa-candidate-publish v1 '+admission.sourceRevision+' '+admission.releaseZipSha256+' '+admission.draftRunId+' '+admission.custodyRunId)fail();
   const run=(await gh.request('/actions/runs/'+admission.runId)).value;
   if(String(run.id)!==admission.runId||run.run_attempt!==1||run.head_sha!==admission.sourceRevision||run.head_branch!=='main'||run.event!=='issue_comment'||run.path!=='.github/workflows/afw-qa-first-candidate-publisher.yml'||run.status!=='in_progress'||run.conclusion!==null||!actor(run.actor)||!actor(run.triggering_actor)||[run.repository,run.head_repository].some(repo=>repo?.id!==1347578006||repo.full_name!=='tokenizartinfo-ops/agent-friendly-web'))fail();
   sourceGuard();
  }finally{gh.close();}
 }
 async function publicationCustodyVersion(){
  const w=materials.custodyWitness,context=w.context;
  if(w.githubReadVerified!==true||w.historicalGrantVerified!==true||w.expiresAt<=admission.cleanupExpiresAt||w.expiresAt<=check('nominal')||
     context.sourceRevision!==admission.sourceRevision||context.releaseZipSha256!==admission.releaseZipSha256||
     w.versionId!==materials.candidateEvidence.candidateVersionId||w.versionId===BASE)fail();
  const expectedMessage='AFW closed QA custody '+w.intentId;
  const deployment=await read('nominal','/workers/scripts/'+QA+'/deployments/'+w.activationDeploymentId);
  const activated=Date.parse(deployment?.created_on);
  if(deployment?.id!==w.activationDeploymentId||deployment.strategy!=='percentage'||
     deployment.annotations?.['workers/message']!==expectedMessage||
     !Array.isArray(deployment.versions)||deployment.versions.length!==1||
     deployment.versions[0].version_id!==w.versionId||deployment.versions[0].percentage!==100||
     !Number.isSafeInteger(activated)||activated<context.startAt||activated>w.queuedAt)fail();
  const v=await read('nominal','/workers/workers/'+QA+'/versions/'+w.versionId,{include:'modules'});
  if(v?.id!==w.versionId||v.main_module!=='index.mjs'||!Array.isArray(v.modules)||v.modules.length!==3||
     v.annotations?.['workers/tag']!==w.intentId||
     v.annotations['workers/message']!==undefined&&v.annotations['workers/message']!==expectedMessage)fail();
  const modules=new Map();
  for(const sourceModule of v.modules){
   const m=exact(sourceModule,['name','content_type','content_base64']);
   if(modules.has(m.name)||m.content_type!=='application/javascript+module'||typeof m.content_base64!=='string')fail();
   modules.set(m.name,m);
  }
  const wrapper=modules.get('index.mjs')?.content_base64,encoded=modules.get('pre-entry-custody-context.mjs')?.content_base64;
  if(wrapper===undefined||encoded!==Buffer.from(renderQaPreEntryCustodyModule(context)).toString('base64'))fail();
  custodyWrapper({sourceRevision:context.sourceRevision,base64:wrapper,bytes:Buffer.from(wrapper,'base64').length,sha256:w.wrapperSha256},
   {sourceRevision:admission.sourceRevision,wrapperSha256:w.wrapperSha256});
  closedCustodyProfile({...v,main_module:P.qaClosed.module.name,modules:[modules.get(P.qaClosed.module.name)]},w.versionId,w.intentId,true);
  if([CUSTODY_READER,CUSTODY_PUBLISHER].some(name=>v.bindings.find(b=>b.name===name)?.type!=='secret_text'))fail();
  check('nominal',180000);return w.versionId;
 }
 function candidateProfile(v){
  if(publication)return qualifyQaPublishedCandidate(v,{versionId:candidate,descriptor:materials.descriptor,moduleBase64:materials.bytes.toString('base64'),intentId:admission.intentId});
  if(!native)return closed(v,candidate,admission.intentId);
  if(v?.id!==candidate||v.main_module!=='index.mjs'||!Array.isArray(v.modules)||v.modules.length!==3||v.annotations?.['workers/tag']!==admission.intentId)fail();
  const names=new Set();
  for(const m of v.modules){const q=exact(m,['name','content_type','content_base64']),e=expectedModules.find(x=>x.name===q.name);if(!e||names.has(q.name)||q.content_type!==e.content_type||q.content_base64!==e.content_base64)fail();names.add(q.name);}
  closedCustodyProfile({...v,main_module:P.qaClosed.module.name,modules:[v.modules.find(m=>m.name===P.qaClosed.module.name)]},
   candidate,admission.intentId,mountsGithub);
 }
 function beginBudget(max,reserve,bestEffort){
  check('cleanup');const left=remainingQaLifecycleWindow(admission,'cleanup'),available=left-reserve,duration=Math.min(max,bestEffort?left:available);if(duration<=0)fail();
  subBudget={wallEnd:wall+duration,monoEnd:mono+duration,closed:false};
 }
 function endBudget(){if(subBudget)subBudget.closed=true;subBudget=null;}
 async function budget(max,reserve,fn){beginBudget(max,reserve,false);try{return await fn();}finally{endBudget();}}
 async function definition(phase){
  const d=await read(phase,workflowPath);
  if(d?.id!==spec.id||d.name!==spec.name||d.script_name!==QA||d.class_name!==spec.className||d.script_deleted===true||d.schedules!==undefined&&(!Array.isArray(d.schedules)||d.schedules.length))fail();
 }
 async function ownInstance(phase,absent=false){
  instanceReadStage='transport_or_envelope';
  const r=await json(phase,'GET',ORIGIN+ROOT+instancePath,undefined,false,absent);
  if(r===null&&absent){instanceReadStage='absent';return null;}
  instanceReadStage='instance_shape';
  if(!r||!['queued','running','waiting','complete','errored','terminated','paused','waitingForPause','rollingBack'].includes(r.status))fail();
  instanceReadStage='selector_shape';
  // Cloudflare describes params as an object, while retained instances can return JSON text.
  // Both forms must bind exactly to the same admitted operation and observation.
  let p;
  try{
   if(typeof r.params!=='string'&&!custody)fail();
   p=custody?readQaPreEntryCustodyWorkflowParams(r.params):exact(JSON.parse(r.params),['operation','observationId']);
  }catch{fail();}
  if(p.operation!==operation||p.observationId!==observationId){
   instanceReadStage='selector_mismatch';conflict=true;fail();
  }
  instanceReadStage='matched';
  workflowStatus=r.status;return r;
 }
 async function observeNative(){
  stage='workflow_definition';await definition('nominal');
  stage='workflow_absence';if(await ownInstance('nominal',true)!==null){conflict=true;fail();}
  const observedFrom=check('nominal');
  if(custody){
   stage='external_start_ready';
   check('nominal',60000);
   const ready=await publishQaPreEntryCustodyReadyOnce({admission,credential:githubCredential,fetchImpl});
   if(ready.claimed!==true||ready.intentId!==admission.intentId)fail();
   externalStartReady=true;
  }else{
   stage='workflow_create';
   const ack=await post('createWorkflow',workflowPath+'/instances',{instance_id:instanceId,params});
   if(ack?.id!==instanceId||ack.workflow_id!==spec.id||typeof ack.version_id!=='string'||ack.version_id.length<1||ack.version_id.length>256){uncertain=true;fail();}
   workflowCreateAcknowledged=true;outcomes.createWorkflow='acknowledged';
  }
  stage='workflow_observation';
  const began=check('nominal'),origin=mono,limit=custody?55000:20000,attempts=custody?40:12;
  const duration=Math.min(limit,remainingQaLifecycleWindow(admission,'nominal'));
  subBudget={wallEnd:began+duration,monoEnd:origin+duration,closed:false};
  try{for(let i=0;i<attempts;i++){
   check('nominal');if(wall-began>=limit||mono-origin>=limit)fail();
   const r=await ownInstance('nominal',custody);check('nominal');
   if(wall-began>=limit||mono-origin>=limit)fail();
   if(custody&&r)externalInstanceObserved=true;
   if(r?.status==='complete'){
    if(custody&&r.success!==true)fail();
    // Distinguish a matched instance with no inspection step from a bad receipt.
    // This is a diagnostic only. Never adopt the fallback or replay the command.
    if(custody&&r.step_count===0&&Array.isArray(r.steps)&&r.steps.length===0&&
       r.output?.contract==='afw-private-admin-bootstrap/v1'&&r.output.state==='unavailable'&&
       Object.keys(r.output).length===2){
     instanceReadStage='bootstrap_unavailable_without_step';
     fail();
    }
    nativeResult=custody?validateQaPreEntryCustodyReceipt({output:r.output,context:custodyContext,
     qaVersionId:candidate,observedFrom,readAt:check('nominal')}):
     validateQaNativeObservationResult({output:r.output,candidateVersionId:candidate,sourceRevision:admission.sourceRevision,startAt:admission.createdAt,expiresAt:admission.expiresAt});
    check('nominal');if(nativeResult.status!=='observed'||mountsGithub&&
      (nativeResult.githubRead?.verified!==true||nativeResult.historicalGrant?.cancellationVerified!==true))fail();return;
   }
   if(['errored','terminated'].includes(r?.status))fail();
   if(['paused','waitingForPause','rollingBack'].includes(r?.status)){conflict=true;fail();}
   if(i+1<attempts){const delay=Math.min(custody?1500:1000,subBudget.wallEnd-wall,subBudget.monoEnd-mono,remainingQaLifecycleWindow(admission,'nominal'));if(delay<=0)fail();await new Promise(resolve=>setTimeout(resolve,delay));check('nominal');}
  }fail();}finally{endBudget();}
 }
 async function cleanupWorkflow(){
  stage='workflow_cleanup';await definition('cleanup');const r=await ownInstance('cleanup');
  if(['complete','errored','terminated'].includes(r.status))return;
  if(!['queued','running','waiting'].includes(r.status)){conflict=true;fail();}
  // This read-to-PATCH check is not CAS; never force a pause observed here.
  const ack=await post('terminateWorkflow',instancePath+'/status',{status:'terminate',rollback:false});
  if(!ack||Object.getPrototypeOf(ack)!==Object.prototype||!['queued','running','paused','errored','terminated','complete','waitingForPause','waiting','rollingBack'].includes(ack.status)||typeof ack.timestamp!=='string'||!Number.isFinite(Date.parse(ack.timestamp))){uncertain=true;fail();}outcomes.terminateWorkflow='acknowledged';
  const after=await ownInstance('cleanup');if(!['complete','errored','terminated'].includes(after.status))fail();
 }

 try{
  check('nominal',180000);stage='provider';
  const provider=await json('nominal','GET','https://www.cloudflarestatus.com/api/v2/incidents/unresolved.json',undefined,true);
  if(!provider||Object.getPrototypeOf(provider)!==Object.prototype||!Array.isArray(provider.incidents)||provider.incidents.length>100)fail();
  const relevant=/workers|durable objects|\bd1\b|workflows|containers|cloudflare api/i;
  for(const incident of provider.incidents){
   if(!incident||Object.getPrototypeOf(incident)!==Object.prototype||typeof incident.id!=='string'||typeof incident.name!=='string'||!['investigating','identified','monitoring','resolved','postmortem'].includes(incident.status))fail();
   if(['resolved','postmortem'].includes(incident.status))continue;
   // The direct candidate publisher never invokes Event Subscriptions.
   if(!eventSubscriptionIncidentExcluded&&(
    custody&&isKnownQueueIncident(incident)||publication&&isDirectQaQueueIncident(incident)
   )){
    eventSubscriptionIncidentExcluded=true;
    continue;
   }
   if(relevant.test(incident.name))fail();
   if(!Array.isArray(incident.components)||incident.components.some(c=>!c||typeof c.name!=='string'||relevant.test(c.name)))fail();
   otherIncidentCount++;
  }providerChecked=true;
  stage='preflight';const before=await snapshot('nominal');check('nominal',180000);
  if(custody){await definition('nominal');if(await ownInstance('nominal',true)!==null){conflict=true;fail();}}
  if(custody){stage='credential_preflight';await verifyCustodyInputs();}
  if(publication){
   stage='publication_preparation';await currentPublicationSource();
   const baselines={};
   for(const role of ['qa','canary','operator']){const pin=role==='qa'?P.qaClosed:P[role];const metadata=await read('nominal','/workers/workers/'+pin.name+'/versions/'+pin.id,{include:'modules'});qualifyOwnClosedVersionMetadata({qa:'qaClosed',canary:'canaryClosed',operator:'operatorClosed'}[role],metadata);baselines[role]={name:pin.name,metadata};}
   closed(baselines.qa.metadata,BASE);
   const resourceBacking=await publicationResources();
   stage='publication_custody_witness';const custodyVersionId=await publicationCustodyVersion();
   uploadProjection=qaCandidateUploadProjection({baselines,resourceBacking,custodyVersionId,descriptor:materials.descriptor,bytes:materials.bytes,intentId:admission.intentId,message});
   check('nominal',180000);
   if(o.prepareOnly){preparedOnly=true;normal=true;return Object.freeze({purpose:'afw.qa-candidate-publication-preparation.v1',status:'prepared',sourceRevision:admission.sourceRevision,releaseZipSha256:admission.releaseZipSha256,readOnly:true,claimAcknowledged:false,authorizesEffects:false,operationalReadiness:false,mayRetry:false});}
  }
  stage='claim';const claim=await claimOnce({admission,credential:githubCredential,fetchImpl});
  check('nominal',180000);if(claim.claimed!==true||claim.intentId!==admission.intentId)fail();claimAck=true;
  stage='baseline';const base=closed(await readQaVersion('baseline'),BASE);
  const unchanged=async()=>{for(const role of ['canary','operator','qa']){
   if(publication&&posts.upload)stage='inactive_pointer_'+role;
   const a=await active('nominal',role),p=before.deployments[role];
   if(a.versionId!==p.versionId||a.deploymentId!==p.deploymentId)fail();
  }};
  await unchanged();check('nominal',180000);
  if(custody){
   if(base.bindings.some(binding=>binding.type==='queue'))fail();
   expectedModules=[...base.modules,
    {name:'index.mjs',content_type:'application/javascript+module',content_base64:wrapper.base64},
    {name:'pre-entry-custody-context.mjs',content_type:'application/javascript+module',
     content_base64:Buffer.from(renderQaPreEntryCustodyModule(custodyContext)).toString('base64')}];
  }else if(native){const context={purpose:'afw.qa-closed-quiescence-context.v2',id:admission.intentId,sourceRevision:admission.sourceRevision,baselineVersionId:BASE,baselineModuleHash:P.qaClosed.module.sha256,startAt:admission.createdAt,expiresAt:admission.expiresAt};
   expectedModules=[...base.modules,{name:'index.mjs',content_type:'application/javascript+module',content_base64:wrapper.base64},{name:'closed-observation-context-v2.mjs',content_type:'application/javascript+module',content_base64:Buffer.from('export const observation=Object.freeze('+JSON.stringify(context)+');\n').toString('base64')}];}
  if(custody&&[CUSTODY_READER,CUSTODY_PUBLISHER].some(name=>base.bindings.find(b=>b.name===name)?.type!=='secret_text'))fail();
  const bindings=base.bindings.map(b=>{
   if(custody&&b.name===CUSTODY_READER)return {name:b.name,type:'secret_text',text:readerCredential};
   if(custody&&b.name===CUSTODY_PUBLISHER)return {name:b.name,type:'secret_text',text:publisherCredential};
   return {name:b.name,type:'inherit',version_id:BASE};
  });
  if(mountsGithub)bindings.push({name:QA_GITHUB_READ_BINDING,type:'secret_text',text:o.githubReadCredential},
   {...historyDatabase},{...historyNode});
  if(publication){
   await currentPublicationSource();await publicationResources();
   stage='upload_margin';check('nominal',180000);
   if(materials.custodyWitness.expiresAt<=wall)fail();
  }
  // A deploy=false upload still consumes a version. Reserve the next
  // publication as well when custody is its prerequisite. The allocated
  // number must still pass the independent check below after any race.
  stage='rollback_retention_preflight';
  const versions=await read('nominal','/workers/scripts/'+QA+'/versions',{per_page:1});
  if(!Array.isArray(versions?.items)||versions.items.length!==1)fail();
  const latest=versions.items[0];
  if(!Number.isSafeInteger(base.number)||base.number<1||!uuid(latest?.id)||
     !Number.isSafeInteger(latest.number)||latest.number<base.number||
     (latest.number===base.number)!==(latest.id===BASE)||
     latest.number-base.number+(custody?2:1)>=99)fail();
  check('nominal',180000);
  if(publication&&materials.custodyWitness.expiresAt<=wall)fail();
  const body=publication?uploadProjection:{...Object.fromEntries(CONFIG.filter(k=>Object.hasOwn(base,k)).map(k=>[k,base[k]])),bindings,modules:native?expectedModules:base.modules,...native?{main_module:'index.mjs'}:{},annotations:{'workers/tag':admission.intentId,'workers/message':message}};
  stage='upload';const uploaded=await post('upload','/workers/workers/'+QA+'/versions',body,{deploy:false});
  if(!uuid(uploaded?.id)||uploaded.id===BASE){uncertain=true;fail();}candidate=uploaded.id;outcomes.upload='acknowledged';
  stage='inactive_readback';
  const inactiveVersion=await readQaVersion('candidate');
  if(custody)stage='inactive_profile';
  candidateProfile(inactiveVersion);
  // A readable version can already be outside Cloudflare's last 100.
  // Use the newly allocated number, including this upload. Reserve one
  // additional slot. Never activate with an unknown rollback horizon.
  stage='rollback_retention';
  if(!Number.isSafeInteger(base.number)||base.number<1||!Number.isSafeInteger(inactiveVersion.number)||
     inactiveVersion.number<=base.number||inactiveVersion.number-base.number>=99)fail();
  stage=publication||custody?'inactive_pointer_initial':'inactive_readback';
  const inactive=await active('nominal');if(inactive.versionId===candidate){uncertain=true;fail();}
  if(inactive.versionId!==BASE||inactive.deploymentId!==before.deployments.qa.deploymentId)fail();await unchanged();
  if(publication){
   stage='inactive_source';await currentPublicationSource();
   stage='inactive_resources';await publicationResources();
   // Resource reads take time. Preserve the same write margin before activation.
   stage='activation_margin';check('nominal',180000);
  }
  if(custody){stage='activation_margin';check('nominal',180000);}
  stage='activate';const deployed=await post('activate','/workers/scripts/'+QA+'/deployments',{strategy:'percentage',versions:[{version_id:candidate,percentage:100}],annotations:{'workers/message':message}});
  if(!uuid(deployed?.id)){uncertain=true;fail();}activationDeployment=deployed.id;outcomes.activate='acknowledged';
  stage='candidate_observation';const observed=await activeAfter('nominal',custody||publication?inactive:null);
  if(observed.versionId!==candidate||observed.deploymentId!==activationDeployment||observed.message!==message){conflict=true;fail();}
  candidateProfile(await read('nominal','/workers/workers/'+QA+'/versions/'+candidate,{include:'modules'}));
  const unchangedPeers=async()=>{
   for(const role of ['canary','operator']){
    const a=await active('nominal',role),p=before.deployments[role];
    if(a.versionId!==p.versionId||a.deploymentId!==p.deploymentId)fail();
   }
  };
  await unchangedPeers();
  if(custody){
   // A 100% deployment pointer alone did not ensure delivery to the new
   // Workflow handler (run 49549346822). This delay is a precaution only.
   // Keep the original command deadline and reserve the full observation budget.
   stage='custody_stability';
   const began=check('nominal',120100),origin=mono;
   await new Promise(resolve=>setTimeout(resolve,60050));
   if(check('nominal',60000)-began<60000||mono-origin<60000)fail();
   assertClaim(admission);
   candidateProfile(await readQaVersion('candidate'));
   await unchangedPeers();
   const current=await active('nominal');
   if(current.versionId!==candidate||current.deploymentId!==activationDeployment||current.message!==message){
    conflict=true;fail();
   }
   check('nominal',60000);
  }
  check('nominal');candidateObserved=true;
  if(publication){
   stage='publication_readback';
   publicationReadback=await snapshot('nominal',true);
   // Final verification cannot publish a new effect. The original nominal deadline still applies.
   await currentPublicationSource(0);check('nominal');
  }
  if(native){await observeNative();check('nominal');}normal=true;
 }catch(error){failureStage=stage;if(publication){preparationBlocker=qaCandidateProjectionBlocker(error);if(stage==='claim')uncertain=true;}/* Never propagate provider/credential text. */}
 finally{
  if(native&&posts.createWorkflow&&outcomes.createWorkflow!=='denied'){try{await budget(15000,165000,cleanupWorkflow);}catch{workflowCleanupFailure=true;} }
  if(posts.upload&&claimAck&&!(publication&&normal&&publicationReadback&&!uncertain&&!conflict)){
   try{
    if(native)beginBudget(40000,125000,true);
    stage='cleanup';check('cleanup');const a=await active('cleanup');
    if(a.versionId!==BASE){
     if(!candidate||a.versionId!==candidate||a.message!==message||activationDeployment&&a.deploymentId!==activationDeployment){conflict=true;fail();}
     const owned=await read('cleanup','/workers/workers/'+QA+'/versions/'+candidate,{include:'modules'});
     if(owned?.id!==candidate||owned.annotations?.['workers/tag']!==admission.intentId){conflict=true;fail();}
     // Cleanup depends on ownership and recoverable BASE, never failed nominal eligibility.
     closed(await read('cleanup','/workers/workers/'+QA+'/versions/'+BASE,{include:'modules'}),BASE);
     // Returning to BASE reverts exactly the two temporary secrets. Verify the
     // owned candidate's full profile before using Cloudflare's secret rollback option.
     if(custody&&(!credentialPreflight.reader.verified||!credentialPreflight.publisher.verified))fail();
     if(custody||publication)candidateProfile(owned);
     if(posts.activate===0)uncertain=true;
     const immediatelyBefore=await active('cleanup');
     if(immediatelyBefore.versionId!==a.versionId||immediatelyBefore.deploymentId!==a.deploymentId||immediatelyBefore.message!==message){conflict=true;fail();}
     stage='restore';const restored=await post('restore','/workers/scripts/'+QA+'/deployments',{strategy:'percentage',versions:[{version_id:BASE,percentage:100}],annotations:{'workers/message':'AFW closed QA restoration '+admission.intentId}},custody||publication?{force:true}:undefined);
     if(!uuid(restored?.id)){uncertain=true;fail();}restorationDeployment=restored.id;outcomes.restore='acknowledged';
     const closedPointer=await activeAfter('cleanup',custody||publication?immediatelyBefore:null);if(closedPointer.versionId!==BASE||closedPointer.deploymentId!==restorationDeployment)fail();restorationAcknowledged=true;
    }
   }catch{cleanupFailureStage=stage;/* Never repeat a restoration after an uncertain result. */}finally{endBudget();}
   try{if(native)beginBudget(120000,5000,false);stage='final_readback';finalReadback=await snapshot('cleanup');check('cleanup');}catch{finalReadback=null;}finally{endBudget();}
  }
 }
 settled=true;
 const frozenEffectHttp=effectHttp?Object.freeze({
  purpose:native?'afw.qa-native-effect-http.v1':'afw.qa-candidate-publication-effect-http.v1',
  ...Object.fromEntries(effectNames.map(k=>{
   const {httpStatus,errorCodes,validation}=effectHttp[k];
   return [k,Object.freeze({httpStatus,errorCodes:Object.freeze([...errorCodes]),...(validation?{validation}:{})})];
  })),
 }):null;
 const publicationVerified=publication&&normal&&publicationReadback!==null&&!uncertain&&!conflict;
 const verified=publication?publicationVerified:normal&&!uncertain&&!conflict&&candidateObserved&&restorationAcknowledged&&finalReadback!==null&&(!native||nativeResult?.status==='observed'&&!workflowCleanupFailure);
 const custodyDiagnostics=custody?Object.freeze({
  reader:Object.freeze({...credentialPreflight.reader}),
  publisher:Object.freeze({...credentialPreflight.publisher}),
 }):null;
 return Object.freeze({purpose:publication?'afw.qa-candidate-publication.v1':custody?'afw.qa-cloud-closed-custody-observation.v1':native?'afw.qa-cloud-native-observation.v1':'afw.qa-closed-cloud-clone.v1',status:verified?'verified':uncertain?'uncertain':'blocked',observedAt:new Date(wall).toISOString(),stage:verified?'complete':failureStage??stage,cleanupFailureStage,intentId:admission.intentId,sourceRevision:admission.sourceRevision,artifactBaseVersionId:BASE,artifactModuleHash:P.qaClosed.module.sha256,providerChecked,otherIncidentCount,claimAcknowledged:claimAck,candidateVersionId:candidate,activationDeploymentId:activationDeployment,restorationDeploymentId:restorationDeployment,candidateObserved,restorationAcknowledged,finalClosedVerified:finalReadback!==null,finalReadback,posts:Object.freeze({...posts}),outcomes:Object.freeze({...outcomes}),reads:Object.freeze({...reads}),uncertain,conflict,controlPlaneOnly:!native,nativeExecutionVerified:false,...publication?{
  publicationVerified,publicationReadback,effectHttp:frozenEffectHttp,releaseZipSha256:admission.releaseZipSha256,sourceTree:o.prepared.sourceTree,
  preparedOnly,preparationBlocker,publicationVersionReadFailures:Object.freeze([...versionReadFailures]),
 }:{},...native?{effectHttp:frozenEffectHttp,commentId:admission.commentId,runId:admission.runId,...custody?{nativeCustodyObservationVerified:verified,eventSubscriptionIncidentExcluded,releaseZipSha256:admission.releaseZipSha256,externalStartReady,externalInstanceObserved,credentialPreflight:custodyDiagnostics,forcedCredentialRestoration:posts.restore===1,
  ...!verified&&versionReadFailures.length?{custodyVersionReadFailures:Object.freeze([...versionReadFailures])}:{},
  ...failureStage==='workflow_observation'?{workflowObservationRejection:instanceReadStage}:{}}:{nativeMetadataObservationVerified:verified},workflowInstanceId:(posts.createWorkflow||externalStartReady)?instanceId:null,workflowCreateAcknowledged,workflowStatus,workflowCleanupFailure,nativeResult:custody&&!verified?null:nativeResult,armEligibilityVerified:false}:{},authorizesEffects:false,guardLivenessVerified:false,nativeWithdrawalVerified:false,operationalReadiness:false,mayRetry:false});
}
