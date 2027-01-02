import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';
import {enrolledDossierRefs,readBoundedDossierText} from '../lib/dossier-supervision-bridge.mjs';
import {FINITE_DOSSIER_QA_ORIGIN} from '../lib/dossier-supervision-finite-review.mjs';
import {finiteCfEnvelope} from '../lib/mcp-qa-finite-custody.mjs';
import {usesPreparedFiniteDossierReview,finiteReviewActorHash} from '../lib/mcp-finite-review-preparation.mjs';
import {finiteFields as fields,finiteHex as hex} from '../lib/mcp-finite-evidence.mjs';
import {QA_PUBLISHER_RECEIVER_PIN as receiver} from '../lib/mcp-qa-first-publisher-resource-pins.mjs';
import {operationsWindowOpen} from '../lib/operations-window.mjs';
import {readArchivedExports} from './read-finite-module-exports.mjs';

const repo='tokenizartinfo-ops/agent-friendly-web';
const owner='tokenizartinfo-ops',ownerId=290715446,repoId=1347578006;
const workflow='.github/workflows/afw-finite-receiver-restore.yml';
const preflightStep='receiver_restore_preflight',restoreStep='receiver_restore_once';
const mainUrl='https://api.github.com/repos/'+repo+'/git/ref/heads/main';
const api='https://api.cloudflare.com/client/v4/accounts/85d0d5dadac3341a564f22ce885e9eec';
const serviceTokenId='2dc3b22c-dca8-450c-b149-ff2fddd8d750';
const appId='73631401-ed06-414f-a245-ea4478dc4269';
const appUrl=api+'/access/apps/'+appId;
const tokenUrl=api+'/access/service_tokens/'+serviceTokenId;
const domain=new URL(FINITE_DOSSIER_QA_ORIGIN).host+'/dossiers';
const deployments=api+'/workers/scripts/'+receiver.name+'/deployments';
const versions=api+'/workers/workers/'+receiver.name+'/versions/';
const uuid=value=>typeof value==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(value);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const flags=['AFW_OPERATIONS_CONSUMER_ENABLED','AFW_DOSSIER_SUPERVISION_ENABLED',
 'AFW_DOSSIER_FINITE_REVIEW_ENABLED','AFW_DOSSIER_FINITE_CALLBACK_ENABLED','AFW_DOSSIER_FINITE_REVIEW_ISOLATED'];
const deny=()=>{throw Error('Finite receiver restoration unavailable');};
const credential=value=>typeof value==='string'&&/^[\x21-\x7e]{1,8192}$/.test(value);
const reviewMs=240000,receiptMs=480000,maxWaitMs=900000,restoreMs=90000;

function readDispatch(runtime,event){
 const step=runtime.GITHUB_ACTION;
 const fixed={GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REPOSITORY:repo,GITHUB_REPOSITORY_ID:String(repoId),
  GITHUB_REF:'refs/heads/main',GITHUB_WORKFLOW_REF:repo+'/'+workflow+'@refs/heads/main',GITHUB_RUN_ATTEMPT:'1',
  GITHUB_ACTOR:owner,GITHUB_ACTOR_ID:String(ownerId),GITHUB_TRIGGERING_ACTOR:owner,
  GITHUB_JOB:'restore'};
 if(Object.entries(fixed).some(([key,value])=>runtime[key]!==value)||
    ![preflightStep,restoreStep].includes(step)||
    !/^[1-9][0-9]{0,15}$/.test(runtime.GITHUB_RUN_ID??'')||
    event.repository?.id!==repoId||event.repository?.full_name!==repo||
    event.sender?.id!==ownerId||event.sender?.login!==owner||event.sender?.type!=='User'||
    !['main','refs/heads/main'].includes(event.ref))deny();
 const input=fields(event.inputs,['source_revision','live_version','live_deployment','policy_id','expires_at']);
 if(!hex(input.source_revision,40)||input.source_revision!==runtime.GITHUB_SHA||
    ![input.live_version,input.live_deployment,input.policy_id].every(uuid)||
    input.live_version===receiver.versionId||input.live_deployment===receiver.deploymentId||
    !operationsWindowOpen({AFW_OPERATIONS_WINDOW_EXPIRES_AT:input.expires_at},0))deny();
 return {scope:input,preflightOnly:step===preflightStep};
}

function readVersion(value,id){
 if(value?.id!==id||value.main_module!==receiver.module.name||!Array.isArray(value.urls)||value.urls.length||
    !Array.isArray(value.modules)||value.modules.length!==1||
    !Array.isArray(value.bindings)||value.bindings.length>100)deny();
 const {name,content_type,content_base64}=fields(value.modules[0],['name','content_type','content_base64']);
 if(name!==receiver.module.name||content_type!=='application/javascript+module'||typeof content_base64!=='string')deny();
 const bytes=Buffer.from(content_base64,'base64');
 if(!bytes.length||bytes.toString('base64')!==content_base64)deny();
 const bindings=new Map(),env=Object.create(null);
 for(const binding of value.bindings){
  if(typeof binding?.name!=='string'||!/^[_A-Za-z][_A-Za-z0-9]*$/.test(binding.name)||bindings.has(binding.name))deny();
  bindings.set(binding.name,binding);
  if(binding.type==='plain_text')env[binding.name]=binding.text;
 }
 const db=bindings.get('OPERATIONS_DB');
 if(db?.type!=='d1'||!uuid(db.id))deny();
 return {bytes,env,bindings,db:db.id};
}

function validateApplication(app){
 if(app?.id!==appId||app.type!=='self_hosted'||app.domain!==domain||!hex(app.aud))deny();
 // These arrays can expose additional hostnames on the same Access app.
 if(app.self_hosted_domains!==undefined&&(!Array.isArray(app.self_hosted_domains)||
    app.self_hosted_domains.some(host=>host!==domain)))deny();
 if(app.destinations!==undefined&&(!Array.isArray(app.destinations)||
    app.destinations.some(destination=>destination?.type!=='public'||destination.uri!==domain)))deny();
 return app.aud;
}

function validatePolicy(policy,scope){
 if(policy?.id!==scope.policy_id||policy.name!=='AFW finite synthetic review '+scope.source_revision.slice(0,12)||
    policy.decision!=='non_identity'||!Array.isArray(policy.include)||policy.include.length!==1||
    !Array.isArray(policy.require)||policy.require.length||!Array.isArray(policy.exclude)||policy.exclude.length||
    policy.app_count!==undefined&&policy.app_count!==1)deny();
 const rule=fields(policy.include[0],['service_token']);
 if(fields(rule.service_token,['token_id']).token_id!==serviceTokenId)deny();
 return hash(JSON.stringify([policy.id,policy.name,policy.updated_at??null,policy.precedence??null]));
}

function readPointer(value){
 const active=value?.deployments;
 if(!Array.isArray(active)||active.length!==1)deny();
 const [deployment]=active;
 if(!uuid(deployment?.id)||deployment.strategy!=='percentage'||!Array.isArray(deployment.versions)||
    deployment.versions.length!==1||!uuid(deployment.versions[0].version_id)||deployment.versions[0].percentage!==100)deny();
 return {id:deployment.id,version:deployment.versions[0].version_id,
  message:deployment.annotations?.['workers/message']??null};
}

export async function runFiniteReceiverRestore({runtime=process.env,read=readFile,fetchImpl=fetch,
 now=Date.now,mono=()=>performance.now(),sleep=delay,report=()=>{}}={}){
 let pointerFault=null,pointerRetries=0;
 let policyCheck='not_started',policyRounds=0;
 let preflightFault=null,retriedRead=null,checkingResource='scope';
 // Only fixed labels may leave the runner. Never include a URL, header or error text.
 const fault=(resource,reason)=>{
  if(stage==='preflight')preflightFault??={resource,reason,retried:retriedRead};
 };
 let stage='dispatch',policyFault=null,workerAck=false,policyAck=false,workerClosed=false,policyRemoved=false;
 try{
  const raw=await read(runtime.GITHUB_EVENT_PATH);
  if(Buffer.byteLength(raw)>262144)deny();
  const {scope,preflightOnly}=readDispatch(runtime,JSON.parse(raw.toString()));
  const token=runtime.AFW_FINITE_RECEIVER_RESTORE_TOKEN,githubToken=runtime.GITHUB_TOKEN;
  if(!credential(token)||!credential(githubToken))deny();
  const startedAt=now(),startedMono=mono(),expiry=Date.parse(scope.expires_at);
  // The native receiver can only admit C0=T0+240s <= expiry. Therefore every
  // eligible R1=T0+480s is <= expiry+240s, even though T0 is still in the future.
  const restoreAt=expiry+receiptMs-reviewMs,end=restoreAt+restoreMs;
  if(!Number.isSafeInteger(startedAt)||!Number.isFinite(startedMono)||
     expiry-startedAt<=reviewMs||expiry-startedAt>maxWaitMs)deny();
  let last=startedAt;
  const current=()=>{
   const at=now(),elapsed=mono()-startedMono;
   if(!Number.isSafeInteger(at)||at<last||at>=end||!Number.isFinite(elapsed)||elapsed<0||elapsed>=end-startedAt)deny();
   last=at;
   return at;
  };
  const effectWindow=()=>{
   if(current()<restoreAt||mono()-startedMono<restoreAt-startedAt)deny();
  };
  const policyUrl=appUrl+'/policies/'+scope.policy_id;
  const ownedRestore='afw-finite-receiver-restore-'+runtime.GITHUB_RUN_ID+'-'+scope.source_revision;
  const versionUrl=id=>versions+id+'?include=modules';
  const transientPointer=Symbol('transient receiver read');
  const terminalPointer=Symbol('invalid receiver read');
  const rejectPointer=(reason,transient=false)=>{
   pointerFault=reason;
   throw transient?transientPointer:terminalPointer;
  };
  const reads=new Map([
   [appUrl,'access_app'],[tokenUrl,'access_service'],[policyUrl,'access_policy'],
   [versionUrl(receiver.versionId),'closed_version'],[versionUrl(scope.live_version),'live_version'],
   [mainUrl,'main_ref'],[deployments+'?per_page=1','deployment'],
  ]);
  const transientPolicy=Symbol('receiver policy GET');
  async function request(url,{method='GET',body,max=16384,missing=false}={}){
   const resource=reads.get(url);
   if(preflightOnly&&method!=='GET'||stage==='preflight'&&(preflightFault||!resource||method!=='GET'))deny();
   const remaining=end-current();
   const headers={Authorization:'Bearer '+(url===mainUrl?githubToken:token),Accept:'application/json','Cache-Control':'no-cache'};
   if(url===mainUrl)headers['X-GitHub-Api-Version']='2022-11-28';
   if(body!==undefined)headers['Content-Type']='application/json';
   const checking=method==='GET'&&url===deployments+'?per_page=1'&&
    ['restore_worker','policy_pointer','terminal_pointer'].includes(stage);
   const reconcile=stage==='policy_readback'&&policyAck&&method==='GET'&&
    (url===appUrl&&!missing||url===policyUrl&&missing);
   let response;
   try{
    response=await fetchImpl(url,{method,headers,body:body===undefined?undefined:JSON.stringify(body),
     signal:AbortSignal.timeout(Math.min(5000,remaining)),redirect:'error',cache:'no-store'});
   }catch(error){
    // Share one spare GET across the fixed preflight reads. It is consumed
    // synchronously, only before any response on that request. A sibling
    // rejection seals the budget, including after Promise.all has returned.
    const timeout=error?.name==='TimeoutError';
    if(reconcile&&timeout){policyCheck='timeout';throw transientPolicy;}
    if(stage==='preflight'&&!preflightFault&&!retriedRead&&resource&&method==='GET'&&
       body===undefined&&!missing&&timeout&&current()+5000+reviewMs<expiry){
     retriedRead=resource;
     return request(url,{max});
    }
    fault(resource,timeout?'timeout':'transport');
    if(checking&&(error instanceof TypeError||error?.name==='TimeoutError'))rejectPointer('transport',true);
    throw error;
   }
   const at=current(),date=Date.parse(response.headers.get('date')??'');
   if(method==='DELETE'&&url===policyUrl&&![200,201,202].includes(response.status))policyFault='http_'+response.status;
   const absent=missing&&response.status===404;
   // The application policy DELETE can acknowledge asynchronously. Never
   // extend this exception to a deployment, or treat acceptance as removal.
   const accepted=method==='DELETE'&&url===policyUrl&&response.status===202;
   const stale=!Number.isFinite(date)||Math.abs(at-date)>5000||
    ![null,'0'].includes(response.headers.get('age'))||
    ['HIT','REVALIDATED','STALE','UPDATING'].includes(response.headers.get('cf-cache-status')?.toUpperCase());
   if(reconcile&&[502,503,504].includes(response.status)&&!response.headers.has('retry-after')){
    void response.body?.cancel().catch(()=>{});
    policyCheck='http_'+response.status;
    throw transientPolicy;
   }
   if(checking&&(response.status!==200||stale)){
    void response.body?.cancel().catch(()=>{});
    if(response.status===200)rejectPointer('freshness',true);
    rejectPointer('http_'+response.status,[502,503,504].includes(response.status)&&!response.headers.has('retry-after'));
   }
   if(!absent&&!accepted&&(method==='GET'?response.status!==200:![200,201].includes(response.status))){
    const status=response.status;
    fault(resource,Number.isInteger(status)&&status>=100&&status<600?'http_'+status:'http_error');
    deny();
   }
   if(stale){fault(resource,'freshness');deny();}
   if(response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json'){
    fault(resource,'content_type');deny();
   }
   let value;
   try{value=JSON.parse(await readBoundedDossierText(response,max,Math.min(5000,end-at)));}
   catch{fault(resource,'body');deny();}
   current();
   if(absent){
    // An unrelated 404, including a mixed failure, cannot prove withdrawal.
    if(url!==policyUrl||method!=='GET'||value?.success!==false||value.result!=null||
       !Array.isArray(value.errors)||value.errors.length!==1||value.errors[0]?.code!==12083)deny();
    return null;
   }
   let result;
   try{result=url===mainUrl?value:finiteCfEnvelope(value);}
   catch{fault(resource,'envelope');deny();}
   if(missing&&result==null)deny(); // Only the validated 404 above proves absence.
   return result;
  }
  const getVersion=id=>request(versionUrl(id),{max:3145728});
  const getPointer=async()=>readPointer(await request(deployments+'?per_page=1',{max:65536}));
  const assertLive=pointer=>{
   if(pointer.id!==scope.live_deployment||pointer.version!==scope.live_version)deny();
  };
  const assertClosed=pointer=>{
   if(pointer.version!==receiver.versionId||pointer.id===scope.live_deployment||pointer.message!==ownedRestore)deny();
  };
  const getAccess=async()=>{
   const [app,serviceToken]=await Promise.all([request(appUrl),request(tokenUrl)]);
   checkingResource='access_app';
   const audience=validateApplication(app);
   checkingResource='access_service';
   if(serviceToken?.id!==serviceTokenId||typeof serviceToken.client_id!=='string'||
      serviceToken.enabled===false||!(Date.parse(serviceToken.expires_at)>=expiry))deny();
   checkingResource='access_policy';
   return {audience,client:serviceToken.client_id,policy:validatePolicy(await request(policyUrl),scope)};
  };
  stage='preflight';
  const [access,closedMeta,liveMeta]=await Promise.all([
   getAccess(),getVersion(receiver.versionId),getVersion(scope.live_version)]);
  checkingResource='closed_version';
  const closed=readVersion(closedMeta,receiver.versionId);
  checkingResource='live_version';
  const live=readVersion(liveMeta,scope.live_version);
  checkingResource='profile';
  if(closed.bytes.length!==receiver.module.bytes||hash(closed.bytes)!==receiver.module.sha256||
     [...closed.bindings].some(([name,binding])=>name.endsWith('_ENABLED')&&(binding.type!=='plain_text'||binding.text!=='false'))||
     flags.slice(0,4).some(flag=>closed.env[flag]!=='false')||operationsWindowOpen(closed.env,current())||
     closed.db!==live.db||flags.some(flag=>live.env[flag]!=='true')||
     live.env.AFW_OPERATIONS_WINDOW_EXPIRES_AT!==scope.expires_at||
     live.env.AFW_OPERATIONS_CONSUMER_AUDIENCE!==access.audience||live.env.AFW_OPERATIONS_CONSUMER_CLIENT_ID!==access.client||
     live.bindings.get('AFW_DOSSIER_FINITE_CALLBACK_SECRET')?.type!=='secret_text'||
     enrolledDossierRefs(live.env).length!==1||!usesPreparedFiniteDossierReview(live.env)||
     JSON.parse(live.env.AFW_DOSSIER_FINITE_REVIEW_POLICY).sourceRevision!==scope.source_revision||
     liveMeta.annotations?.['workers/tag']!==scope.source_revision)deny();
  finiteReviewActorHash({teamDomain:live.env.AFW_OPERATIONS_ACCESS_TEAM_DOMAIN,audience:access.audience,clientId:access.client});
  checkingResource='exports';
  const exports=await readArchivedExports(live.bytes,receiver.module.name,liveMeta.exports);
  if(exports.join(',')!=='FiniteDossierReviews,default')deny();
  checkingResource='main_ref';
  const main=await request(mainUrl);
  if(main?.ref!=='refs/heads/main'||main.object?.type!=='commit'||main.object.sha!==scope.source_revision)deny();
  checkingResource='deployment';
  assertLive(await getPointer());
  checkingResource='timing';
  const readyAt=current();
  if(readyAt+reviewMs>=expiry)deny();
  const scopeHash=hash(JSON.stringify(scope));
  // The owner waits for READY before posting T0. This job never admits or starts the trial.
  const ready={status:'READY',scopeHash,readyAt,restoreAt,restoreBefore:end,authorizesTrial:false,
   ...retriedRead?{recoveredRead:retriedRead}:{}};
  report(ready);
  if(preflightOnly)return ready;

  stage='wait';
  // A long timer can resume just before either clock crosses the boundary.
  // Finish a small remainder once, before any new request. Never move the
  // original window, retry an effect or compensate for a large clock change.
  const remainingWait=()=>{
   const wall=current(),elapsed=mono()-startedMono;
   if(!Number.isFinite(elapsed)||elapsed<0||elapsed>=end-startedAt)deny();
   return Math.max(0,restoreAt-wall,Math.ceil(restoreAt-startedAt-elapsed));
  };
  await sleep(remainingWait());
  const residual=remainingWait();
  if(residual>50)deny();
  if(residual>0)await sleep(residual+2);
  effectWindow();

  stage='restore_fence';
  const observed=await getAccess();
  if(observed.policy!==access.policy||observed.audience!==access.audience||observed.client!==access.client)deny();
  const fresh=await getVersion(scope.live_version);
  if(fresh?.id!==scope.live_version||fresh.annotations?.['workers/tag']!==scope.source_revision)deny();
  // The workflow serializes this receiver's GitHub writers. Cloudflare offers
  // no documented compare-and-swap here. An outside writer can still race the
  // final GET/POST interval. Never write past an observed mismatch.
  const previous=await getPointer();
  assertLive(previous);
  effectWindow();
  stage='restore_worker';
  let deploymentAck;
  try{
   const ack=await request(deployments,{method:'POST',body:{strategy:'percentage',
    versions:[{version_id:receiver.versionId,percentage:100}],annotations:{'workers/message':ownedRestore}}});
   if(uuid(ack?.id)&&ack.id!==scope.live_deployment){deploymentAck=ack.id;workerAck=true;}
  }catch{/* Reconcile by reading. Never repeat an ambiguous POST. */}
  // Only GETs can be repeated. A transient observation breaks the pair.
  // Keep the first closed deployment pinned even if the POST response was lost.
  const pauses=[250,750,1500];
  let actual;
  async function observeClosed(pair){
   let consecutive=0;
   for(;;){
    effectWindow();
    let seen;
    try{seen=await getPointer();}
    catch(error){
     if(error!==transientPointer){
      if(error!==terminalPointer)pointerFault='invalid_response';
      throw error;
     }
    }
    if(seen){
     if(workerAck&&seen.id===previous.id&&seen.version===previous.version&&seen.message===previous.message){
      pointerFault='previous_deployment';
     }else{
      try{assertClosed(seen);}
      catch{rejectPointer('deployment_changed');}
      if(workerAck&&seen.id!==deploymentAck||actual&&actual.id!==seen.id)rejectPointer('deployment_changed');
      actual??=seen;
      workerClosed=true;
      if(!pair||++consecutive===2)return seen;
      stage='policy_pointer';
      continue;
     }
    }
    consecutive=0;
    const wait=pauses[pointerRetries];
    if(wait===undefined||current()+wait>=end)deny();
    pointerRetries++;
    await sleep(wait);
   }
  }
  await observeClosed(true);
  stage='policy_identity';
  const beforePolicy=await getAccess();
  if(beforePolicy.policy!==access.policy||beforePolicy.audience!==access.audience||beforePolicy.client!==access.client)deny();
  effectWindow();
  stage='remove_policy';
  try{
   const ack=await request(policyUrl,{method:'DELETE'});
   policyAck=ack?.id===scope.policy_id;
   if(!policyAck)policyFault='ack_mismatch';
  }catch{policyFault??='unconfirmed';/* Reconcile by reading. Never repeat an ambiguous DELETE. */}
  // Allow a short propagation delay only after a matching acknowledgement.
  // Identity drift, authorization errors and malformed responses fail closed.
  stage='policy_readback';
  // Reconcile the application and its exact policy in one fresh round.
  // No additional writes. Both clocks retain the original restore limit.
  for(const wait of [0,250,500,1000,2000,2000,2000]){
   if(wait){
    if(!policyAck||current()+wait>=end)deny();
    await sleep(wait);
    effectWindow();
   }
   try{
    policyRounds++;
    policyCheck='application';
    const app=await request(appUrl);
    if(validateApplication(app)!==access.audience||!Array.isArray(app.policies)||
       app.policies.length>1||app.policies.some(p=>p?.id!==scope.policy_id))deny();
    policyCheck='policy';
    const observedPolicy=await request(policyUrl,{missing:true});
    if(observedPolicy===null){
     if(app.policies.length===0){policyRemoved=true;break;}
     policyCheck='application_still_linked';
    }else{
     if(validatePolicy(observedPolicy,scope)!==access.policy)deny();
     policyCheck='policy_still_visible';
    }
   }catch(error){
    if(error!==transientPolicy)throw error;
   }
  }
  if(!policyRemoved)deny();
  stage='terminal_pointer';
  const terminal=await observeClosed(false);
  return {status:workerAck&&policyAck?'restored_observed':'closed_observed_uncertain',scopeHash,
   versionId:receiver.versionId,deploymentId:terminal.id,workerClosed,policyRemoved,workerAck,policyAck,...policyFault?{policyFault}:{},pointerFault,pointerRetries,mayRetry:false};
 }catch{
  fault(checkingResource,'validation');
  return {status:'admin_pending',stage,...stage==='policy_readback'?{policyCheck,policyRounds}:{},...preflightFault?{preflight:preflightFault}:{},workerClosed,policyRemoved,workerAck,policyAck,...policyFault?{policyFault}:{},pointerFault,pointerRetries,mayRetry:false};
 }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const report=value=>process.stdout.write(JSON.stringify(value)+'\n');
 const result=await runFiniteReceiverRestore({report});
 if(result.status!=='READY')report(result);
 const expected=process.env.GITHUB_ACTION===preflightStep?'READY':'restored_observed';
 if(result.status!==expected)process.exitCode=1;
}
