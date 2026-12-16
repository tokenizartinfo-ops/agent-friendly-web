import {IndependentClosure as BaselineClosure,PrivateQaBootstrap as BaselineBootstrap} from './closed-rollback.mjs';
import {custodyContext} from './pre-entry-custody-context.mjs';
import {QA_PRE_ENTRY_CUSTODY_MAX_BYTES,QA_PRE_ENTRY_CUSTODY_RECEIPT_PURPOSE as purpose,readQaPreEntryCustodyContext,validateQaPreEntryCustodyReceipt} from '../lib/mcp-qa-finite-pre-entry-context.mjs';
import {inspectPriorFinitePreparation} from '../lib/mcp-qa-finite-initial-observation.mjs';
import {QA_GITHUB_READ_BINDING,observeClosedQaGithubRead} from '../lib/mcp-qa-github-read.mjs';
import {readFinitePreEntryCustody} from '../lib/mcp-qa-finite-initial-custody-probe.mjs';
import {PRIVATE_QA_CLOSED_FLAGS} from '../lib/mcp-qa-closed-context.mjs';
export {PrivateQaNamedConfirmation,PrivateQaPreregistration,default} from './closed-rollback.mjs';

const slot='afw-own-successor-closure-v1';
const policies=['AFW_QA_HTTP_POLICY','AFW_QA_PREREGISTRATION','AFW_QA_CHALLENGE_IDENTITY','AFW_MCP_CLOSURE_POLICY','AFW_MCP_READER_PROBE_POLICY','AFW_MCP_PUBLISHER_PROBE_POLICY','AFW_MCP_CLOSURE_DISPATCH_POLICY'];
const fail=()=>{throw Error('Closed pre-entry custody unavailable');};
const stages=new Set(['read_scope','actor_context',
 'reader_http','reader_headers','reader_identity','publisher_http','publisher_headers','publisher_identity','historical_guard','historical_reconciliation',
 'prior_journal','github_read','custody_receipt']);
function blocked(diagnostic){
 const stage=diagnostic?.stage;
 const status=diagnostic?.httpStatus;
 const httpStatus=Number.isSafeInteger(status)&&status>=100&&status<=599?status:null;
 return {purpose,status:'blocked',...stages.has(stage)?{diagnostic:{stage,httpStatus}}:{},
  authorizesEffects:false,operationalReadiness:false,mayRetry:false};
}
function fields(v,keys){
 if(!v||Object.getPrototypeOf(v)!==Object.prototype||Reflect.ownKeys(v).length!==keys.length)fail();
 for(const k of keys){const d=Object.getOwnPropertyDescriptor(v,k);if(!d?.enumerable||!Object.hasOwn(d,'value'))fail();}
 return v;
}
function guard(env,id,source,minimum){
 const c=readQaPreEntryCustodyContext(custodyContext);
 if(id!==c.id||source!==c.sourceRevision)fail();
 const ns=env.AFW_INDEPENDENT_CLOSURE,version=env.AFW_QA_VERSION,versionId=version?.id;
 if(!ns||typeof ns.get!=='function'||typeof ns.idFromName!=='function'||typeof versionId!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(versionId))fail();
 let wall=Date.now(),mono=performance.now();
 const check=()=>{
  const w=Date.now(),m=performance.now();
  if(!Number.isSafeInteger(w)||!Number.isFinite(m)||w<wall||m<mono||w<c.startAt||w+minimum>=c.expiresAt||env.AFW_INDEPENDENT_CLOSURE!==ns||env.AFW_QA_VERSION!==version||version.id!==versionId)fail();
  wall=w;mono=m;
  for(const key of PRIVATE_QA_CLOSED_FLAGS)if(env[key]!=='false')fail();
  for(const key of policies)if(env[key]!=='')fail();
  return w;
 };
 check();return{check,ns,versionId,context:c};
}
function receipt(output,g,observedFrom=g.context.startAt){
 return validateQaPreEntryCustodyReceipt({output,context:g.context,qaVersionId:g.versionId,
  observedFrom,readAt:g.check()});
}
function observation(r,g,priorPreparation,githubRead){
 if(!r||r.status!=='observed'||r.guardVerified!==true||r.scopeVerified!==false||r.authorizesEffects!==false||r.operationalReadiness!==false)fail();
 return receipt({purpose,status:'observed',observationId:g.context.id,sourceRevision:g.context.sourceRevision,
  releaseZipSha256:g.context.releaseZipSha256,qaVersionId:g.versionId,observedAt:g.check(),reader:r.reader,publisher:r.publisher,guardVerified:true,
  scopeVerified:false,authorizesEffects:false,operationalReadiness:false,mayRetry:false,priorPreparation,
  ...(githubRead?{githubRead}:{}),...(r.historicalGrant?{historicalGrant:r.historicalGrant}:{})},g);
}
export class IndependentClosure extends BaselineClosure{
 async readPreEntryCustody(...args){
  let stage;
  try{
   if(args.length!==2)fail();
   const g=guard(this.env,args[0],args[1],15000),ctx=this.ctx,env=this.env,storage=ctx.storage,actor=ctx.id;
   if(actor.toString()!==g.ns.idFromName(slot).toString())fail();
   if(typeof g.context.id!=='string'||!/^[a-f0-9]{64}$/.test(g.context.id))fail();
   const value=await readFinitePreEntryCustody({ctx,env},g.context.id);
   g.check();if(this.ctx!==ctx||this.env!==env||ctx.storage!==storage||ctx.id!==actor||actor.toString()!==g.ns.idFromName(slot).toString())fail();
   if(value?.status==='unavailable')return JSON.stringify(blocked(value.diagnostic));
   stage='prior_journal';
   const prior=await inspectPriorFinitePreparation({storage,check:g.check});
   g.check();if(this.ctx!==ctx||this.env!==env||ctx.storage!==storage||ctx.id!==actor)fail();
   stage='github_read';
   const githubRead=env[QA_GITHUB_READ_BINDING]===undefined?null:
    await observeClosedQaGithubRead({env,sourceRevision:g.context.sourceRevision,check:g.check});
   g.check();if(this.ctx!==ctx||this.env!==env||ctx.storage!==storage||ctx.id!==actor)fail();
   stage='custody_receipt';
   return JSON.stringify(observation(value,g,prior,githubRead));
  }catch{return JSON.stringify(blocked({stage}));}
 }
}
export class PrivateQaBootstrap extends BaselineBootstrap{
 async run(event,step){
  let p=event?.payload;try{if(typeof p==='string'&&new TextEncoder().encode(p).length<=256)p=JSON.parse(p);}catch{/* Preserve the inherited closed handler. */}
  if(p?.operation!=='inspect_pre_entry_custody')return super.run(event,step);
  try{
   fields(p,['operation','observationId']);
   const g=guard(this.env,p.observationId,custodyContext.sourceRevision,15000),stamp=event.timestamp instanceof Date?event.timestamp.getTime():NaN,started=Date.now(),origin=performance.now();
   if(event.instanceId!=='afw-qa-custody-'+custodyContext.id||!Number.isSafeInteger(stamp)||stamp>started||started-stamp>=15000||typeof step?.do!=='function')fail();
   let executed=false;
   const value=await step.do('inspect-pre-entry-custody',{retries:{limit:0,delay:'1 second',backoff:'constant'},timeout:'15 seconds'},async()=>{
    if(executed)fail();executed=true;g.check();
    const actor=g.ns.get(g.ns.idFromName(slot)),raw=await actor.readPreEntryCustody(custodyContext.id,custodyContext.sourceRevision);g.check();if(typeof raw!=='string'||new TextEncoder().encode(raw).length>QA_PRE_ENTRY_CUSTODY_MAX_BYTES)fail();return raw;
   });
   g.check();if(!executed||Date.now()-stamp>=15000||performance.now()-origin>=15000||
     typeof value!=='string'||new TextEncoder().encode(value).length>QA_PRE_ENTRY_CUSTODY_MAX_BYTES)fail();
   const observed=JSON.parse(value);
   if(observed?.status==='blocked'){
    if(!Object.hasOwn(observed,'diagnostic'))return blocked();
    fields(observed,['purpose','status','diagnostic','authorizesEffects','operationalReadiness','mayRetry']);
    const d=fields(observed.diagnostic,['stage','httpStatus']);
    if(observed.purpose!==purpose||observed.authorizesEffects!==false||observed.operationalReadiness!==false||
       observed.mayRetry!==false||!stages.has(d.stage))fail();
    return blocked(d);
   }
   return receipt(observed,g,stamp);
  }catch{return blocked();}
 }
}
