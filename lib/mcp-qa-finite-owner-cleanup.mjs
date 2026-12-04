import {retainFiniteCoupledTerminalReceipt,sealFiniteCoupledTerminalReceipt,FINITE_COUPLED_BUSINESS_PRIMARY} from './mcp-qa-finite-coupled-terminal.mjs';
import {readPrivateQaFiniteFinalPrimary} from './mcp-qa-finite-business-primary.mjs';
import {createPrivateQaFiniteCleanupStore,readFiniteCleanupControl} from './mcp-qa-finite-cleanup-store.mjs';
import {finiteHash as terminalHash} from './mcp-finite-evidence.mjs';
import {readFiniteCoupledOriginalRestore} from './mcp-qa-finite-coupled-restore.mjs';
import {takePrivateQaFiniteOriginalRecovery} from './mcp-qa-finite-alarm-handoff.mjs';
import {readPrivateQaFiniteBusinessRestoreEvidence,readPrivateQaFiniteOriginalPolicyLineage,readPrivateQaFinitePreHandoffPolicy,qualifyPrivateQaFiniteOriginalPolicyUpload} from './mcp-qa-finite-original-restoration.mjs';
import {partitionFiniteCoupledPolicyEffects,qualifyFiniteCoupledCleanupPointer,qualifyFiniteCoupledCleanupSelection} from './mcp-qa-finite-coupled-cleanup-facts.mjs';
import {createHash,randomUUID} from 'node:crypto';
import {createFiniteInitialLease} from './mcp-qa-finite-initial-lease.mjs';
import {sealFiniteOwnerCleanupRecord as cleanupSeal} from './mcp-qa-finite-owner-cleanup-records.mjs';
import {createFiniteOwnerCleanupJournal} from './mcp-qa-finite-owner-cleanup-journal.mjs';
import {createFinitePreparationIssuerStore,FINITE_PREPARATION_ISSUER_SCHEMA,FINITE_PREPARATION_MONITORING_SCHEMA} from './mcp-qa-finite-preparation-issuer-store.mjs';
import {sealFinitePreparationIssuerRecord as issuerSeal} from './mcp-qa-finite-preparation-issuer-records.mjs';
import {createFinitePreparationNoticeJournal as noticeJournal} from './mcp-qa-finite-preparation-notice-journal.mjs';
import {decodeFinitePreparationCleanupRecord as enrollmentRecord} from './mcp-qa-finite-preparation-cleanup-records.mjs';
import {createFiniteOwnerPreparationStore} from './mcp-qa-finite-preparation-store.mjs';
import {createFinitePolicyEffectJournal} from './mcp-qa-finite-policy-journal.mjs';
import {hashFinitePreparationRecord as prepHash,decodeFinitePreparationRecord as prepDecode,encodeFinitePreparationRecord as prepEncode,hashFinitePolicyEffectIdentity as effectIdentity,hashFiniteOwnerEvidence as evidence,hashFiniteOwnerPreparationProject as projectHash,validateFiniteOwnerSource} from './mcp-qa-finite-preparation-records.mjs';
import {qualifyFinitePreparationEnrollmentFacts} from './mcp-qa-finite-preparation-enrollment-facts.mjs';
import {qualifyFiniteOwnerInstalledStage} from './mcp-qa-finite-owner-stage-facts.mjs';
import {readFiniteOwnerCleanupScope} from './mcp-qa-finite-owner-cleanup-scope.mjs';
import {qualifyFinitePrearmConfiguration} from './mcp-qa-finite-prearm-profile.mjs';
import {qualifyFiniteConnectionProfile} from './mcp-qa-finite-connection-profile.mjs';
import {qualifyFiniteOwnerSdkBindingFacts} from './mcp-qa-finite-owner-sdk-binding-facts.mjs';
import {finiteInitialCapsuleBindingsHash} from './mcp-qa-finite-initial-capsule-records.mjs';
import {finiteActivationConfigurationHash} from './mcp-activation-observer.mjs';
import {restorationConfigurationHash,qaClosedConfigurationHash} from './mcp-restoration-configuration.mjs';
import {decodeFiniteInitialUploadRecord as uploadRecord} from './mcp-qa-finite-initial-upload-records.mjs';
import {qualifyFiniteInitialUploadedVersion} from './mcp-qa-finite-initial-upload-wire.mjs';
import {qualifyFiniteInitialHistoricalBaseline,readPrivateQaFiniteHistoricalSource} from './mcp-qa-finite-historical-source.mjs';
import {readPrivateQaFiniteBootstrap} from './mcp-qa-finite-bootstrap-native.mjs';
import {readFiniteAfwWorkflowInventory} from './mcp-qa-finite-workflow-inventory.mjs';
import {qualifyFiniteWorkerVersion} from './mcp-finite-primary-inventory.mjs';
import {QA_CLOUD_CLOSED_PINS} from './mcp-qa-cloud-closed-pins.mjs';
import {readFiniteQaBootstrapSourceExpectations} from './mcp-qa-finite-bootstrap-source.mjs';
import {readPrivateQaFiniteCandidate} from './mcp-qa-finite-candidate-residency.mjs';
import {finitePublicProfileTemplate,projectFinitePublicConfiguration} from './mcp-qa-finite-profile.mjs';
import {finiteQaPointer,readFiniteQaProviderConfiguration} from './mcp-qa-finite-publication.mjs';
import {finiteCfEnvelope} from './mcp-qa-finite-custody.mjs';
import {initialHash as digest} from './mcp-qa-finite-initial-material-records.mjs';
import {OAuthAuthorizationServer} from '@cloudflare/workers-oauth-provider';
import {captureFinitePreparationIssuerContext,createFinitePreparationIssuerJournal} from './mcp-qa-finite-preparation-issuer-journal.mjs';
import {createFiniteOwnerIssuerProvenanceJournal} from './mcp-qa-finite-owner-issuer-provenance-journal.mjs';
import {finiteOwnerSdkCleanupCorrelation} from './mcp-qa-finite-owner-issuer-provenance-records.mjs';
import {readPrivateQaFiniteInitialAnchors} from './mcp-qa-finite-initial-anchors.mjs';
import {readPrivateQaFiniteOwnerContext} from './mcp-qa-finite-owner-phase-context.mjs';
import {readFiniteOwnerRequestContext} from './mcp-qa-finite-owner-preparation.mjs';
import {observeFiniteFactualReadWork,retainFiniteOwnerStagePromise as retain} from './mcp-qa-finite-stage-work.mjs';
import {initialFields as fields,initialOwn as own,initialCanonical as canonical,initialHex as hex} from './mcp-qa-finite-initial-material-records.mjs';
const ownerStages=['connection','notices','finite'];
function ownerVersionConfiguration(raw,configKeys){
 const wrappers=['id','number','startup_time_ms','annotations','urls','source','created_on','author_id','author_email','modules'];
 fields(raw,[...configKeys,...wrappers.filter(k=>Object.hasOwn(raw,k)),...Object.hasOwn(raw,'cache_options')?['cache_options']:[]]);
 const cfg=structuredClone(own(Object.fromEntries(configKeys.map(k=>[k,raw[k]]))));
 fields(cfg.exports,['default','AfwNodeControl','AfwOwnEventNode']);
 for(const [name,e]of Object.entries(cfg.exports)){
  const keys=name==='AfwOwnEventNode'?['type','storage','container']:['type'];
  fields(e,[...keys,...Object.hasOwn(e,'state')?['state']:[],...Object.hasOwn(e,'cache')?['cache']:[]]);
  if(Object.hasOwn(e,'state')){if(e.state!=='created')fail();delete e.state;}
  if(Object.hasOwn(e,'cache')){fields(e.cache,['enabled']);if(name==='AfwOwnEventNode'||e.cache.enabled!==false)fail();delete e.cache;}
 }
 if(Object.hasOwn(raw,'cache_options')){const keys=['enabled','cross_version_cache'].filter(k=>Object.hasOwn(raw.cache_options??{},k));if(!keys.length)fail();fields(raw.cache_options,keys);if(keys.some(k=>raw.cache_options[k]!==false))fail();}
 return cfg;
}
function ownerStageConfiguration(stage,original,approval,pre,rows,capsule){
 const configuration=structuredClone(original),text=(name,value)=>{const b=configuration.bindings.find(b=>b.name===name);if(!b)fail();b.text=value;};
 if(stage==='connection'){text('AFW_DELEGATED_OAUTH_ENABLED','true');qualifyFiniteConnectionProfile({phase:'read_consent',metadata:configuration});}
 else if(stage==='notices'){
  if(!rows?.grant||!rows.connection||!rows.consent||!pre)fail();
  const startAt=approval.approvedAt,expiresAt=Math.min(startAt+600000,Date.parse(rows.grant.expires_at),rows.connection.expiresAt,pre.expiresAt,pre.owner.accessExpiresAt,approval.expiresAt,capsule.C0,Date.parse(rows.consent.expires_at));
  if(startAt>=expiresAt)fail();
  text('AFW_DELEGATED_OAUTH_ENABLED','true');text('AFW_DOSSIER_MONITORING_OWNER_ENABLED','true');
  text('AFW_DOSSIER_MONITORING_OWNER_POLICY',JSON.stringify({grantId:rows.grant.id,projectId:rows.grant.project_id,clientId:rows.grant.client_id,startAt,expiresAt}));
  qualifyFiniteConnectionProfile({phase:'notice_consent',metadata:configuration});
 }else if(stage==='finite')qualifyFinitePrearmConfiguration({metadata:configuration,originalConfiguration:original});else fail();
 return configuration;
}
const fail=()=>{throw Error('Finite owner SDK grant unavailable');};
const current=l=>{l.assertCurrent();if(l.signal.aborted)fail();};
/** Private, single-call readonly facade. Sticky denial stops queued I/O; started
 * native promises remain retained through actual settlement, including failures.
 * SDK1.2.1 may paginate legacy keys and fan out get() internally. */
function readonlyGrantKv(alias,methods,subject,guard){
 const prefix='grant:'+subject+':',queue=[];let active=0,lists=0,gets=0,failed=null,nextCursor;
 const stop=error=>{failed??=error;for(const q of queue.splice(0))q.reject(failed);};
 const check=()=>{if(failed)throw failed;guard();};
 const pump=()=>{
  while(active<2&&queue.length){
   try{check();}catch(error){stop(error);return;}
   const q=queue.shift();active++;
   const actual=retain(Promise.resolve().then(()=>{
    check();const native=Reflect.apply(methods[q.method],alias,q.args);return retain(native);
   }));
   actual.then(value=>{
    try{check();
     if(q.method==='list'){
      if(!value||!Array.isArray(value.keys)||value.keys.length>100||typeof value.list_complete!=='boolean'||value.keys.some(k=>typeof k?.name!=='string'||!k.name.startsWith(prefix))||!value.list_complete&&(typeof value.cursor!=='string'||!value.cursor||value.cursor.length>2048))fail();
      nextCursor=value.list_complete?undefined:value.cursor;
     }
     q.resolve(value);
    }catch(error){stop(error);q.reject(error);}
   },error=>{stop(error);q.reject(error);}).finally(()=>{active--;pump();}).catch(()=>{});
  }
 };
 const enqueue=(method,args)=>{
  try{
   check();
   if(method==='list'){
    const v=own(args[0]);fields(v,['prefix',...Object.hasOwn(v,'limit')?['limit']:[],...Object.hasOwn(v,'cursor')?['cursor']:[]]);
    if(v.prefix!==prefix||Object.hasOwn(v,'limit')&&v.limit!==100||v.cursor!==nextCursor||lists>=2)fail();lists++;
    args=[{...v,limit:100}];
   }else{
    if(typeof args[0]!=='string'||!args[0].startsWith(prefix)||!/^[A-Za-z0-9_-]{16}$/.test(args[0].slice(prefix.length))||canonical(own(args[1]))!==canonical({type:'json'})||gets>=200)fail();gets++;
   }
   return retain(new Promise((resolve,reject)=>{queue.push({method,args,resolve,reject});pump();}));
  }catch(error){stop(error);return Promise.reject(error);}
 };
 return Object.freeze({list:options=>enqueue('list',[options]),get:(key,options)=>enqueue('get',[key,options])});
}
/** Factual SDK summary only. Genuine original request Root and its current child
 * remain live throughout; no writer, selector from caller, or exported facet. */
export async function readPrivateQaFiniteOwnerSdkGrant(options,lease){
 fields(options,['ctx','env','preconnectionId','parent']);
 const {ctx,env,preconnectionId,parent}=options;
 if(!hex(preconnectionId)||readFiniteOwnerRequestContext(parent).root!==parent||lease===parent)fail();
 fields(lease,['signal','assertCurrent']);const signal=lease.signal,assertCurrent=lease.assertCurrent,parentSignal=parent.signal,parentAssert=parent.assertCurrent,deadline=readFiniteOwnerRequestContext(parent).deadline;
 const c=captureFinitePreparationIssuerContext({ctx,env}),alias=env.AFW_FINITE_OWNER_OAUTH_KV,methods={get:alias?.get,put:alias?.put,delete:alias?.delete,list:alias?.list};
 const self=env.AFW_INDEPENDENT_CLOSURE,selfGet=self?.get,getAlarm=c.storage?.getAlarm;
 const node=env.AFW_RELEASE_EVENTS_NODE,nodeMethods={idFromName:node?.idFromName,idFromString:node?.idFromString,get:node?.get},db=env.RELEASE_DB,prepare=db?.prepare,metadata=env.AFW_QA_VERSION,reader=env.AFW_MCP_CLOSURE_READ_TOKEN,publisher=env.AFW_MCP_CLOSURE_PUBLISH_TOKEN,fetcher=globalThis.fetch;
 if([assertCurrent,selfGet,getAlarm,...Object.values(methods),...Object.values(nodeMethods),prepare].some(v=>typeof v!=='function')||!(signal instanceof AbortSignal))fail();
 let ceiling=deadline;
 const guard=()=>{
  current(parent);current(lease);c.holders();
  if(options.ctx!==ctx||options.env!==env||options.parent!==parent||options.preconnectionId!==preconnectionId||lease.signal!==signal||lease.assertCurrent!==assertCurrent||parent.signal!==parentSignal||parent.assertCurrent!==parentAssert||readFiniteOwnerRequestContext(parent).deadline!==deadline||Date.now()>=ceiling||env.AFW_INDEPENDENT_CLOSURE!==self||self.get!==selfGet||c.storage.getAlarm!==getAlarm||env.AFW_FINITE_OWNER_OAUTH_KV!==alias||Object.keys(methods).some(k=>alias[k]!==methods[k])||env.AFW_RELEASE_EVENTS_NODE!==node||Object.keys(nodeMethods).some(k=>node[k]!==nodeMethods[k])||env.RELEASE_DB!==db||db.prepare!==prepare||env.AFW_QA_VERSION!==metadata||env.AFW_MCP_CLOSURE_READ_TOKEN!==reader||env.AFW_MCP_CLOSURE_PUBLISH_TOKEN!==publisher||globalThis.fetch!==fetcher)fail();
 };
 const wait=async promise=>{const value=await retain(promise);guard();return value;};
 guard();
 return observeFiniteFactualReadWork({ctx,env,originalLease:lease,requestLease:parent},async()=>{
  const source=await wait(readPrivateQaFiniteOwnerContext({ctx,env,parent,preconnectionId})),anchors=await wait(readPrivateQaFiniteInitialAnchors({ctx,env},lease));
  const sdk=await wait(createFiniteOwnerIssuerProvenanceJournal({ctx,env}).read({preconnectionId},lease)),issuer=await wait(createFinitePreparationIssuerJournal({ctx,env}).read({preconnectionId},lease));
  const root=sdk.root,expectedGrant=sdk.grant,complete=sdk.operations.sdk_complete,identity=issuer.reservation?.identity,capsule=anchors.capsule;
  if(!root||!expectedGrant||!complete.send||!complete.observed||!identity||issuer.freeze||issuer.operations.grant.ack?.outcome!=='applied'||source.source.phase!=='read_consent'||source.preconnectionId!==preconnectionId||capsule.preconnectionId!==preconnectionId||source.capsuleHash!==capsule.capsuleHash||root.capsuleHash!==capsule.capsuleHash||root.enrollmentHash!==identity.enrollmentHash||root.actorId!==c.actorId||root.qaVersionId!==c.qa||root.sourceRevision!==source.source.sourceRevision||root.mVersionId!==source.source.currentPublication.versionId||identity.subject!==anchors.material.ownerSelection.subject||identity.clientId!==source.source.clientId||identity.resource!==source.source.resource||identity.projectId!==source.source.project.projectId||identity.projectRevision!==source.source.project.revision||anchors.alarm!==capsule.C0)fail();
  ceiling=Math.min(ceiling,root.C0,Date.parse(identity.consentExpiresAt),Date.parse(expectedGrant.expiresAt));guard();
  const correlationHash=finiteOwnerSdkCleanupCorrelation({root,expectedGrant,completeSend:complete.send,identity}),metadataValue={afwFiniteCleanup:{purpose:'afw.finite-sdk-cleanup-correlation.v1',correlationHash}};
  const facet=readonlyGrantKv(alias,methods,identity.subject,guard),api=new OAuthAuthorizationServer({issuer:source.source.origin,resources:[identity.resource],scopesSupported:['afw:project:read','afw:evidence:read'],accessTokenTTL:300,clientIdMetadataDocumentEnabled:false}).getOAuthApi(Object.freeze({OAUTH_KV:facet}));
  let cursor,found=null;
  do{
   guard();const result=await wait(api.listUserGrants(identity.subject,{limit:100,...cursor===undefined?{}:{cursor}}));
   if(!result||!Array.isArray(result.items)||result.items.length>100||result.cursor!==undefined&&(typeof result.cursor!=='string'||!result.cursor||result.cursor.length>2048))fail();
   for(const input of result.items){
    // Read real own SDK properties before normalizing only undefined expiry.
    const summary={};for(const key of ['id','clientId','userId','scope','metadata','createdAt','expiresAt','redirectUri','resource']){
     const d=Object.getOwnPropertyDescriptor(input,key);if(!d?.enumerable||!Object.hasOwn(d,'value'))fail();summary[key]=key==='expiresAt'&&d.value===undefined?null:d.value;
    }
    if(Reflect.ownKeys(input).length!==9)fail();const value=own(summary);
    if(canonical(value.metadata)!==canonical(metadataValue))continue;
    if(found||typeof value.id!=='string'||!/^[A-Za-z0-9_-]{16}$/.test(value.id)||value.userId!==identity.subject||value.clientId!==identity.clientId||value.resource!==identity.resource||canonical(value.scope)!==canonical(expectedGrant.scopes)||!Number.isSafeInteger(value.createdAt)||value.createdAt<Math.floor(complete.send.issuedAt/1000)||value.createdAt*1000>=complete.send.deadline||value.createdAt*1000>Date.now()||value.expiresAt!==null&&(!Number.isSafeInteger(value.expiresAt)||value.expiresAt<=value.createdAt)||typeof value.redirectUri!=='string'||value.redirectUri.length>4096)fail();
    found=value;
   }
   cursor=result.cursor;
  }while(cursor!==undefined);
  if(!found)fail();guard();
  const again=await wait(readPrivateQaFiniteOwnerContext({ctx,env,parent,preconnectionId})),after=await wait(readPrivateQaFiniteInitialAnchors({ctx,env},lease)),afterSdk=await wait(createFiniteOwnerIssuerProvenanceJournal({ctx,env}).read({preconnectionId},lease)),afterIssuer=await wait(createFinitePreparationIssuerJournal({ctx,env}).read({preconnectionId},lease));
  if(canonical(again)!==canonical(source)||canonical(after)!==canonical(anchors)||canonical(afterSdk)!==canonical(sdk)||canonical(afterIssuer)!==canonical(issuer))fail();guard();
  return Object.freeze({rootHash:root.recordHash,expectedGrantHash:expectedGrant.recordHash,completeSendHash:complete.send.recordHash,completeObservedHash:complete.observed.recordHash,correlationHash,sdkGrantId:found.id,createdAt:found.createdAt,expiresAt:found.expiresAt});
 });
}

const CF='https://api.cloudflare.com/client/v4/accounts/85d0d5dadac3341a564f22ce885e9eec';
const QA='agent-friendly-web-independent-closure-qa',CANARY='agent-friendly-web-delegated-canary';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const iso=x=>typeof x==='string'&&Number.isSafeInteger(Date.parse(x))&&new Date(Date.parse(x)).toISOString()===x;
const sdkJournal=createFiniteOwnerIssuerProvenanceJournal;
function frozen(value){if(value&&typeof value==='object'){for(const v of Object.values(value))frozen(v);Object.freeze(value);}return value;}
// Children borrow the original alarm lease. Their own five-second timers may
// only shorten that invocation; no incoming-request Root or admission is minted.
function cleanupLifetime(options,originalLease,checkReservation){
 fields(options,['ctx','env']);const {ctx,env}=options,c=captureFinitePreparationIssuerContext(options);
 const storage=c.storage,get=c.get,list=c.list,db=c.db,withSession=c.session,prepare=db.prepare,getAlarm=storage.getAlarm;
 const node=env.AFW_RELEASE_EVENTS_NODE,nodeName=node?.idFromName,nodeString=node?.idFromString,nodeGet=node?.get,self=env.AFW_INDEPENDENT_CLOSURE,namespaceGet=self?.get;
 const alias=env.AFW_FINITE_OWNER_OAUTH_KV,methods={get:alias?.get,put:alias?.put,delete:alias?.delete,list:alias?.list};
 const reader=env.AFW_MCP_CLOSURE_READ_TOKEN,publisher=env.AFW_MCP_CLOSURE_PUBLISH_TOKEN,fetcher=globalThis.fetch;
 if([prepare,getAlarm,nodeName,nodeString,nodeGet,namespaceGet,fetcher,...Object.values(methods)].some(x=>typeof x!=='function')||db===env.DB||[reader,publisher].some(v=>typeof v!=='string'||!/^[-A-Za-z0-9_]{16,4096}$/.test(v)))fail();
 const nativeGuard=c.leaseGuard(originalLease),guard=()=>{
  nativeGuard();
  checkReservation?.();
  if(options.ctx!==ctx||options.env!==env||db.prepare!==prepare||storage.getAlarm!==getAlarm||env.AFW_RELEASE_EVENTS_NODE!==node||node.idFromName!==nodeName||node.idFromString!==nodeString||node.get!==nodeGet||env.AFW_INDEPENDENT_CLOSURE!==self||self.get!==namespaceGet||env.AFW_FINITE_OWNER_OAUTH_KV!==alias||Object.keys(methods).some(k=>alias[k]!==methods[k])||env.AFW_MCP_CLOSURE_READ_TOKEN!==reader||env.AFW_MCP_CLOSURE_PUBLISH_TOKEN!==publisher||globalThis.fetch!==fetcher)fail();
 };
 async function child(work){
  guard();const end=Date.now()+5000,clock=createFiniteInitialLease(end,end,guard,fail),stop=()=>clock.close();
  originalLease.signal.addEventListener('abort',stop,{once:true});
  const actual=retain(Promise.resolve().then(()=>{current(clock.lease);return work(clock.lease,end);}));
  try{return await clock.wait(actual);}finally{originalLease.signal.removeEventListener('abort',stop);clock.close();}
 }
 return {ctx,env,c,storage,get,list,db,withSession,node,nodeName,reader,publisher,fetcher,alias,methods,guard,child};
}
/** Fixed cleanup-only factual snapshot. Historical receipts remain dated facts;
 * fresh native holders, owner revision, provider bytes and original C1 govern
 * this invocation. Task1's forward reader above is unchanged. */
const coupledOwnerSnapshots=new WeakMap();
export function readPrivateQaFiniteOwnerCleanup(options,originalLease){
 return readOwnerCleanup(options,originalLease,false);
}
export function readPrivateQaFiniteCoupledOwnerCleanup(options,originalLease){
 return readOwnerCleanup(options,originalLease,true);
}
async function readOwnerCleanup(options,originalLease,coupled){
 const life=cleanupLifetime(options,originalLease),{ctx,env,c,storage,get,list,db,withSession,node,nodeName,reader,publisher,fetcher,child}=life;
 const actorId=c.actorId,qaVersionId=c.qa,expected=readFiniteQaBootstrapSourceExpectations(),resident=readPrivateQaFiniteCandidate();
 const qaNamespaceId=finitePublicProfileTemplate('qaLive').bindings.find(b=>b.name==='AFW_INDEPENDENT_CLOSURE').namespace_id;
 const obligations=await child(()=>Reflect.apply(list,storage,[{prefix:'afw.finite-preparation-cleanup.v1:',limit:3}]));
 if(!obligations.size){
  for(const prefix of ['afw.finite-policy-effect.v1:','afw.finite-preparation-issuer.v1:','afw.finite-owner-issuer-provenance.v1:','afw.finite-preparation-notice.v1:','afw.finite-owner-cleanup.v1:'])if((await child(()=>Reflect.apply(list,storage,[{prefix,limit:1}]))).size)fail();
  return null;
 }
   const read=key=>child(()=>Reflect.apply(get,storage,[key]));
   const rows=(prefix,limit)=>child(()=>Reflect.apply(list,storage,[{prefix,limit}]));
   const request=(path,cap=65536,token=reader)=>child(async l=>{
    let response,stream;
    try{
     // Keep the actual fetch and body/cancellation lifecycle retained even if a
     // timeout wins. An aborted signal is never physical-settlement evidence.
     response=await retain(fetcher(CF+path,{method:'GET',redirect:'manual',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',headers:{Authorization:'Bearer '+token,Accept:'application/json','Cache-Control':'no-cache'}}));current(l);
     const date=Date.parse(response?.headers?.get('date')??''),length=response?.headers?.get('content-length');
     if(!(response instanceof Response)||response.status!==200||response.redirected||!response.body||!Number.isSafeInteger(date)||Math.abs(Date.now()-date)>5000||
      !/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type')??'')||response.headers.has('age')&&response.headers.get('age')!=='0'||response.headers.has('retry-after')||response.headers.has('link')||
      ['HIT','STALE','REVALIDATED','UPDATING'].includes(response.headers.get('cf-cache-status')?.toUpperCase())||length!==null&&(!/^\d+$/.test(length)||Number(length)>cap))fail();
     stream=response.body.getReader();const chunks=[];let size=0;
     for(;;){const part=await retain(stream.read());current(l);if(part.done)break;if(!(part.value instanceof Uint8Array)||(size+=part.value.length)>cap)fail();chunks.push(part.value);}
     if(length!==null&&Number(length)!==size)fail();
     return {value:JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks,size))),date};
    }finally{if(stream)await retain(stream.cancel()).catch(()=>{});else if(response?.body&&!response.body.locked)await retain(response.body.cancel()).catch(()=>{});}
   });
   const select=(sql,args=[])=>child(async l=>{
    const session=Reflect.apply(withSession,db,['first-primary']),method=session?.prepare;
    if(typeof method!=='function'||!sql.startsWith('SELECT '))fail();
    const statement=Reflect.apply(method,session,[sql]),bind=statement?.bind;if(typeof bind!=='function')fail();
    const bound=Reflect.apply(bind,statement,args),first=bound?.first;if(typeof first!=='function')fail();
    const result=await retain(Reflect.apply(first,bound,[]));current(l);if(session.prepare!==method)fail();return result;
   });
   // Each factual ALL is the first statement of its own primary session.
   const selectAll=(sql,args,cap)=>child(async l=>{
    const session=Reflect.apply(withSession,db,['first-primary']),method=session?.prepare;
    if(typeof method!=='function')fail();
    const statement=Reflect.apply(method,session,[sql]),bind=statement?.bind;if(typeof bind!=='function')fail();
    const bound=Reflect.apply(bind,statement,args),all=bound?.all;if(typeof all!=='function')fail();
    const actual=retain(Reflect.apply(all,bound,[])),result=await actual;current(l);
    if(session.prepare!==method||statement.bind!==bind||bound.all!==all||result?.success!==true||!Array.isArray(result.results)||result.results.length>cap)fail();
    return result.results.map(row=>own(row));
   });
   const facts=async()=>{
    const a=await child(l=>readPrivateQaFiniteInitialAnchors({ctx,env},l)),{capsule,material,plan}=a;
    if(capsule.sourceRevision!==expected.sourceRevision||capsule.sourceTree!==expected.sourceTree||capsule.qaVersionId!==qaVersionId||capsule.moduleHash!==resident.module.sha256)fail();
    if(Date.now()>=Math.min(capsule.C1,plan.readerExpiresAt,plan.publisherExpiresAt))fail();
    if(Date.now()<capsule.C0||Date.now()>=capsule.C1||capsule.recordedAt>Date.now()||a.alarm!==null&&a.alarm!==a.state.nextAt)fail();
    let policy=null,restore=null;
    if(coupled){
     const check=()=>{current(originalLease);return Date.now();};
     const parent=Object.freeze({signal:originalLease.signal,deadline:plan.C1,check});
     policy=await retain(readPrivateQaFiniteOriginalPolicyLineage({ctx,env,parent}));
     restore=await retain(readPrivateQaFiniteBusinessRestoreEvidence({ctx,env,check}));
     if(restore.kind==='ambiguous'||restore.handoffHash!==policy.handoffHash)fail();
    }else if((await rows('afw.qa-finite-trial.v1:',1)).size)fail();
    const selected=await child(l=>createFiniteOwnerPreparationStore({storage,now:Date.now}).readSelected({sourceRevision:capsule.sourceRevision},l));
    const selectionRows=await rows('source-selection:'+capsule.sourceRevision+':',3);
    if(!selected&&selectionRows.size||selected&&selectionRows.size!==2||coupled&&!selected?.binding)fail();
    const backupRaw=[],backupRead=async(key,kind)=>{const raw=await read(key);backupRaw.push([key,raw]);return uploadRecord(kind,raw);};
    const up='afw.finite-initial-upload.v1:'+plan.entryHash+':',backup=await backupRead(up+'backup','Backup'),receipt=await backupRead(up+'receipt','Receipt');
    for(const k of ['entryHash','materialHash','sourceRevision','sourceTree','qaVersionId','initialInstanceId','baselineVersionId','baselineDeploymentId'])if(receipt[k]!==plan[k]||backup[k]!==plan[k])fail();
    if(backup.recordHash!==plan.manifestHash||receipt.manifestHash!==plan.manifestHash||receipt.uploadedVersionId!==capsule.activatedVersionId||receipt.moduleHash!==plan.moduleHash||receipt.configurationHash!==plan.configurationHash||backup.retainedIds.preconnectionId!==capsule.preconnectionId||canonical(backup.retainedIds)!==canonical({preconnectionId:capsule.preconnectionId,trialId:material.originalContext.trialId,activationKey:material.originalContext.publication.activationKey,withdrawalRequestId:material.originalContext.withdrawalRequestId,saveIdempotencyKey:material.originalContext.saveIdempotencyKey})||receipt.recordedAt>capsule.recordedAt)fail();
    const chunks=[];let bytes=0;
    for(const c of backup.chunks){const chunk=await backupRead(up+'chunk:'+String(c.index).padStart(3,'0'),'Chunk');if(chunk.manifestHash!==backup.recordHash||chunk.index!==c.index||chunk.bytes!==c.bytes||chunk.sha256!==c.sha256)fail();const part=Buffer.from(chunk.content,'base64');bytes+=part.length;if(bytes>2097152)fail();chunks.push(part);}
    if(bytes!==backup.moduleBytes||sha(Buffer.concat(chunks,bytes))!==backup.moduleHash)fail();
    const prefix='connection-preparation:'+capsule.preconnectionId+':',inventory=await rows(prefix,9);
    const cleanupScope=await child(l=>readFiniteOwnerCleanupScope({storage,preconnectionId:capsule.preconnectionId},l));
    if(!coupled&&selected?.binding){
     const parent=Object.freeze({signal:originalLease.signal,deadline:plan.C1,check:()=>{current(originalLease);return Date.now();}});
     policy=await retain(readPrivateQaFinitePreHandoffPolicy({ctx,env,parent,anchors:a,selected,cleanupScope,backup}));
     restore={kind:'no_restore',handoffHash:null};
    }
    const allEffects=await rows('afw.finite-policy-effect.v1:',policy?23:17);
    const effects=policy?partitionFiniteCoupledPolicyEffects(allEffects,policy):allEffects;
    const enrollment=await rows('afw.finite-preparation-cleanup.v1:',3);
    if(inventory.size>8||effects.size>16||enrollment.size>2)fail();
    for(const k of inventory.keys())if(!['record','source','connection:approval','notices:approval','finite:approval','grant','connection','notice'].some(s=>k===prefix+s))fail();
    for(const k of enrollment.keys())if(!['enrollment','ack'].some(s=>k==='afw.finite-preparation-cleanup.v1:'+s))fail();
    const issuer=await child(l=>createFinitePreparationIssuerJournal({ctx,env}).read({preconnectionId:capsule.preconnectionId},l));
    const sdk=await child(l=>sdkJournal({ctx,env}).read({preconnectionId:capsule.preconnectionId},l));
    const notice=await child(l=>noticeJournal({ctx,env}).read({preconnectionId:capsule.preconnectionId},l));
    const ownerFacts={tickets:[...await rows('owner-ticket:',7)],projects:[...await rows('owner-project-ref:',2)],approvals:[...await rows('connection-approval:',4)],preparations:[...await rows('preparation:',3)],selections:[...await rows('afw.finite-owner-selection.v1:',2)]};
    return {capsule,material,plan,a,inventory,effects,enrollment,issuer,sdk,notice,ownerFacts,cleanupScope,selected,selectionRows,policy,restore,anchor:canonical({anchors:a,backupRaw,inventory:[...inventory],effects:[...allEffects],policy,restore,enrollment:[...enrollment],issuer,sdk:sdk.entries,notice,ownerFacts,cleanupScope,selected,selectionRows:[...selectionRows]})};
   };
   const first=await facts(),{capsule,material,plan}=first,p=material.ownerSelection;
   if(plan.moduleBytes!==resident.bytes.length||sha(resident.bytes)!==capsule.moduleHash||material.originalContext.original.containerId!==Reflect.apply(nodeName,node,['afw-own-event-one-occurrence-v1']).toString())fail();
   const owned=async()=>{
    const value=await select('SELECT id,user_id,revision FROM site_projects WHERE id=? AND user_id=?',[p.project.projectId,p.subject]);
    if(!value||value.id!==p.project.projectId||value.user_id!==p.subject||value.revision!==p.project.revision)fail();
    return {projectId:value.id,revision:value.revision,synthetic:true};
   };
   const verifyCredential=async(token,id,expiresAt)=>{
    const v=finiteCfEnvelope((await request('/tokens/verify',8192,token)).value);fields(v,['id','status','expires_on',...Object.hasOwn(v,'not_before')?['not_before']:[]]);
    if(v.id!==id||v.status!=='active'||Date.parse(v.expires_on)!==expiresAt||Date.parse(v.expires_on)<=Date.now()||v.not_before!=null&&(!Number.isSafeInteger(Date.parse(v.not_before))||Date.parse(v.not_before)>Date.now()))fail();
   };
   const credentials=async()=>{
    const readerWork=retain(Promise.resolve().then(()=>verifyCredential(reader,plan.readerId,plan.readerExpiresAt)));
    const publisherWork=retain(Promise.resolve().then(()=>verifyCredential(publisher,plan.publisherId,plan.publisherExpiresAt)));
    const joined=await retain(Promise.allSettled([readerWork,publisherWork]));
    current(originalLease);if(joined.some(result=>result.status!=='fulfilled'))fail();
   };
   const readQaPrimary=async()=>{
    const qaPointer=finiteQaPointer(await request('/workers/scripts/'+QA+'/deployments?per_page=1'));
    if(canonical(qaPointer)!==canonical(material.qaBootstrap.currentPointer))fail();
    const q=finiteCfEnvelope((await request('/workers/workers/'+QA+'/versions/'+qaVersionId+'?include=modules',4500000)).value);
    if(q.id!==qaVersionId||!Array.isArray(q.urls)||q.urls.length||!Array.isArray(q.modules)||q.modules.length!==1)fail();
    const qaModule=fields(q.modules[0],['name','content_type','content_base64']),expectedModule=material.qaBootstrap.record.qaLive.module;
    if(qaModule.name!==expectedModule.name||qaModule.content_type!=='application/javascript+module'||typeof qaModule.content_base64!=='string'||qaModule.content_base64.length>Math.ceil(expectedModule.bytes/3)*4)fail();
    const bytes=Buffer.from(qaModule.content_base64,'base64');
    if(bytes.toString('base64')!==qaModule.content_base64||bytes.length!==expectedModule.bytes||sha(bytes)!==expectedModule.sha256)fail();
    const qaConfiguration=readFiniteQaProviderConfiguration(q,expectedModule.exports);
    return {qaMetadata:projectFinitePublicConfiguration({role:'qaLive',metadata:qaConfiguration})};
   };
   const readMPrimary=async f=>{
    const rawPointer=await request('/workers/scripts/'+CANARY+'/deployments?per_page=1'),pointer=finiteQaPointer(rawPointer),deployment=finiteCfEnvelope(rawPointer.value).deployments[0];
    const restored=f.a.records['restore-ack'],restoreSend=f.a.records['restore-send'],{policy,restore}=f;
    let recovery=null;
    if(policy){
     if(restoreSend||restored){
      if(restore.kind!=='no_restore')fail();
      const paired=readFiniteCoupledOriginalRestore({plan,from:policy.pin,send:restoreSend,ack:restored,at:Date.now(),
       activationCompletionHash:f.a.records['activation-completion']?.recordHash,
       originalDeploymentId:f.a.records['activation-ack']?.deploymentId});
      if(!paired||pointer.versionId!==paired.versionId||pointer.deploymentId!==paired.deploymentId||
         deployment.annotations?.['workers/message']!==paired.annotation)fail();
      recovery='original_restore_observed';
     }else recovery=qualifyFiniteCoupledCleanupPointer({policy,restore,pointer,deployment});
    }
    const isRestored=!!restored||recovery==='prior_restore_observed';
    if(isRestored){
     if(!policy&&(!restoreSend||restored.sendHash!==restoreSend.recordHash||restored.planHash!==plan.recordHash||restored.acknowledgedAt<restoreSend.issuedAt||restored.acknowledgedAt>=restoreSend.deadline||pointer.versionId!==plan.baselineVersionId||pointer.deploymentId!==restored.deploymentId||deployment.annotations?.['workers/message']!=='afw-finite-initial-restore-'+plan.recordHash))fail();
     const baseline=qualifyFiniteInitialHistoricalBaseline(finiteCfEnvelope((await request('/workers/workers/'+CANARY+'/versions/'+plan.baselineVersionId+'?include=modules',4500000)).value));
     const backup=uploadRecord('Backup',await read('afw.finite-initial-upload.v1:'+plan.entryHash+':backup'));
     if(sha(baseline.bytes)!==backup.moduleHash||restorationConfigurationHash(baseline.rawConfiguration)!==backup.rawConfigurationHash)fail();
    }

    const metadata=finiteCfEnvelope((await request('/workers/workers/'+CANARY+'/versions/'+capsule.activatedVersionId+'?include=modules',4500000)).value);
    const configuration=qualifyFiniteInitialUploadedVersion(metadata,capsule.activatedVersionId,plan.configuration,resident.bytes);
    if(restorationConfigurationHash(configuration)!==capsule.configurationHash||finiteInitialCapsuleBindingsHash(configuration.bindings)!==capsule.bindingsHash)fail();
    const binding=name=>configuration.bindings.find(b=>b.name===name),text=name=>binding(name)?.text;
    if(text('AFW_OAUTH_PILOT_CLIENT_ID')!==p.clientId||text('AFW_OAUTH_PILOT_PROJECT_ID')!==p.project.projectId||text('AFW_OAUTH_RESOURCE')!==p.resource||text('ACCESS_TEAM_DOMAIN')!==p.access.teamDomain||text('ACCESS_AUD')!==p.access.audience||text('AFW_OAUTH_PILOT_EXPIRES_AT')!==new Date(capsule.C0).toISOString()||canonical(binding('DELEGATED_RATE_LIMITER'))!==canonical(p.limiter))fail();
    const project=await owned();
    let currentConfiguration=configuration;
    if(policy){
     const raw=finiteCfEnvelope((await request('/workers/workers/'+CANARY+'/versions/'+policy.pin.versionId+'?include=modules',4500000)).value);
     qualifyPrivateQaFiniteOriginalPolicyUpload({ctx,env,policy,metadata:raw,check:()=>{current(originalLease);return Date.now();}});
     currentConfiguration=ownerVersionConfiguration(raw,Object.keys(plan.configuration));
    }else if(!isRestored&&(pointer.versionId!==capsule.activatedVersionId||pointer.deploymentId!==capsule.activatedDeploymentId)){
     const raw=finiteCfEnvelope((await request('/workers/workers/'+CANARY+'/versions/'+pointer.versionId+'?include=modules',4500000)).value);
     const configKeys=Object.keys(plan.configuration),wrappers=['id','number','startup_time_ms','annotations','urls','source','created_on','author_id','author_email','modules'];
     fields(raw,[...configKeys,...wrappers.filter(k=>Object.hasOwn(raw,k)),...Object.hasOwn(raw,'cache_options')?['cache_options']:[]]);
     if(raw.id!==pointer.versionId||!Array.isArray(raw.urls)||raw.urls.length||!Array.isArray(raw.modules)||raw.modules.length!==1)fail();
     const cfg=structuredClone(own(Object.fromEntries(configKeys.map(k=>[k,raw[k]]))));
     fields(cfg.exports,['default','AfwNodeControl','AfwOwnEventNode']);
     for(const [name,e]of Object.entries(cfg.exports)){const keys=name==='AfwOwnEventNode'?['type','storage','container']:['type'];fields(e,[...keys,...Object.hasOwn(e,'state')?['state']:[],...Object.hasOwn(e,'cache')?['cache']:[]]);if(Object.hasOwn(e,'state')){if(e.state!=='created')fail();delete e.state;}if(Object.hasOwn(e,'cache')){fields(e.cache,['enabled']);if(name==='AfwOwnEventNode'||e.cache.enabled!==false)fail();delete e.cache;}}
     if(Object.hasOwn(raw,'cache_options')){const keys=['enabled','cross_version_cache'].filter(k=>Object.hasOwn(raw.cache_options??{},k));if(!keys.length)fail();fields(raw.cache_options,keys);if(keys.some(k=>raw.cache_options[k]!==false))fail();}
     const enabled=name=>cfg.bindings.find(b=>b.name===name)?.text;
     const phase=enabled('AFW_DELEGATED_OAUTH_ENABLED')==='true'?(enabled('AFW_DOSSIER_MONITORING_OWNER_ENABLED')==='true'?'notice_consent':'read_consent'):'closed_ui';qualifyFiniteConnectionProfile({phase,metadata:cfg});
     const currentModule=fields(raw.modules[0],['name','content_type','content_base64']);if(currentModule.name!=='index.mjs'||currentModule.content_type!=='application/javascript+module'||typeof currentModule.content_base64!=='string'||currentModule.content_base64!==Buffer.from(resident.bytes).toString('base64'))fail();currentConfiguration=cfg;
    }
    const versionRows=f.effects,versions={};
    for(const [key,raw]of versionRows){if(!key.endsWith(':ack'))continue;const ack=prepDecode('ConnectionAck',raw);
     const match=[...versionRows].find(([k,v])=>k.endsWith(':send')&&prepHash('ConnectionSend',prepDecode('ConnectionSend',v))===ack.sendHash&&prepDecode('ConnectionSend',v).effect==='upload');if(!match||ack.resourceId===pointer.versionId)continue;
     const value=finiteCfEnvelope((await request('/workers/workers/'+CANARY+'/versions/'+ack.resourceId+'?include=modules',4500000)).value);
     const cfgKeys=Object.keys(plan.configuration),wrappers=['id','number','startup_time_ms','annotations','urls','source','created_on','author_id','author_email','modules'];fields(value,[...cfgKeys,...wrappers.filter(k=>Object.hasOwn(value,k)),...Object.hasOwn(value,'cache_options')?['cache_options']:[]]);
     if(value.id!==ack.resourceId||!Array.isArray(value.urls)||value.urls.length||!Array.isArray(value.modules)||value.modules.length!==1)fail();
     const m=fields(value.modules[0],['name','content_type','content_base64']);if(m.name!=='index.mjs'||m.content_type!=='application/javascript+module'||m.content_base64!==Buffer.from(resident.bytes).toString('base64'))fail();
     versions[ack.resourceId]=ownerVersionConfiguration(value,cfgKeys);
    }
    versions[capsule.activatedVersionId]=configuration;versions[policy?.pin.versionId??pointer.versionId]=currentConfiguration;
    return {versions,project,pointer,deployment,isRestored,recovery,currentConfiguration,configuration,initialBaseline:{versionId:capsule.activatedVersionId,deploymentId:capsule.activatedDeploymentId,moduleHash:sha(resident.bytes),configurationHash:finiteActivationConfigurationHash(plan.configuration),bindingsHash:finiteInitialCapsuleBindingsHash(configuration.bindings)}};
   };
   const primary=async f=>{
    await credentials();
    const qaWork=retain(Promise.resolve().then(readQaPrimary)),mWork=retain(Promise.resolve().then(()=>readMPrimary(f)));
    const joined=await retain(Promise.allSettled([qaWork,mWork]));
    current(originalLease);if(joined.some(result=>result.status!=='fulfilled'))fail();
    const {qaMetadata}=joined[0].value,{versions,project,pointer,deployment,isRestored,recovery,currentConfiguration,configuration,initialBaseline}=joined[1].value;
    const qaSdkBindingFacts=qualifyFiniteOwnerSdkBindingFacts({qaMetadata,mMetadata:currentConfiguration});
    qualifyFiniteOwnerSdkBindingFacts({qaMetadata,mMetadata:configuration});
    return {versions,project,pointer,deployment,isRestored,recovery,currentConfiguration,qaSdkBindingFacts,initialBaseline};
   };
   const observed=await primary(first);
   const source=validateFiniteOwnerSource({sourceRevision:capsule.sourceRevision,actorId,qaNamespaceId,qaVersionId,origin:'https://delegated-canary.agentfriendlyweb.dev',phase:'closed_ui',access:p.access,clientId:p.clientId,resource:p.resource,project:observed.project,goal:p.goal,
    programContext:{programHash:material.originalContext.original.programHash,sourceRevision:material.originalContext.original.sourceRevision,originalContextHash:digest('afw.finite-original-context.v1',material.originalContext)},
    initialBaseline:observed.initialBaseline,currentPublication:{stage:null,versionId:capsule.activatedVersionId,deploymentId:capsule.activatedDeploymentId,receiptHash:null},window:{startedAt:capsule.I0,expiresAt:capsule.C0}});
   const issuerPrimary=async(f,data,enrollment,ack,receipt,getRecord)=>{
    const id=capsule.preconnectionId,issuer=f.issuer,i=issuer.reservation?.identity;
    const schema=await select('SELECT type,name,sql FROM sqlite_schema WHERE name=?',['finite_preparation_issuer_fences']);
    const grantLink=await getRecord('readLink',{kind:'grant',preconnectionId:id},false),relation=await getRecord('readPreconnectionConnection',{preconnectionId:id},false);
    if(!schema){if(i||grantLink||relation)fail();return {schema:null};}
    fields(schema,['type','name','sql']);const normalized=x=>typeof x==='string'?x.replace(/\s+/g,' ').trim().replace(/;$/,''):null;
    if(schema.type!=='table'||schema.name!=='finite_preparation_issuer_fences'||normalized(schema.sql)!==normalized(FINITE_PREPARATION_ISSUER_SCHEMA[0]))fail();
    const fence=await select('SELECT preconnection_id,authorization_hash,grant_id,enrollment_hash,identity_hash,reserved_at,forward_until,cleanup_until,fence_request_id,fenced_at FROM finite_preparation_issuer_fences WHERE preconnection_id=?',[id]);
    if(!i){if(fence||grantLink||relation)fail();return {schema,fence,grantLink,relation};}
    if(!receipt||!enrollment||!ack||i.preconnectionId!==id||i.enrollmentHash!==enrollment.recordHash||i.capsuleHash!==capsule.capsuleHash||i.sourceRevision!==capsule.sourceRevision||i.qaVersionId!==qaVersionId||i.actorId!==actorId||i.subject!==p.subject||i.accessRealmHash!==data.preconnection.owner.accessRealmHash||i.projectId!==p.project.projectId||i.projectRevision!==p.project.revision||i.clientId!==p.clientId||i.resource!==p.resource||i.I0!==capsule.I0||i.C0!==capsule.C0||i.C1!==capsule.C1||i.reservedAt<ack.acknowledgedAt||i.reservedAt>Date.now()||issuer.reservation.issuedAt>Date.now()||Date.parse(i.consentExpiresAt)>data.preconnection.expiresAt)fail();

    for(const v of Object.values(issuer.operations)){
     if(v.ack&&!v.send||v.ack?.observedAt>Date.now())fail();
    }
    const ops=issuer.operations,expectedFence={preconnection_id:id,authorization_hash:i.authorizationHash,grant_id:i.grantId,enrollment_hash:i.enrollmentHash,identity_hash:i.identityHash,reserved_at:i.reservedAt,forward_until:i.C0,cleanup_until:i.C1,fence_request_id:null,fenced_at:null};
    if(fence&&(canonical({...fence,fence_request_id:null,fenced_at:null})!==canonical(expectedFence)||fence?.fenced_at!==null&&fence&&(!issuer.operations.close_fence.send||fence.fence_request_id!==issuer.operations.close_fence.send.requestId||fence.fenced_at<issuer.operations.close_fence.send.issuedAt||fence.fenced_at>=issuer.operations.close_fence.send.deadline)))fail();
    const consent=await select('SELECT handle_hash,user_id,kind,project_id,client_id,resource,scopes_json,expires_at,consumed_at FROM delegated_consent_sessions WHERE handle_hash=?',[i.authorizationHash]);
    const grant=await select('SELECT id,user_id,client_id,project_id,resource,scopes_json,created_at,expires_at,revoked_at,exchanged_at FROM delegated_access_grants WHERE id=?',[i.grantId]);
    const authorization=await getRecord('readAuthorizationLink',{authorizationHash:i.authorizationHash},false);
    const rowAck=(op,row)=>{const v=ops[op];if(!v.send){if(row)fail();return;}if(!v.ack)return;if(v.ack.outcome==='no_mutation'){if(v.ack.rowHash!==null||row)fail();return;}if(!row||v.ack.rowHash!==digest('afw.finite-preparation-issuer-row.v1',row))fail();};
    rowAck('open_fence',fence?{...fence,fence_request_id:null,fenced_at:null}:null);
    if(!fence&&(consent||grant||authorization||grantLink||relation||ops.authorization.send||ops.consume.send||ops.grant.send))fail();
    if(consent){
     const expected={handle_hash:i.authorizationHash,user_id:i.subject,kind:'authorize',project_id:i.projectId,client_id:i.clientId,resource:i.resource,scopes_json:JSON.stringify(i.requestedScopes),expires_at:i.consentExpiresAt,consumed_at:consent.consumed_at};
     if(canonical(consent)!==canonical(expected)||consent.consumed_at!==''&&(!iso(consent.consumed_at)||Date.parse(consent.consumed_at)<i.reservedAt||Date.parse(consent.consumed_at)>Date.now()||Date.parse(consent.consumed_at)>=Date.parse(consent.expires_at)))fail();
    }
    rowAck('authorization',consent?{...consent,consumed_at:''}:null);
    rowAck('consume',consent?.consumed_at?consent:null);
    if(authorization){
     if(!consent||authorization.preconnectionId!==id||authorization.authorizationHash!==i.authorizationHash||authorization.subjectHash!==data.ticket.subjectHash||authorization.sourceRevision!==source.sourceRevision||authorization.projectRef!==data.ticket.projectRef||authorization.clientId!==i.clientId||authorization.resource!==i.resource||authorization.issuedAt<i.reservedAt||authorization.issuedAt>Date.now()||authorization.expiresAt>Math.min(data.preconnection.expiresAt,Date.parse(consent.expires_at)))fail();
    }
    if(grant){
     let scopes;try{scopes=JSON.parse(grant.scopes_json);}catch{fail();}
     if(!consent?.consumed_at||!authorization||grant.id!==i.grantId||grant.user_id!==i.subject||grant.client_id!==i.clientId||grant.project_id!==i.projectId||grant.resource!==i.resource||!Array.isArray(scopes)||scopes[0]!=='afw:project:read'||new Set(scopes).size!==scopes.length||scopes.some(s=>!i.requestedScopes.includes(s))||JSON.stringify(scopes)!==grant.scopes_json||grant.revoked_at!==''&&(!iso(grant.revoked_at)||Date.parse(grant.revoked_at)<Date.parse(grant.created_at)||Date.parse(grant.revoked_at)>Date.now())||!iso(grant.created_at)||!iso(grant.expires_at)||grant.exchanged_at!==''&&(!iso(grant.exchanged_at)||Date.parse(grant.exchanged_at)>Date.now()||Date.parse(grant.exchanged_at)<Date.parse(grant.created_at)||Date.parse(grant.exchanged_at)>=Date.parse(grant.expires_at))||Date.parse(grant.created_at)<Date.parse(consent.consumed_at)||Date.parse(grant.created_at)>Date.now()||Date.parse(grant.expires_at)>Math.min(i.C0,Date.parse(consent.expires_at),data.preconnection.expiresAt))fail();

    }
    rowAck('grant',grant?{...grant,exchanged_at:'',revoked_at:''}:grant);
    if(grantLink){
     if(!grant||!authorization||grantLink.preconnectionId!==id||grantLink.authorizationHash!==i.authorizationHash||grantLink.grantId!==i.grantId||grantLink.grantHash!==sha(i.grantId)||grantLink.acceptedAt<Date.parse(grant.created_at)||grantLink.acceptedAt>Date.now())fail();
    }
    let connection=null;
    if(relation){
     if(!grantLink||relation.preconnectionId!==id||relation.grantHash!==grantLink.grantHash||relation.linkedAt<grantLink.acceptedAt||relation.linkedAt>Date.now())fail();
     connection=await getRecord('readConnectionRef',{connectionRef:relation.connectionRef});
     if(connection.connectionRef!==relation.connectionRef||connection.subject!==i.subject||connection.grantId!==i.grantId||connection.clientId!==i.clientId||connection.projectId!==i.projectId||connection.resource!==i.resource||connection.issuedAt!==relation.linkedAt||connection.expiresAt>Math.min(data.preconnection.expiresAt,data.preconnection.owner.accessExpiresAt,Date.parse(grant.expires_at)))fail();
    }
    return {schema,fence,consent,grant,authorization,grantLink,relation,connection};
   };
   const noticePrimary=async(f,data,issuerFacts)=>{
    const n=f.notice,r=n.reservation,i=f.issuer.reservation?.identity;
    if(n.freeze)fail(); // Future notice cleanup is not part of this unit.
    const objects=await selectAll("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE tbl_name IN ('dossier_monitoring_consent_events','dossier_monitoring_owner_tickets') AND sql IS NOT NULL ORDER BY name LIMIT 8",[],8);
    if(objects.length!==0&&objects.length!==7)fail();
    const empty={schema:null,tickets:[],events:[]};
    if(!objects.length){if(r)fail();return empty;}
    const normalize=x=>x.replace(/\s+/g,' ').trim().replace(/;$/,'').replace(/^CREATE (TABLE|INDEX|TRIGGER) IF NOT EXISTS /,'CREATE $1 ');
    for(const row of objects)fields(row,['type','name','tbl_name','sql']);
    for(const def of FINITE_PREPARATION_MONITORING_SCHEMA){
     const [,kind,name]=def.match(/^CREATE (TABLE|INDEX|TRIGGER) IF NOT EXISTS (\w+)/),table=kind==='TABLE'?name:def.match(/(?: ON | ON)(\w+)/)?.[1];
     if(!objects.some(row=>row.type===kind.toLowerCase()&&row.name===name&&row.tbl_name===table&&typeof row.sql==='string'&&normalize(row.sql)===normalize(def)))fail();
    }
    const schema={objects};
    if(!i){if(r)fail();return {...empty,schema};}
    const tickets=await selectAll('SELECT handle_hash,request_id,user_id,grant_id,project_id,client_id,resource,purpose,action,revision,expected_sequence,issued_at,expires_at,permission_expires_at FROM dossier_monitoring_owner_tickets WHERE grant_id=? ORDER BY handle_hash LIMIT 2',[i.grantId],2);
    let events=await selectAll('SELECT sequence,grant_id,project_id,user_id,client_id,resource,revision,action,purpose,request_id,issued_at,expires_at FROM dossier_monitoring_consent_events WHERE grant_id=? ORDER BY sequence LIMIT 3',[i.grantId],3);
    if(tickets.length>=2||events.length>2)fail();
    const withdrawals=events.filter(e=>e.action==='revoke');
    if(withdrawals.length>1)fail();
    const grants=events.filter(e=>e.action==='grant');if(grants.length>1||withdrawals.length&&!grants.length)fail();
    for(const e of withdrawals)if(!i||e.grant_id!==i.grantId||e.project_id!==i.projectId||e.user_id!==i.subject||e.client_id!==i.clientId||e.resource!==i.resource||e.revision!==i.projectRevision||e.purpose!=='afw.dossier-monitoring.v1'||!Number.isSafeInteger(e.issued_at)||e.issued_at!==e.expires_at||e.issued_at<Date.parse(issuerFacts.grant?.created_at)||e.issued_at>Date.now()||e.sequence<=grants[0].sequence)fail();
    const allEvents=events;events=grants;
    if(!r){if(tickets.length||events.length)fail();return {schema,tickets,events};}
    const grant=issuerFacts.grant,ops=f.issuer.operations,sdk=f.sdk;
    if(!grant||!issuerFacts.authorization||!issuerFacts.grantLink||!issuerFacts.relation||!issuerFacts.connection||!data.preconnection||!data.approval||!sdk.root||!sdk.grant||!['sdk_begin','sdk_approve','sdk_complete'].every(op=>sdk.operations[op].send&&sdk.operations[op].observed)||!ops.grant.ack||ops.grant.ack.outcome!=='applied')fail();
    for(const [name,op]of Object.entries(ops))if(!['close_fence','revoke_grant'].includes(name)&&(op.send&&!op.ack||op.ack&&!op.send))fail();
    const expectedGrant={scopes:JSON.parse(grant.scopes_json),createdAt:grant.created_at,expiresAt:grant.expires_at};
    const t=r.ticket,ceil=Math.min(r.accessExpiresAt,r.preconnectionExpiresAt,data.approval.expiresAt,issuerFacts.connection.expiresAt,i.C0,Date.parse(i.consentExpiresAt),Date.parse(grant.expires_at));
    if(canonical(r.identity)!==canonical(i)||r.issuerReservationHash!==f.issuer.reservation.recordHash||r.originalGrantAckHash!==ops.grant.ack.recordHash||r.grantLinkHash!==prepHash('GrantLink',issuerFacts.grantLink)||r.connectionHash!==prepHash('ConnectionRef',issuerFacts.connection)||canonical(r.expectedGrant)!==canonical(expectedGrant)||r.consumedAt!==issuerFacts.consent.consumed_at||r.preconnectionExpiresAt!==data.preconnection.expiresAt||r.accessExpiresAt>Math.min(data.preconnection.owner.accessExpiresAt,i.C0)||r.accessExpiresAt<=r.issuedAt||r.issuedAt>Date.now()||t.expiresAt>ceil||t.permissionExpiresAt>ceil)fail();

    const {send,ack}=n.operations.ticket;
    if(send?.issuedAt>Date.now()||ack?.observedAt>Date.now())fail();
    const row=expectedNoticeTicket(i,t);
    if(tickets.some(v=>canonical(v)!==canonical(row)))fail();
    if(!send&&tickets.length)fail();
    if(ack?.outcome==='applied'&&(tickets.length!==1||ack.sequence!==null||ack.rowHash!==digest('afw.finite-preparation-notice-row.v1',tickets[0])))fail();
    if(ack?.outcome==='no_mutation'&&(tickets.length||ack.rowHash!==null||ack.sequence!==null))fail();
    const consent=n.operations.consent;
    if(!consent.send){if(consent.ack||events.length)fail();}
    else{
     if(ack?.outcome!=='applied'||tickets.length!==1||consent.send.issuedAt>Date.now()||consent.ack?.observedAt>Date.now())fail();
     for(const event of events)qualifyNoticeConsentEvent(event,i,t,consent.send);
     if(consent.ack?.outcome==='applied'&&(events.length!==1||consent.ack.rowHash!==digest('afw.finite-preparation-notice-row.v1',events[0])||consent.ack.sequence!==events[0].sequence||events[0].issued_at>consent.ack.observedAt))fail();
     if(consent.ack?.outcome==='no_mutation'&&(events.length||consent.ack.rowHash!==null||consent.ack.sequence!==null))fail();
    }
    return {schema,tickets,events,withdrawals,allEvents};
   };
   const qualify=async(f,actual)=>{
    const store=createFiniteOwnerPreparationStore({storage,now:Date.now}),id=capsule.preconnectionId,prefix='connection-preparation:'+id+':';
    const getRecord=async(method,arg,required=true)=>{const v=await child(l=>store[method](arg,l));if(v.status==='absent'&&!required)return null;if(v.status!=='observed')fail();return v.record;};
    const data={};
    if(f.inventory.size){
     data.sourceSnapshot=await getRecord('readOwnerSourceSnapshot',{preconnectionId:id});
     if(data.sourceSnapshot.preconnectionId!==id||canonical(data.sourceSnapshot.source)!==canonical(source))fail();
     data.ticket=await getRecord('readTicket',{ticketHash:data.sourceSnapshot.initialTicketHash},false);
     if(!data.ticket){
      data.ticketUse=await getRecord('readTicketUse',{ticketHash:data.sourceSnapshot.initialTicketHash},false);
      data.preconnection=await getRecord('readPreconnection',{preconnectionId:id},false);
      if(data.ticketUse||data.preconnection||f.inventory.size!==1||!f.inventory.has(prefix+'source')||f.enrollment.size||f.effects.size||f.issuer.reservation)fail();
     }else{
     data.projectRef=await getRecord('readProjectRef',{projectRef:data.ticket.projectRef});
     const t=data.ticket,map=data.projectRef,realm=evidence('realm',{...source.access,origin:source.origin}),subject=evidence('subject',{accessRealmHash:realm,subject:p.subject});
     if(t.ticketHash!==data.sourceSnapshot.initialTicketHash||t.preconnectionId!==id||t.sourceRevision!==source.sourceRevision||t.action!=='connection'||t.connectionRef!==null||t.subjectHash!==subject||map.preconnectionId!==id||map.projectRef!==t.projectRef||map.sourceRevision!==source.sourceRevision||map.projectId!==source.project.projectId||map.revision!==source.project.revision||map.subjectHash!==subject||t.expiresAt>map.expiresAt||t.createdAt<source.window.startedAt||t.createdAt>Date.now()||map.issuedAt<source.window.startedAt||map.issuedAt>t.createdAt||map.expiresAt>capsule.C0||t.expiresAt>capsule.C0)fail();
     data.ticketUse=await getRecord('readTicketUse',{ticketHash:t.ticketHash},false);
     data.preconnection=await getRecord('readPreconnection',{preconnectionId:id},false);
     if(data.preconnection){
      data.stageApproval=await getRecord('readStageApproval',{preconnectionId:id,stage:'connection'},false);
      data.approval=await getRecord('readConfigurationApproval',{approvalHash:data.preconnection.approvalHash});
      data.ticketUse=await getRecord('readTicketUse',{ticketHash:t.ticketHash});
      const pre=data.preconnection,sa=data.stageApproval,a=data.approval,use=data.ticketUse;
      if(!use)fail();
      const decision=evidence('decision',{ticket:t,decision:'approve',projectHash:a.projectHash,goal:source.goal,clientId:source.clientId,approvedAt:a.approvedAt,expiresAt:a.expiresAt});
      if(pre.preconnectionId!==id||pre.sourceRevision!==source.sourceRevision||pre.actorId!==actorId||pre.owner.subject!==p.subject||pre.owner.accessRealmHash!==realm||pre.clientId!==source.clientId||pre.resource!==source.resource||canonical(pre.project)!==canonical(source.project)||pre.baselineHash!==evidence('baseline',source.initialBaseline)||pre.startedAt<capsule.I0||pre.expiresAt>capsule.C0||(sa&&(sa.preconnectionId!==id||sa.sourceRevision!==source.sourceRevision||sa.stage!=='connection'||sa.ticketHash!==t.ticketHash||sa.approvalHash!==pre.approvalHash))||pre.approvalHash!==prepHash('ConfigurationApproval',a)||a.subjectHash!==subject||a.sourceRevision!==source.sourceRevision||a.clientId!==source.clientId||a.projectHash!==projectHash(source.project)||a.csrfReceiptHash!==decision||use.ticketHash!==t.ticketHash||use.recordHash!==decision||use.consumedAt<a.approvedAt||use.consumedAt>Date.now()||a.approvedAt<pre.startedAt||a.approvedAt<t.createdAt||a.expiresAt>Math.min(pre.expiresAt,pre.owner.accessExpiresAt,t.expiresAt,capsule.C0))fail();

     }else if(f.inventory.size!==1||!f.inventory.has(prefix+'source')||f.enrollment.size||f.effects.size||f.issuer.reservation)fail();
     }
    }else if(f.enrollment.size||f.effects.size||f.issuer.reservation)fail();
    let enrollment=null,ack=null;
    if(f.enrollment.size){
     enrollment=enrollmentRecord('Enrollment',f.enrollment.get('afw.finite-preparation-cleanup.v1:enrollment'));
     ack=f.enrollment.has('afw.finite-preparation-cleanup.v1:ack')?enrollmentRecord('Ack',f.enrollment.get('afw.finite-preparation-cleanup.v1:ack')):null;
     qualifyFinitePreparationEnrollmentFacts({anchors:f.a,enrollment,ack,...data});
    }
    data.noticeLink=await getRecord('readLink',{kind:'notice',preconnectionId:id},false);
    if(data.noticeLink?(f.inventory.get(prefix+'notice')!==prepEncode('NoticeLink',data.noticeLink)):f.inventory.has(prefix+'notice'))fail();
    let receipt=null,issuerFacts=null;const receipts=[],stages=[],expectedKeys=[];
    let predecessor=source.initialBaseline,lastJournal=null,lastIdentity=null;
    for(let i=0;i<ownerStages.length;i++){
     const stage=ownerStages[i],sa=i===0?data.stageApproval:await getRecord('readStageApproval',{preconnectionId:id,stage},false);
     if(!sa){if(i&&f.inventory.has(prefix+stage+':approval'))fail();continue;}
     if(i&&receipts.length!==i)fail();
     const approval=i===0?data.approval:await getRecord('readConfigurationApproval',{approvalHash:sa.approvalHash});
     const ticket=i===0?data.ticket:await getRecord('readTicket',{ticketHash:sa.ticketHash}),use=i===0?data.ticketUse:await getRecord('readTicketUse',{ticketHash:sa.ticketHash});
     if(sa.preconnectionId!==id||sa.stage!==stage||sa.sourceRevision!==source.sourceRevision||ticket.action!==stage||ticket.preconnectionId!==id||ticket.projectRef!==data.ticket.projectRef||ticket.sourceRevision!==source.sourceRevision||ticket.subjectHash!==data.ticket.subjectHash||ticket.ticketHash!==sa.ticketHash||prepHash('ConfigurationApproval',approval)!==sa.approvalHash||approval.csrfReceiptHash!==use.recordHash||use.ticketHash!==ticket.ticketHash||approval.subjectHash!==data.ticket.subjectHash||approval.sourceRevision!==source.sourceRevision||approval.projectHash!==projectHash(source.project)||approval.clientId!==source.clientId||approval.approvedAt<ticket.createdAt||use.consumedAt<approval.approvedAt||use.consumedAt>Date.now()||approval.expiresAt>Math.min(ticket.expiresAt,data.preconnection.expiresAt,data.preconnection.owner.accessExpiresAt,capsule.C0))fail();
     const decision=evidence('decision',{ticket,decision:'approve',projectHash:projectHash(source.project),goal:source.goal,clientId:source.clientId,approvedAt:approval.approvedAt,expiresAt:approval.expiresAt});if(use.recordHash!==decision)fail();
     if(i&&!issuerFacts)issuerFacts=await issuerPrimary(f,data,enrollment,ack,receipt,getRecord);
     const identity={kind:'connection',preconnectionId:id,sourceRevision:source.sourceRevision,stage};
     const identityFor=effect=>effectIdentity({...identity,effect});
     const journal=effect=>createFinitePolicyEffectJournal({storage,identity:{...identity,effect},now:Date.now});
     const upload=await child(l=>journal('upload').read(l)),activation=await child(l=>journal('activation').read(l));
     const contextHash=digest('afw.finite-connection-context.v1',{preconnection:data.preconnection,stageApproval:sa,predecessors:receipts,grant:i?issuerFacts.grantLink:null,notice:i===2?data.noticeLink:null});
     const record={stage,stageApproval:sa,approval,ticket,ticketUse:use,upload,activation,receipt:null};
     stages.push(record);
     if(upload.state==='absent'&&activation.state==='absent')continue;
     if(!enrollment||!ack||!upload.send||upload.receipt)fail();
     const history=(j,effect)=>{
      if(!['absent','issued','acknowledged','installed'].includes(j.state)||j.receipt&&effect!=='activation')fail();
      if(!j.send){if(j.ack||j.receipt||j.state!=='absent')fail();return;}
      const v=j.send,a=j.ack;
      if(v.preconnectionId!==id||v.sourceRevision!==source.sourceRevision||v.stage!==stage||v.effect!==effect||v.contextHash!==contextHash||v.baselineVersionId!==predecessor.versionId||v.baselineDeploymentId!==predecessor.deploymentId||v.issuedAt<Math.max(ack.acknowledgedAt,approval.approvedAt,use.consumedAt)||v.issuedAt>Date.now()||v.deadline>Math.min(data.preconnection.expiresAt,data.preconnection.owner.accessExpiresAt,approval.expiresAt,capsule.C0)||v.deadline-v.issuedAt>5000||a&&(a.sendHash!==prepHash('ConnectionSend',v)||a.acknowledgedAt<v.issuedAt||a.acknowledgedAt>=v.deadline||a.acknowledgedAt>Date.now()))fail();
      const p='afw.finite-policy-effect.v1:'+identityFor(effect)+':';
      expectedKeys.push(p+'send');if(a)expectedKeys.push(p+'ack');if(j.receipt)expectedKeys.push(p+'receipt');
      lastJournal=v;lastIdentity=identityFor(effect);
     };
     history(upload,'upload');history(activation,'activation');
     if(activation.send&&(!upload.ack||activation.send.issuedAt<upload.ack.acknowledgedAt)||activation.ack&&!activation.send)fail();
     const configuration=ownerStageConfiguration(stage,plan.configuration,approval,data.preconnection,issuerFacts,capsule);
     if(upload.ack){
      const seen=actual.versions[upload.ack.resourceId];if(!seen||canonical(seen)!==canonical(configuration)||[capsule.activatedVersionId,capsule.qaVersionId,...receipts.map(r=>r.versionId)].includes(upload.ack.resourceId))fail();
     }
     if(activation.ack&&[capsule.activatedDeploymentId,...receipts.map(r=>r.deploymentId)].includes(activation.ack.resourceId))fail();
     if(activation.receipt){
      const installed=qualifyFiniteOwnerInstalledStage({source,preconnection:data.preconnection,sourceSnapshot:data.sourceSnapshot,initialTicket:data.ticket,connection:i?issuerFacts.connection:null,stage,stageApproval:sa,approval,ticket,ticketUse:use,upload,activation,predecessors:receipts,grantLink:i?issuerFacts.grantLink:null,noticeLink:i===2?data.noticeLink:null,observedAt:activation.receipt.completedAt});
      if(installed.moduleHash!==capsule.moduleHash||installed.configurationHash!==finiteActivationConfigurationHash(configuration))fail();
      record.receipt=installed;receipts.push(installed);if(i===0)receipt=installed;predecessor=installed;
     }else if(i<2&&stages.length!==i+1)fail();
    }
    if(f.effects.size){
     if(!lastJournal)fail();
     if(!f.policy){
      expectedKeys.push('afw.finite-policy-effect.v1:writer-head');
      if(f.effects.get('afw.finite-policy-effect.v1:writer-head')!==JSON.stringify({identityHash:lastIdentity,sendHash:prepHash('ConnectionSend',lastJournal)}))fail();
     }
     if(f.effects.size!==expectedKeys.length||[...f.effects.keys()].some(key=>!expectedKeys.includes(key)))fail();
    }
    const last=stages.at(-1),currentAck=last?.activation.ack;
    const pointer=currentAck?{versionId:last.upload.ack.resourceId,deploymentId:currentAck.resourceId}:receipts.at(-1)??source.initialBaseline;
    const config=currentAck?ownerStageConfiguration(last.stage,plan.configuration,last.approval,data.preconnection,issuerFacts,capsule):receipts.length?actual.versions[receipts.at(-1).versionId]:plan.configuration;
    if(!f.policy&&!actual.isRestored){
     const exact=actual.pointer.versionId===pointer.versionId&&actual.pointer.deploymentId===pointer.deploymentId&&canonical(actual.currentConfiguration)===canonical(config);
     const pending=last?.activation.send&&!last.activation.ack&&last.upload.ack;
     const expectedPending=pending?ownerStageConfiguration(last.stage,plan.configuration,last.approval,data.preconnection,issuerFacts,capsule):null;
     const nativeTarget=pending&&actual.pointer.versionId===last.upload.ack.resourceId&&canonical(actual.currentConfiguration)===canonical(expectedPending)&&!Object.hasOwn(actual.deployment,'annotations')&&last.activation.send.requestHash===digest('afw.finite-policy-request.v1',{method:'POST',path:CF+'/workers/scripts/'+CANARY+'/deployments',body:{strategy:'percentage',versions:[{version_id:last.upload.ack.resourceId,percentage:100}]},baselineVersionId:last.activation.send.baselineVersionId,baselineDeploymentId:last.activation.send.baselineDeploymentId});
     if(!exact&&!nativeTarget)fail();
    }
    if(!issuerFacts)issuerFacts=await issuerPrimary(f,data,enrollment,ack,receipt,getRecord);
    const terminal=stages.find(v=>v.stage==='finite');
    if(f.cleanupScope){
     const c=f.cleanupScope,i=f.issuer.reservation,g=f.sdk.grant;
     if(!terminal||!issuerFacts.grantLink||!data.noticeLink||!i||!f.sdk.root||!g||c.prepId!==id||c.sourceRevision!==source.sourceRevision||c.stageApprovalHash!==prepHash('StageApproval',terminal.stageApproval)||c.approvedAt!==terminal.approval.approvedAt||c.issuerReservationHash!==i.recordHash||c.issuerFenceIdentityHash!==i.identity.identityHash||c.sdkRootHash!==f.sdk.root.recordHash||c.sdkGrantHash!==g.recordHash||c.grantLinkHash!==prepHash('GrantLink',issuerFacts.grantLink)||c.noticeLinkHash!==prepHash('NoticeLink',data.noticeLink))fail();
    }else if(terminal?.upload.send||terminal?.activation.send||f.selected)fail();
    if(f.selected){
     if(receipts.length!==3||!f.cleanupScope||Boolean(f.selected.binding)!==Boolean(f.policy)||f.selected.preparation.prepId!==id||f.selected.preparation.sourceRevision!==source.sourceRevision||f.selected.selection.sequence!==1||f.selected.selection.previousSelectionHash!==null||f.selected.preparation.selectedAt<receipts[2].completedAt||f.selected.selection.preparationHash!==f.selected.preparation.preparationHash)fail();
     if(f.policy)qualifyFiniteCoupledCleanupSelection({stage:receipts[2],policy:f.policy,selected:f.selected,scope:f.cleanupScope});
     const witness=await child(l=>store.readSelectionPublication({sourceRevision:source.sourceRevision,selectionHash:f.selected.selection.selectionHash},l));
     if(!witness||witness.publishedAt<f.selected.selection.selectedAt||witness.publishedAt>=f.selected.preparation.commandBy||f.selectionRows.get('source-selection:'+source.sourceRevision+':head')!==f.selected.selection.selectionHash||!f.selectionRows.has('source-selection:'+source.sourceRevision+':publication:'+f.selected.selection.selectionHash))fail();
    }
    if(f.sdk.root){const r=f.sdk.root;if(!receipt||!enrollment||!ack||r.preconnectionId!==id||r.capsuleHash!==capsule.capsuleHash||r.enrollmentHash!==enrollment.recordHash||r.originalConnectionReceiptHash!==receipt.receiptHash||r.sourceRevision!==capsule.sourceRevision||r.actorId!==actorId||r.qaVersionId!==qaVersionId||r.mVersionId!==receipt.versionId||r.I0!==capsule.I0||r.C0!==capsule.C0||r.C1!==capsule.C1||r.createdAt>Date.now())fail();for(const v of Object.values(f.sdk.operations))if(v.observed?.observedAt>Date.now())fail();}

    if(f.sdk.root){
     const b=f.sdk.operations.sdk_begin,a=f.sdk.operations.sdk_approve,c=f.sdk.operations.sdk_complete,i=f.issuer.reservation?.identity,g=f.sdk.grant;
     if(b.send&&b.send.bindingHash!==b.send.originalRequestHash||a.send&&(!i||a.send.bindingHash!==i.authorizationHash)||c.send&&(!issuerFacts.grant||!issuerFacts.grantLink||!issuerFacts.relation))fail();
     if(i&&(!b.observed||b.observed.resultHash!==digest('afw.finite-owner-sdk-begin-result.v1',{authorizationHash:i.authorizationHash,requestHash:b.send.originalRequestHash})))fail();
     if(g&&(!i||g.rootHash!==f.sdk.root.recordHash||g.identityHash!==i.identityHash||g.reservationHash!==f.issuer.reservation.recordHash||g.authorizationHash!==i.authorizationHash||g.grantId!==i.grantId||g.approvedRequestHash!==a.observed?.resultHash||Date.parse(g.createdAt)>Date.now()||Date.parse(g.expiresAt)>Math.min(i.C0,Date.parse(i.consentExpiresAt),data.preconnection.expiresAt)||g.scopes.some(s=>!i.requestedScopes.includes(s))))fail();
     if(f.sdk.reference&&(!i||f.sdk.reference.correlationHash!==finiteOwnerSdkCleanupCorrelation({root:f.sdk.root,expectedGrant:g,completeSend:c.send,identity:i})||f.sdk.reference.observedAt>Date.now()))fail();
     if(issuerFacts.grant&&g&&(canonical(JSON.parse(issuerFacts.grant.scopes_json))!==canonical(g.scopes)||issuerFacts.grant.created_at!==g.createdAt||issuerFacts.grant.expires_at!==g.expiresAt))fail();
    }
    const allTickets=[],uses=new Map(),owner=f.ownerFacts;
    if(owner.tickets.length>6||owner.projects.length>1||owner.approvals.length>3||owner.preparations.length>1||owner.selections.length>1)fail();
    for(const [key,raw]of owner.tickets){
     const use=key.endsWith(':use'),r=prepDecode(use?'TicketUse':'Ticket',raw);
     if(key!=='owner-ticket:'+r.ticketHash+(use?':use':''))fail();
     if(use){if(uses.has(r.ticketHash))fail();uses.set(r.ticketHash,r);}else allTickets.push(r);
    }
    if(new Set(allTickets.map(t=>t.action)).size!==allTickets.length)fail();
    const expectedMap=data.projectRef??(owner.projects.length?prepDecode('ProjectRef',owner.projects[0][1]):null);
    if(owner.projects.length&&(owner.projects[0][0]!=='owner-project-ref:'+expectedMap.projectRef||expectedMap.preconnectionId!==id||expectedMap.sourceRevision!==source.sourceRevision||expectedMap.projectId!==source.project.projectId||expectedMap.revision!==source.project.revision||expectedMap.subjectHash!==evidence('subject',{accessRealmHash:evidence('realm',{...source.access,origin:source.origin}),subject:p.subject})))fail();
    let pendingUsed=false;
    for(const ticket of allTickets){
     const n=ownerStages.indexOf(ticket.action),known=stages.find(s=>s.stage===ticket.action);
     if(n<0||n>receipts.length||ticket.preconnectionId!==id||ticket.sourceRevision!==source.sourceRevision||!expectedMap||ticket.projectRef!==expectedMap.projectRef||ticket.subjectHash!==expectedMap.subjectHash||ticket.expiresAt>expectedMap.expiresAt||ticket.createdAt<source.window.startedAt||ticket.createdAt>Date.now()||ticket.action==='connection'&&(ticket.ticketHash!==data.sourceSnapshot?.initialTicketHash||ticket.connectionRef!==null)||ticket.action!=='connection'&&ticket.connectionRef!==issuerFacts.connection?.connectionRef||known&&ticket.ticketHash!==known.ticket.ticketHash)fail();
     const use=uses.get(ticket.ticketHash);if(use&&(use.consumedAt<ticket.createdAt||use.consumedAt>=ticket.expiresAt||use.consumedAt>Date.now()))fail();
     if(use&&!known)pendingUsed=true;
    }
    for(const ticketHash of uses.keys())if(!allTickets.some(t=>t.ticketHash===ticketHash))fail();
    for(const [key,raw]of owner.approvals){
     const a=prepDecode('ConfigurationApproval',raw),approvalHash=prepHash('ConfigurationApproval',a);
     if(key!=='connection-approval:'+approvalHash||!allTickets.some(ticket=>{const use=uses.get(ticket.ticketHash);return use&&use.recordHash===a.csrfReceiptHash&&use.recordHash===evidence('decision',{ticket,decision:'approve',projectHash:projectHash(source.project),goal:source.goal,clientId:source.clientId,approvedAt:a.approvedAt,expiresAt:a.expiresAt});}))fail();
    }
    if(f.selected){
     if(owner.preparations.length!==1||owner.selections.length!==1||owner.preparations[0][0]!=='preparation:'+id+':record'||owner.preparations[0][1]!==prepEncode('OwnerPreparation',f.selected.preparation)||owner.selections[0][0]!=='afw.finite-owner-selection.v1:'+f.selected.selection.selectionHash||owner.selections[0][1]!==prepEncode('Selection',f.selected.selection))fail();
    }else if(owner.preparations.length||owner.selections.length)fail();
    const noticeFacts=await noticePrimary(f,data,issuerFacts);
    qualifyNoticeLink(f,data,issuerFacts,noticeFacts);
    return {receipt:receipts.at(-1)??null,receipts,stages,pendingUsed,data,enrollment,ack,issuerFacts,noticeFacts};
   };

   const qualified=await qualify(first,observed);
   // A second native observation detects intervening drift; no snapshots are
   // polled, and no observed record is synthesized from these factual reads.
   const second=await facts(),again=await primary(second),secondQualified=await qualify(second,again);
   const snapshot=(f,physical,q)=>({
    sourceBase:source,preconnectionId:capsule.preconnectionId,capsuleHash:capsule.capsuleHash,
    anchors:f.a,physical,preparation:q.data,installed:{receipt:q.receipt,receipts:q.receipts,stages:q.stages,enrollment:q.enrollment,ack:q.ack},ownerFacts:f.ownerFacts,pendingUsed:q.pendingUsed,cleanupScope:f.cleanupScope,selected:f.selected,
    records:{inventory:[...f.inventory],effects:[...f.effects],enrollment:[...f.enrollment],issuer:f.issuer,sdk:f.sdk,notice:f.notice},
    issuerRows:q.issuerFacts,noticeRows:q.noticeFacts,originalFactsHash:digest('afw.finite-owner-cleanup-original-facts.v1',JSON.parse(f.anchor))
   });
   const before=snapshot(first,observed,qualified),after=snapshot(second,again,secondQualified);
   if(canonical(before)!==canonical(after))fail();
   life.guard();
   const qualifiedOwner=frozen(after);
   if(coupled)coupledOwnerSnapshots.set(qualifiedOwner,{ctx,env,originalLease,observedAt:Date.now()});
   return qualifiedOwner;
}
function noticeEventHash(row){
 return evidence('event',{grantId:row.grant_id,projectId:row.project_id,subject:row.user_id,clientId:row.client_id,resource:row.resource,revision:row.revision,action:row.action,purpose:row.purpose,requestId:row.request_id,sequence:row.sequence,issuedAt:row.issued_at,expiresAt:row.expires_at});
}
function qualifyNoticeLink(f,data,rows,notice){
 const link=data.noticeLink;if(!link)return;
 const n=f.notice,r=n.reservation,i=f.issuer.reservation?.identity,send=n.operations.consent.send,ack=n.operations.consent.ack;
 if(!i||!r||n.freeze||!data.preconnection||!data.approval||!rows.grant||!rows.authorization||!rows.grantLink||!rows.relation||!rows.connection||!f.sdk.root||!f.sdk.grant||!notice.schema||notice.tickets.length!==1||notice.events.length!==1||n.operations.ticket.ack?.outcome!=='applied'||!n.operations.ticket.send||!send||ack?.outcome!=='applied')fail();
 const row=notice.events[0],ceiling=Math.min(send.accessExpiresAt,r.accessExpiresAt,data.preconnection.owner.accessExpiresAt,data.preconnection.expiresAt,data.approval.expiresAt,rows.connection.expiresAt,Date.parse(i.consentExpiresAt),Date.parse(rows.grant.expires_at),r.ticket.permissionExpiresAt,i.C0);
 qualifyNoticeConsentEvent(row,i,r.ticket,send);
 if(link.preconnectionId!==i.preconnectionId||link.grantHash!==rows.grantLink.grantHash||link.grantHash!==sha(i.grantId)||link.sequence!==row.sequence||link.sequence!==ack.sequence||link.eventHash!==noticeEventHash(row)||link.acceptedAt<Math.max(ack.observedAt,row.issued_at,rows.grantLink.acceptedAt)||link.acceptedAt>=send.window.deadline||link.acceptedAt>=Math.min(ceiling,r.ticket.expiresAt)||link.acceptedAt>Date.now())fail();
}
function qualifyNoticeConsentEvent(row,i,t,send){
 fields(row,['sequence','grant_id','project_id','user_id','client_id','resource','revision','action','purpose','request_id','issued_at','expires_at']);
 if(!Number.isSafeInteger(row.sequence)||row.sequence<=0||!Number.isSafeInteger(row.issued_at)||row.issued_at<Math.max(send.window.startedAt,t.issuedAt,send.issuedAt)||row.issued_at>=Math.min(send.window.deadline,t.permissionExpiresAt)||row.issued_at>Date.now())fail();
 const expected={sequence:row.sequence,grant_id:i.grantId,project_id:i.projectId,user_id:i.subject,client_id:i.clientId,resource:i.resource,revision:i.projectRevision,action:'grant',purpose:'afw.dossier-monitoring.v1',request_id:t.requestId,issued_at:row.issued_at,expires_at:t.permissionExpiresAt};
 if(canonical(row)!==canonical(expected))fail();
}
function expectedNoticeTicket(i,t){return {handle_hash:t.handleHash,request_id:t.requestId,user_id:i.subject,grant_id:i.grantId,project_id:i.projectId,client_id:i.clientId,resource:i.resource,purpose:'afw.dossier-monitoring-owner.v1',action:'grant',revision:i.projectRevision,expected_sequence:t.expectedSequence,issued_at:t.issuedAt,expires_at:t.expiresAt,permission_expires_at:t.permissionExpiresAt};}

const reductions=new WeakMap(),receipts=new WeakMap();
const purpose=(kind,value)=>cleanupSeal(kind,{purpose:'afw.finite-owner-cleanup-'+kind.toLowerCase()+'.v1',...value});
const issued=(kind,value)=>issuerSeal(kind,{purpose:'afw.finite-preparation-issuer-'+kind.toLowerCase()+'.v1',...value});
function recorded(value){if(!['recorded','existing'].includes(value?.status))fail();return value;}
function cleanupIdentity(s){
 const a=s.anchors,c=a.capsule;
 return purpose('Identity',{planHash:a.plan.recordHash,capsuleHash:c.capsuleHash,enrollmentHash:s.installed.enrollment.recordHash,preconnectionId:c.preconnectionId,sourceRevision:c.sourceRevision,qaVersionId:c.qaVersionId,actorId:a.actorId,I0:c.I0,C0:c.C0,C1:c.C1});
}
function sameCycle(a,b){if(a.preconnectionId!==b.preconnectionId||a.capsuleHash!==b.capsuleHash||canonical(a.anchors.plan)!==canonical(b.anchors.plan)||canonical(a.installed)!==canonical(b.installed))fail();}
function expectedGrant(s){
 const g=s.issuerRows.grant,e=s.records.sdk.grant;
 if(g)return {scopes:JSON.parse(g.scopes_json),createdAt:g.created_at,expiresAt:g.expires_at};
 if(e)return {scopes:e.scopes,createdAt:e.createdAt,expiresAt:e.expiresAt};
 // No grant has been emitted. This value is only the bounded expected tuple
 // for the fixed post-fence absence SELECT; it cannot authorize creation.
 const i=s.records.issuer.reservation.identity;
 return {scopes:i.requestedScopes,createdAt:new Date(i.reservedAt).toISOString(),expiresAt:i.consentExpiresAt};
}
export function reducePrivateQaFiniteOwnerCleanup(options,originalLease){
 return reduceOwnerCleanup(options,originalLease);
}

export async function reducePrivateQaFiniteCoupledOwnerCleanup(options,originalLease,reservation,snapshot){
 const captive=coupledOwnerSnapshots.get(snapshot);
 if(!captive||captive.ctx!==options.ctx||captive.env!==options.env||captive.originalLease!==originalLease)fail();
 coupledOwnerSnapshots.delete(snapshot);
 const authority=await takePrivateQaFiniteOriginalRecovery(reservation,{...options,originalLease});
 const now=authority.check();
 if(now<captive.observedAt||now-captive.observedAt>5000||
    snapshot.anchors.plan.recordHash!==authority.planHash||snapshot.anchors.state.recordHash!==authority.stateHash||
    snapshot.anchors.state.deliveries!==authority.delivery||!snapshot.records.issuer.reservation||
    !['prior_restore_observed','original_restore_needed','original_restore_observed'].includes(snapshot.physical.recovery))fail();
 return reduceOwnerCleanup(options,originalLease,{snapshot,authority});
}

async function reduceOwnerCleanup(options,originalLease,coupled){
 const authority=coupled?.authority;
 const life=cleanupLifetime(options,originalLease,authority?.check),{ctx,env,child,guard}=life;
 const s=coupled?.snapshot??await readPrivateQaFiniteOwnerCleanup(options,originalLease);
 if(!s)return null;
 if(authority)await authority.read();
 guard();
 const id=cleanupIdentity(s),key={preconnectionId:id.preconnectionId},journal=createFiniteOwnerCleanupJournal({ctx,env});
 recorded(await child(l=>journal.appendIdentity(id,l)));
 const ownJournal=await child(l=>journal.read(key,l)),issuer=s.records.issuer,i=issuer.reservation?.identity;
 let fenceFact={status:'never_issued'},grantFact={status:'never_issued'},noticeFact={status:'never_issued'};
 if(i){
  if(authority)await authority.read();guard();
  const ij=createFinitePreparationIssuerJournal({ctx,env}),store=createFinitePreparationIssuerStore({ctx,env});
  if(!issuer.freeze)recorded(await child(l=>ij.freeze({...key,record:issued('Freeze',{identityHash:i.identityHash,reservationHash:issuer.reservation.recordHash,frozenAt:Date.now()})},l)));
  await child(async(l,end)=>{
   if(authority)await authority.read();current(l);
   const window=()=>({startedAt:Date.now(),deadline:Math.min(end,i.C1)}),ops=issuer.operations;
   let close=ops.close_fence.send,barrier;
   if(close){
    barrier=await store.reconcileFence({identity:i,fenceRequestId:close.requestId,window:window()},l);
    if(!ops.close_fence.ack){
     recorded(await journal.appendReconciled({...key,record:purpose('Reconciled',{identityHash:id.recordHash,sendHash:close.recordHash,delivery:s.anchors.state.deliveries,factsHash:digest('afw.finite-owner-cleanup-reconciliation.v1',{barrier}),observedAt:Date.now()})},l));
     fail(); // Factual reconciliation is never the lost SQL acknowledgement.
    }
    if(ops.close_fence.ack.outcome!=='applied'||ops.close_fence.ack.rowHash!==barrier.rowHash)fail();
   }else{
    close=issued('Send',{identityHash:i.identityHash,reservationHash:issuer.reservation.recordHash,operation:'close_fence',requestId:randomUUID(),requestHash:digest('afw.finite-owner-cleanup-fence-request.v1',{identityHash:i.identityHash}),issuedAt:Date.now(),deadline:Math.min(end,i.C1)});
    recorded(await ij.appendSend({...key,record:close},l));current(l);
    const actual=retain(store.closeFence({identity:i,fenceRequestId:close.requestId,window:window()},l));barrier=await actual;current(l);
    recorded(await ij.appendAck({...key,operation:'close_fence',record:issued('Ack',{sendHash:close.recordHash,rowHash:barrier.rowHash,outcome:'applied',observedAt:Date.now()})},l));
   }
   fenceFact=barrier;
   const g=expectedGrant(s),observation=await store.observeGrant({identity:i,barrier,expectedGrant:g,window:window()},l);
   if(ops.revoke_grant.send&&!ops.revoke_grant.ack)fail();
   if(ops.revoke_grant.ack){
    if(ops.revoke_grant.ack.outcome!=='applied'||!observation.row||!observation.row.revoked_at||ops.revoke_grant.ack.rowHash!==digest('afw.finite-preparation-issuer-row.v1',observation.row))fail();
    grantFact={status:'historical_normal',row:observation.row};
   }else if(observation.status==='absent')grantFact={status:'absent_after_terminal_fence',barrierHash:barrier.rowHash};
   else if(observation.row.revoked_at!=='')grantFact={status:'already_revoked',row:observation.row};
   else{
    const send=issued('Send',{identityHash:i.identityHash,reservationHash:issuer.reservation.recordHash,operation:'revoke_grant',requestId:randomUUID(),requestHash:digest('afw.finite-owner-cleanup-grant-request.v1',{identityHash:i.identityHash,barrierHash:barrier.rowHash,expectedGrant:g}),issuedAt:Date.now(),deadline:Math.min(end,i.C1)});
    recorded(await ij.appendSend({...key,record:send},l));current(l);
    const actual=retain(store.revokeGrant({identity:i,barrier,observation,window:window()},l));grantFact=await actual;current(l);
    if(!['revoked','already_revoked'].includes(grantFact.status)||!grantFact.row?.revoked_at)fail();
    recorded(await ij.appendAck({...key,operation:'revoke_grant',record:issued('Ack',{sendHash:send.recordHash,rowHash:digest('afw.finite-preparation-issuer-row.v1',grantFact.row),outcome:'applied',observedAt:Date.now()})},l));
   }
   const consent=s.noticeRows.events[0],op=ownJournal.operations.monitoring_revoke;
   if(op.send&&!op.observed)fail();
   if(consent){
    if(!observation.row)fail();
    if(op.observed){
     const withdrawn=s.noticeRows.withdrawals?.[0];
     if(!withdrawn||op.observed.resultHash!==digest('afw.finite-owner-cleanup-monitoring-result.v1',{status:op.observed.outcome,row:withdrawn}))fail();
     noticeFact={status:'historical_normal',row:withdrawn};
    }else{
     const requestId=randomUUID(),send=purpose('Send',{identityHash:id.recordHash,operation:'monitoring_revoke',requestId,requestHash:digest('afw.finite-owner-cleanup-monitoring-request.v1',{identityHash:i.identityHash,barrierHash:barrier.rowHash,expectedGrant:g,expectedConsent:consent,requestId}),issuedAt:Date.now(),deadline:Math.min(end,i.C1)});
     recorded(await journal.appendSend({...key,record:send},l));current(l);
     const actual=retain(store.insertMonitoringRevocation({identity:i,barrier,expectedGrant:g,expectedConsent:consent,requestId,window:window()},l));noticeFact=await actual;current(l);
     if(!['applied','already_withdrawn'].includes(noticeFact.status))fail();
     recorded(await journal.appendObserved({...key,operation:'monitoring_revoke',record:purpose('Observed',{sendHash:send.recordHash,resultHash:digest('afw.finite-owner-cleanup-monitoring-result.v1',noticeFact),outcome:noticeFact.status,observedAt:Date.now()})},l));
    }
   }else{if(op.send)fail();noticeFact={status:'no_original_consent',barrierHash:barrier.rowHash};}
  });
 }
 if(authority)await authority.read();guard();
 const opaque=Object.freeze({});
 reductions.set(opaque,{options,ctx,env,originalLease,s,id,fenceFact,grantFact,noticeFact,guard,authority,state:coupled?'coupledBeforeRestore':'beforeRestore'});
 return opaque;
}
function reductionKv(alias,methods,subject,id,guard){
 const grant='grant:'+subject+':'+id,prefix='token:'+subject+':'+id+':',queue=[];
 let active=0,lists=0,deletes=0,gets=0,nextCursor,failed=null,peak=0;
 const stop=error=>{failed??=error;for(const q of queue.splice(0))q.reject(failed);};
 const check=()=>{if(failed)throw failed;guard();};
 const pump=()=>{
  while(active<2&&queue.length){
   try{check();}catch(error){stop(error);return;}
   const q=queue.shift();active++;peak=Math.max(peak,active);
   const actual=retain(Promise.resolve().then(()=>{check();return retain(Reflect.apply(methods[q.method],alias,q.args));}));
   actual.then(value=>{
    try{check();
     if(q.method==='list'){
      if(!value||!Array.isArray(value.keys)||value.keys.length>100||typeof value.list_complete!=='boolean'||value.keys.some(k=>typeof k?.name!=='string'||!k.name.startsWith(prefix))||!value.list_complete&&(typeof value.cursor!=='string'||!value.cursor||value.cursor.length>2048))fail();
      nextCursor=value.list_complete?undefined:value.cursor;
     }
     q.resolve(value);
    }catch(error){stop(error);q.reject(error);}
   },error=>{stop(error);q.reject(error);}).finally(()=>{active--;pump();}).catch(()=>{});
  }
 };
 const enqueue=(method,args)=>{
  try{
   check();
   if(method==='list'){
    const v=own(args[0]);fields(v,['prefix',...Object.hasOwn(v,'limit')?['limit']:[],...Object.hasOwn(v,'cursor')?['cursor']:[]]);
    if(v.prefix!==prefix||Object.hasOwn(v,'limit')&&v.limit!==100||v.cursor!==nextCursor||lists>=2)fail();lists++;args=[{...v,limit:100}];
   }else if(method==='delete'){
    if(typeof args[0]!=='string'||!(args[0]===grant||args[0].startsWith(prefix))||deletes>=200)fail();deletes++;
   }else{
    if(args[0]!==grant||canonical(own(args[1]))!==canonical({type:'json'})||gets>=1)fail();gets++;
   }
   return retain(new Promise((resolve,reject)=>{queue.push({method,args,resolve,reject});pump();}));
  }catch(error){stop(error);return Promise.reject(error);}
 };
 return {facet:Object.freeze({list:v=>enqueue('list',[v]),get:(k,v)=>enqueue('get',[k,v]),delete:k=>enqueue('delete',[k])}),facts:()=>({lists,deletes,gets,peak,active,queued:queue.length,failed:failed!==null})};
}
// Native SDK1.2.1 storage is qualified before the first destructive operation.
// Reference expiry is historical: a real exchange may add expiresAt later.
function qualifyCleanupCurrentGrant(value,s,selector){
 const sdk=s.records.sdk,i=s.records.issuer.reservation.identity,reference=sdk.reference,send=sdk.operations.sdk_complete.send;
 if(value===null){if(!reference||reference.sdkGrantId!==selector)fail();return {status:'absent_under_original_reference',referenceHash:reference.recordHash,observedAt:Date.now()};}
 const v=own(value),required=['id','clientId','userId','scope','metadata','encryptedProps','createdAt'],optional=['expiresAt','refreshTokenId','refreshTokenWrappedKey','previousRefreshTokenId','previousRefreshTokenWrappedKey','authCodeId','authCodeWrappedKey','codeChallenge','codeChallengeMethod','resource','redirectUri'];
 fields(v,[...required,...optional.filter(k=>Object.hasOwn(v,k))]);
 const correlationHash=finiteOwnerSdkCleanupCorrelation({root:sdk.root,expectedGrant:sdk.grant,completeSend:send,identity:i});
 if(v.id!==selector||!/^[A-Za-z0-9_-]{16}$/.test(v.id)||v.userId!==i.subject||v.clientId!==i.clientId||v.resource!==i.resource||canonical(v.scope)!==canonical(sdk.grant.scopes)||canonical(v.metadata)!==canonical({afwFiniteCleanup:{purpose:'afw.finite-sdk-cleanup-correlation.v1',correlationHash}})||!Number.isSafeInteger(v.createdAt)||v.createdAt<Math.floor(send.issuedAt/1000)||v.createdAt*1000>=send.deadline||v.createdAt*1000>Date.now()||reference&&(reference.sdkGrantId!==selector||reference.createdAt!==v.createdAt||reference.correlationHash!==correlationHash))fail();
 for(const k of ['encryptedProps','redirectUri',...optional.filter(k=>!['expiresAt','resource','redirectUri','codeChallengeMethod'].includes(k)&&Object.hasOwn(v,k))])if(typeof v[k]!=='string'||!v[k].length||v[k].length>16384)fail();
 if(v.redirectUri.length>4096||Object.hasOwn(v,'codeChallengeMethod')&&!['plain','S256'].includes(v.codeChallengeMethod)||Object.hasOwn(v,'expiresAt')&&(!Number.isSafeInteger(v.expiresAt)||v.expiresAt<=v.createdAt)||reference?.expiresAt!=null&&v.expiresAt!==reference.expiresAt)fail();
 return {status:'matching_current_native_grant',valueHash:digest('afw.finite-owner-cleanup-current-sdk-grant.v1',v),referenceHash:reference?.recordHash??null,createdAt:v.createdAt,expiresAt:v.expiresAt??null,observedAt:Date.now()};
}
// Fixed, private observation after SDK settlement. No caller-supplied inventory,
// success callback or receipt can replace these native reads.
async function readCleanupFinalInventory(options,originalLease,s){
 const life=cleanupLifetime(options,originalLease),{ctx,env,storage,get,reader,publisher,fetcher,child}=life,enteredAt=Date.now(),requests=[];
 const check=()=>{life.guard();current(originalLease);},p=s.anchors.plan,up='afw.finite-initial-upload.v1:'+p.entryHash+':';
 const read=key=>child(async l=>{const v=await retain(Reflect.apply(get,storage,[key]));current(l);return v;});
 const request=(path,cap=4500000,token=reader)=>child(async l=>{
  let response,stream;
  try{
   response=await retain(fetcher(CF+path,{method:'GET',redirect:'manual',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:l.signal,headers:{Authorization:'Bearer '+token,Accept:'application/json','Cache-Control':'no-cache, no-store'}}));current(l);
   const date=Date.parse(response?.headers?.get('date')??''),length=response?.headers?.get('content-length');
   if(!(response instanceof Response)||response.status!==200||response.redirected||!response.body||!/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type')??'')||!Number.isSafeInteger(date)||Math.abs(Date.now()-date)>5000||response.headers.has('age')&&response.headers.get('age')!=='0'||response.headers.has('retry-after')||response.headers.has('link')||['HIT','STALE','REVALIDATED','UPDATING'].includes(response.headers.get('cf-cache-status')?.toUpperCase())||length!==null&&(!/^\d+$/.test(length)||Number(length)>cap))fail();
   stream=response.body.getReader();const chunks=[];let size=0;
   for(;;){const v=await retain(stream.read());current(l);if(v.done)break;if(!(v.value instanceof Uint8Array)||(size+=v.value.length)>cap)fail();chunks.push(v.value);}
   if(length!==null&&Number(length)!==size)fail();const bytes=Buffer.concat(chunks,size),envelope=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)),value=finiteCfEnvelope(envelope);
   requests.push({path,bodyHash:sha(bytes),bytes:size,providerDate:date,observedAt:Date.now()});return {value,info:envelope.result_info};
  }finally{if(stream)await retain(stream.cancel()).catch(()=>{});else if(response?.body&&!response.body.locked)await retain(response.body.cancel()).catch(()=>{});}
 });
 const getCf=(path,query)=>request(path+(query?'?'+new URLSearchParams(query):''));
 const custody=[];
 for(const [token,id,expiry]of [[reader,p.readerId,p.readerExpiresAt],[publisher,p.publisherId,p.publisherExpiresAt]]){
  const v=(await request('/tokens/verify',8192,token)).value;fields(v,['id','status','expires_on',...Object.hasOwn(v,'not_before')?['not_before']:[]]);
  if(v.id!==id||v.status!=='active'||Date.parse(v.expires_on)!==expiry||expiry<p.C1||v.not_before!=null&&(!Number.isSafeInteger(Date.parse(v.not_before))||Date.parse(v.not_before)>Date.now()))fail();custody.push({id,expiresAt:expiry,observedAt:Date.now()});
 }
 const bootstrap=await retain(readPrivateQaFiniteBootstrap({ctx,env},originalLease));check();
 const historical=await retain(readPrivateQaFiniteHistoricalSource({ctx,env},originalLease));check();
 const backup=uploadRecord('Backup',await read(up+'backup'));
 if(backup.recordHash!==p.manifestHash||historical.artifact.workerHash!==backup.moduleHash||qaClosedConfigurationHash(historical.configuration)!==qaClosedConfigurationHash(backup.configuration))fail();
 const workflow=await retain(readFiniteAfwWorkflowInventory({read:getCf,assertCurrent:check}));check();
 if(workflow.instances.some(x=>!['complete','errored','terminated'].includes(x.status)))fail();
 const namespaceId='d6fc71552de7494a863aca20365a572d',active=await getCf('/containers/applications/'+namespaceId+'/instances-v2',{state:'active',per_page:100});
 if(!Array.isArray(active.value)||active.value.length||!active.info||active.info.per_page!==100||active.info.next_page_token||active.info.page_token)fail();
 const schedulesAndTails=[],operatorName='agent-friendly-web-release-operator';
 for(const name of [CANARY,operatorName])for(const part of ['schedules','tails']){
  const r=await getCf('/workers/scripts/'+name+'/'+part),a=Array.isArray(r.value)?r.value:r.value?.schedules;
  if(!Array.isArray(a)||a.length||r.info&&(r.info.count!==0||r.info.total_count!==0||r.info.cursor))fail();schedulesAndTails.push({name,part,count:0,observedAt:Date.now()});
 }
 const pointer=v=>{const ds=Array.isArray(v)?v:v?.deployments,d=ds?.[0];if(!Array.isArray(ds)||ds.length!==1||!d||!(/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/).test(d.id)||d.strategy!=='percentage'||!Array.isArray(d.versions)||d.versions.length!==1||d.versions[0].percentage!==100)fail();return d;};
 const op=QA_CLOUD_CLOSED_PINS.operator,opDeployment=pointer((await getCf('/workers/scripts/'+operatorName+'/deployments?per_page=1')).value);
 if(opDeployment.id!==op.deploymentId||opDeployment.versions[0].version_id!==op.id)fail();
 const operator=qualifyFiniteWorkerVersion({metadata:(await getCf('/workers/workers/'+operatorName+'/versions/'+op.id+'?include=modules')).value,pin:{versionId:op.id,module:op.module,configurationHash:op.configurationHash},role:'operator',closed:true});
 const baseline=qualifyFiniteInitialHistoricalBaseline((await getCf('/workers/workers/'+CANARY+'/versions/'+p.baselineVersionId+'?include=modules')).value);
 if(restorationConfigurationHash(baseline.rawConfiguration)!==backup.rawConfigurationHash||sha(baseline.bytes)!==backup.moduleHash)fail();
 const parts=[];for(const c of backup.chunks){const chunk=uploadRecord('Chunk',await read(up+'chunk:'+String(c.index).padStart(3,'0')));if(chunk.manifestHash!==backup.recordHash||chunk.index!==c.index||chunk.bytes!==c.bytes||chunk.sha256!==c.sha256)fail();parts.push(Buffer.from(chunk.content,'base64'));}
 const recovered=Buffer.concat(parts);if(sha(recovered)!==backup.moduleHash||recovered.length!==backup.moduleBytes)fail();
 const eligible=await getCf('/workers/scripts/'+CANARY+'/versions',{deployable:true,per_page:100,page:1}),items=fields(eligible.value,['items']).items;
 if(!Array.isArray(items)||items.length>100||!eligible.info||eligible.info.page!==0||eligible.info.per_page!==100||eligible.info.count!==items.length||eligible.info.total_count!==items.length||eligible.info.total_pages!==undefined||eligible.info.cursor)fail();
 const ids=new Set();let previous=Infinity;
 for(const row of items){if(typeof row.id!=='string'||ids.has(row.id)||!Number.isSafeInteger(row.number)||row.number<1||row.number>=previous)fail();ids.add(row.id);previous=row.number;}
 if(!ids.has(p.baselineVersionId)||await read('afw.qa-finite-trial.v1:head')!==undefined)fail();
 const restored=pointer((await getCf('/workers/scripts/'+CANARY+'/deployments?per_page=1')).value);
 if(restored.id!==s.anchors.records['restore-ack'].deploymentId||restored.versions[0].version_id!==p.baselineVersionId||restored.annotations?.['workers/message']!=='afw-finite-initial-restore-'+p.recordHash)fail();check();
 const {script,...artifact}=historical.artifact;void script;
 return frozen({purpose:'afw.finite-owner-cleanup-final-inventory.v1',enteredAt,observedAt:Date.now(),custody,bootstrap:{recordHash:bootstrap.recordHash,tagSha:bootstrap.tagSha,sourceRevision:bootstrap.record.sourceRevision,sourceTree:bootstrap.record.sourceTree,primaryEvidence:bootstrap.primaryEvidence,currentPointer:bootstrap.currentPointer,observedAt:bootstrap.observedAt},historical:{artifact,factsHash:sha(canonical(historical)),observedAt:historical.observedAt},workflow,container:{namespaceId,activeCount:0},schedulesAndTails,operator:{...operator,deploymentId:opDeployment.id},baseline:{versionId:p.baselineVersionId,deploymentId:restored.id,moduleHash:backup.moduleHash,moduleBytes:backup.moduleBytes,configurationHash:backup.configurationHash,rawConfigurationHash:backup.rawConfigurationHash,backupHash:backup.recordHash,eligibleVersionIds:[...ids],recoverable:true},requests});
}
function closedPermissions(s){
 const i=s.records.issuer.reservation?.identity;
 if(i){
  const row=s.issuerRows.fence;
  if(!row?.fenced_at||!row.fence_request_id||s.issuerRows.grant&&!s.issuerRows.grant.revoked_at)fail();
  for(const op of ['close_fence','revoke_grant']){const v=s.records.issuer.operations[op];if(v.send&&!v.ack)fail();}
  if(s.noticeRows.events.length&&s.noticeRows.withdrawals?.length!==1)fail();
 }
}

function closedFacts(s){
 closedPermissions(s);
 if(!s.physical.isRestored||!s.anchors.records['restore-send']||!s.anchors.records['restore-ack'])fail();
}

export async function takePrivateQaFiniteCoupledRestore(options,reduction,originalLease){
 const r=reductions.get(reduction);
 if(!r||r.state!=='coupledBeforeRestore'||r.ctx!==options.ctx||r.env!==options.env||r.originalLease!==originalLease||
    r.s.physical.recovery!=='original_restore_needed'||!r.authority)fail();
 r.state='coupledRestoreBorrowed';
 r.guard();await r.authority.read();r.guard();
 const current=await readPrivateQaFiniteCoupledOwnerCleanup(options,originalLease);
 r.guard();if(!current||current.physical.recovery!=='original_restore_needed'||
    canonical(current.physical.pointer)!==canonical(r.s.physical.pointer)||
    canonical(current.cleanupScope)!==canonical(r.s.cleanupScope)||
    current.anchors.state.recordHash!==r.authority.stateHash)fail();
 sameCycle(r.s,current);
 closedPermissions(current);
 await r.authority.read();r.guard();
 return Object.freeze({authority:r.authority,from:current.physical.pointer});
}
async function settleOwnerSdk(life,s,r){
 const {ctx,env,child}=life;
 const journal=createFiniteOwnerCleanupJournal({ctx,env}),key={preconnectionId:r.id.preconnectionId},j=await child(l=>journal.read(key,l));
 if(canonical(j.identity)!==canonical(r.id))fail();
 const sdk=s.records.sdk,i=s.records.issuer.reservation?.identity,op=j.operations.sdk_revoke;
 if(op.send&&!op.observed)fail();
 let sdkFact={status:'never_issued'};
 if(sdk.operations.sdk_complete.send){
  if(!i||!sdk.root||!sdk.grant)fail();
  let selector=sdk.reference?.sdkGrantId;
  if(!selector){
   // Missing Reference is not absence of a grant. Search only bounded original
   // metadata correlation; an expired/missing result cannot become an ACK.
   selector=await child(async l=>{
    const check=()=>{life.guard();current(l);},facet=readonlyGrantKv(life.alias,life.methods,i.subject,check);
    const api=new OAuthAuthorizationServer({issuer:s.sourceBase.origin,resources:[i.resource],scopesSupported:['afw:project:read','afw:evidence:read'],accessTokenTTL:300,clientIdMetadataDocumentEnabled:false}).getOAuthApi(Object.freeze({OAUTH_KV:facet}));
    const correlationHash=finiteOwnerSdkCleanupCorrelation({root:sdk.root,expectedGrant:sdk.grant,completeSend:sdk.operations.sdk_complete.send,identity:i});
    let cursor,found;
    do{
     const result=await retain(api.listUserGrants(i.subject,{limit:100,...cursor===undefined?{}:{cursor}}));check();
     if(!result||!Array.isArray(result.items)||result.items.length>100)fail();
     for(const v of result.items)if(canonical(v.metadata)===canonical({afwFiniteCleanup:{purpose:'afw.finite-sdk-cleanup-correlation.v1',correlationHash}})){
      if(found||typeof v.id!=='string'||!/^[A-Za-z0-9_-]{16}$/.test(v.id)||v.userId!==i.subject||v.clientId!==i.clientId||v.resource!==i.resource||canonical(v.scope)!==canonical(sdk.grant.scopes)||!Number.isSafeInteger(v.createdAt)||v.createdAt<Math.floor(sdk.operations.sdk_complete.send.issuedAt/1000)||v.createdAt*1000>=sdk.operations.sdk_complete.send.deadline)fail();found=v.id;
     }cursor=result.cursor;
    }while(cursor!==undefined);
    if(!found)fail();return found;
   });
  }
  if(op.observed){if(op.observed.outcome!=='returned')fail();sdkFact={status:'historical_normal',sendHash:op.send.recordHash,observedHash:op.observed.recordHash};}
  else await child(async(l,end)=>{
   const check=()=>{life.guard();current(l);},bounded=reductionKv(life.alias,life.methods,i.subject,selector,check);
   const value=await retain(bounded.facet.get('grant:'+i.subject+':'+selector,{type:'json'}));check();
   const currentGrant=qualifyCleanupCurrentGrant(value,s,selector);check();
   const send=purpose('Send',{identityHash:r.id.recordHash,operation:'sdk_revoke',requestId:randomUUID(),requestHash:digest('afw.finite-owner-cleanup-sdk-request.v1',{identityHash:i.identityHash,selector,subject:i.subject,correlationHash:finiteOwnerSdkCleanupCorrelation({root:sdk.root,expectedGrant:sdk.grant,completeSend:sdk.operations.sdk_complete.send,identity:i})}),issuedAt:Date.now(),deadline:Math.min(end,i.C1)});
   recorded(await journal.appendSend({...key,record:send},l));check();
   const api=new OAuthAuthorizationServer({issuer:s.sourceBase.origin,resources:[i.resource],scopesSupported:['afw:project:read','afw:evidence:read'],accessTokenTTL:300,clientIdMetadataDocumentEnabled:false}).getOAuthApi(Object.freeze({OAUTH_KV:bounded.facet}));
   const actual=retain(api.revokeGrant(selector,i.subject));await actual;check();
   const metrics=bounded.facts();if(metrics.active||metrics.queued||metrics.failed)fail();
   sdkFact={status:'returned',selectorHash:sha(selector),currentGrant,metrics};
   const observed=purpose('Observed',{sendHash:send.recordHash,resultHash:digest('afw.finite-owner-cleanup-sdk-result.v1',sdkFact),outcome:'returned',observedAt:Date.now()});
   recorded(await journal.appendObserved({...key,operation:'sdk_revoke',record:observed},l));
  });
 }else if(op.send)fail();
 return {journal,key,sdk,sdkFact};
}
export async function finishPrivateQaFiniteOwnerCleanup(options,reduction,originalLease){
 const r=reductions.get(reduction);
 if(!r||r.state!=='beforeRestore'||r.ctx!==options.ctx||r.env!==options.env||r.originalLease!==originalLease)fail();
 r.state='finishing';r.guard();
 const life=cleanupLifetime(options,originalLease),{ctx,env,child}=life,s=await readPrivateQaFiniteOwnerCleanup(options,originalLease);
 if(!s)fail();sameCycle(r.s,s);closedFacts(s);
 const {journal,key,sdk,sdkFact}=await settleOwnerSdk(life,s,r);
 const inventory=await readCleanupFinalInventory(options,originalLease,s);
 const final=await readPrivateQaFiniteOwnerCleanup(options,originalLease);sameCycle(s,final);closedFacts(final);
 const finalJournal=await child(l=>journal.read(key,l));
 for(const op of Object.values(finalJournal.operations))if(op.send&&!op.observed)fail();
 const rs=final.anchors.records['restore-send'],ra=final.anchors.records['restore-ack'];
 const record=finalJournal.receipt??purpose('Receipt',{identityHash:r.id.recordHash,planHash:r.id.planHash,fenceHash:digest('afw.finite-owner-cleanup-fence-facts.v1',r.fenceFact),grantFactHash:digest('afw.finite-owner-cleanup-grant-facts.v1',r.grantFact),noticeFactHash:digest('afw.finite-owner-cleanup-notice-facts.v1',r.noticeFact),sdkSendHash:finalJournal.operations.sdk_revoke.send?.recordHash??null,sdkObservedHash:finalJournal.operations.sdk_revoke.observed?.recordHash??null,restoreSendHash:rs.recordHash,restoreAckHash:ra.recordHash,baselineVersionId:final.anchors.plan.baselineVersionId,baselineDeploymentId:ra.deploymentId,finalFactsHash:digest('afw.finite-owner-cleanup-final-facts.v1',{final,sdkFact,inventory,observedAt:Date.now()}),observedAt:Date.now(),businessAccessClosed:true,sdkReductionReturned:!!sdk.operations.sdk_complete.send,globalNativeDrainVerified:false,sdkNamespaceEmptyVerified:false});
 if(record.identityHash!==r.id.recordHash||record.planHash!==r.id.planHash||record.restoreSendHash!==rs.recordHash||record.restoreAckHash!==ra.recordHash||record.baselineVersionId!==final.anchors.plan.baselineVersionId||record.baselineDeploymentId!==ra.deploymentId||record.sdkSendHash!==(finalJournal.operations.sdk_revoke.send?.recordHash??null)||record.sdkObservedHash!==(finalJournal.operations.sdk_revoke.observed?.recordHash??null)||record.sdkReductionReturned!==!!sdk.operations.sdk_complete.send)fail();
 if(!finalJournal.receipt)recorded(await child(l=>journal.finish({...key,record},l)));
 const readback=await child(l=>journal.read(key,l));if(canonical(readback.receipt)!==canonical(record))fail();
 life.guard();r.state='finished';const opaque=Object.freeze({});
 receipts.set(opaque,{ctx,env,originalLease,guard:r.guard,record,consumed:false});return opaque;
}

const PRIOR_RESTORATION='afw.finite-original-alarm-handoff.v1:prior-restoration';
async function coupledRestoration(s,r,life){
 if(!s.physical.isRestored)fail();
 const {versionId,deploymentId}=s.physical.pointer;
 if(s.physical.recovery==='original_restore_observed'){
  const send=s.anchors.records['restore-send'],ack=s.anchors.records['restore-ack'];
  if(!send||!ack||ack.sendHash!==send.recordHash||ack.deploymentId!==deploymentId)fail();
  return Object.freeze({kind:'original',versionId,deploymentId,proofHash:terminalHash({send,ack})});
 }
 if(s.physical.recovery!=='prior_restore_observed')fail();
 const prior=await life.child(async l=>{const v=await retain(Reflect.apply(life.get,life.storage,[PRIOR_RESTORATION]));current(l);return v;});
 if(!prior||prior.purpose!==PRIOR_RESTORATION||prior.handoffHash!==r.authority.record.handoffHash||
    prior.versionId!==versionId||prior.deploymentId!==deploymentId||prior.operationalReadiness!==false||
    !Number.isSafeInteger(prior.observedAt)||prior.observedAt<r.authority.record.initialC0||prior.observedAt>Date.now())fail();
 return Object.freeze({kind:'prior',versionId,deploymentId,proofHash:terminalHash(prior)});
}

async function confirmCoupledSdkAbsence(life,s){
 const i=s.records.issuer.reservation?.identity,reference=s.records.sdk.reference,selector=reference?.sdkGrantId;
 if(!i||!reference||typeof selector!=='string'||!s.records.sdk.operations.sdk_complete.observed)fail();
 const prefix='token:'+i.subject+':'+selector+':';
 return life.child(async l=>{
  const check=()=>{life.guard();current(l);};
  check();
  const grant=await retain(Reflect.apply(life.methods.get,life.alias,['grant:'+i.subject+':'+selector,{type:'json'}]));
  check();if(grant!==null)fail();
  const tokens=await retain(Reflect.apply(life.methods.list,life.alias,[{prefix,limit:1}]));
  check();
  if(!tokens||tokens.list_complete!==true||!Array.isArray(tokens.keys)||tokens.keys.length!==0)fail();
  return frozen({sdkReferenceHash:reference.recordHash,absent:true,observedAt:Date.now()});
 });
}

async function readCoupledBusinessPrimary({ctx,env,life,authority,restoration,originalDeadline}){
 const deadline=Math.min(originalDeadline,authority.state.nextAt??authority.record.initialC1);
 if(restoration.kind!=='prior'||!Number.isSafeInteger(deadline)||deadline-authority.check()<=7000)return null;
 try{
  return await life.child(async l=>{
   const check=()=>{life.guard();current(l);return authority.check();};
   const storage={get:async key=>{
    check();const value=await retain(Reflect.apply(life.get,life.storage,[key]));check();return value;
   },transaction:()=>fail()};
   const {intentId,controlHash}=authority.record;
   const control=await readFiniteCleanupControl({storage,intentId,controlHash});
   const store=createPrivateQaFiniteCleanupStore({storage,control,now:check});
   const observed=await store.read(),settled=await store.completion();
   if(observed.status!=='observed'||observed.record.proof.kind!=='retired_process'||settled.status!=='complete')return null;
   const receipt=settled.receipt;
   if(!receipt.notice||!receipt.review||receipt.proofHash!==observed.record.proofHash||
      receipt.canaryVersionId!==restoration.versionId||receipt.canaryDeploymentId!==restoration.deploymentId)return null;
   const readback=await readPrivateQaFiniteFinalPrimary({ctx,env,control,retainedPrimary:observed.record.support.primary,check});
   const confirmed=await store.completion();check();
   if(confirmed.status!=='complete'||confirmed.receipt.receiptHash!==receipt.receiptHash)return null;
   return Object.freeze({purpose:FINITE_COUPLED_BUSINESS_PRIMARY,controlHash,completionHash:receipt.receiptHash,
    proofHash:receipt.proofHash,...readback});
  });
 }catch{
  // Missing business evidence must not prevent the independent QA restore.
  return null;
 }
}

export async function finishPrivateQaFiniteCoupledOwnerCleanup(options,reduction,originalLease,originalDeadline){
 const r=reductions.get(reduction);
 if(!r||!['coupledBeforeRestore','coupledRestoreBorrowed'].includes(r.state)||
    r.ctx!==options.ctx||r.env!==options.env||r.originalLease!==originalLease||!r.authority)fail();
 r.state='coupledFinishing';r.guard();
 const authority=r.authority,life=cleanupLifetime(options,originalLease,authority.check),{child,guard,storage}=life;
 const inspect=async()=>{
  await authority.read();guard();
  const s=await readPrivateQaFiniteCoupledOwnerCleanup(options,originalLease);
  guard();if(!s||s.anchors.state.recordHash!==authority.stateHash||
     canonical(s.cleanupScope)!==canonical(r.s.cleanupScope)||!s.records.issuer.reservation||
     !s.records.sdk.reference||!s.records.sdk.operations.sdk_complete.observed)fail();
  sameCycle(r.s,s);closedPermissions(s);
  return {s,restoration:await coupledRestoration(s,r,life)};
 };
 const {s,restoration}=await inspect();
 const {journal,key,sdkFact}=await settleOwnerSdk(life,s,r);guard();
 const first=await confirmCoupledSdkAbsence(life,s),final=await inspect();
 if(canonical(restoration)!==canonical(final.restoration)||s.records.sdk.reference.recordHash!==final.s.records.sdk.reference.recordHash)fail();
 const last=await confirmCoupledSdkAbsence(life,final.s);guard();
 const journalRead=await child(l=>journal.read(key,l)),sdk=journalRead.operations.sdk_revoke,monitor=journalRead.operations.monitoring_revoke;
 if(canonical(journalRead.identity)!==canonical(r.id)||!sdk.send||!sdk.observed||!monitor.observed||
    Object.values(journalRead.operations).some(op=>op.send&&!op.observed))fail();
 const businessPrimary=await readCoupledBusinessPrimary({...options,life,authority,restoration,originalDeadline});
 guard();
 const receipt=sealFiniteCoupledTerminalReceipt({handoffHash:authority.record.handoffHash,planHash:r.id.planHash,
  processingStateHash:authority.stateHash,ownerIdentityHash:r.id.recordHash,preconnectionId:r.id.preconnectionId,
  sdkReferenceHash:last.sdkReferenceHash,sdkSendHash:sdk.send.recordHash,sdkObservedHash:sdk.observed.recordHash,
  monitoringObservedHash:monitor.observed.recordHash,restoration,
  ...(businessPrimary?{businessPrimary}:{}),
  closedFactsHash:digest('afw.finite-coupled-owner-final-facts.v1',{before:s.originalFactsHash,after:final.s.originalFactsHash,sdkFact,first,last}),
  observedAt:authority.check(),operationalReadiness:false});
 const retained=await retain(retainFiniteCoupledTerminalReceipt({storage,authority,receipt}));
 guard();r.state='coupledFinished';
 return Object.freeze({receiptHash:retained.receiptHash,operationalReadiness:false});
}

export function consumePrivateQaFiniteOwnerCleanup(receipt,{ctx,env},originalLease){
 const r=receipts.get(receipt);if(!r||r.consumed||r.ctx!==ctx||r.env!==env||r.originalLease!==originalLease)fail();r.guard();r.consumed=true;
 return frozen({status:'CURRENT_CYCLE_BUSINESS_CLOSED',record:r.record,operationalReadiness:false});
}
