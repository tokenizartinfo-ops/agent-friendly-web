import {FINITE_QA_CANDIDATE_SEED_PURPOSE} from './mcp-qa-finite-seed.mjs';
import {readFinitePolicyOriginStep,finitePolicyStepName,FINITE_POLICY_INSTALL_STEP} from './mcp-qa-finite-policy-origin.mjs';
import {finitePrivateQaSetupInstanceId} from './mcp-qa-finite-adoption.mjs';
import {readFiniteMaterialSeed} from './mcp-qa-finite-seed-http.mjs';
import {readQaGithubCredential} from './mcp-qa-github-read.mjs';
import {finiteSeedWire} from './mcp-qa-finite-seed-wire.mjs';
import {finiteCfEnvelope} from './mcp-qa-finite-custody.mjs';
import {readFiniteQaProviderConfiguration} from './mcp-qa-finite-publication.mjs';
import {qualifyFiniteWorkerVersion} from './mcp-finite-primary-inventory.mjs';
import {qualifyFiniteSourceRoleMetadata,qualifyFiniteStagingRoleMetadata} from './mcp-qa-finite-profile.mjs';
import {finiteHex as hex,finiteSame as same,finiteTime as time,readFiniteWorkflowPayload} from './mcp-finite-evidence.mjs';
import {AFW_FIXED_WORKFLOWS} from './mcp-fixed-terminal-workflows.mjs';
import {finiteUuid} from './mcp-qa-finite-external-contract.mjs';

const origin='https://api.cloudflare.com/client/v4',account='/accounts/85d0d5dadac3341a564f22ce885e9eec';
const compiledRevision=globalThis.__AFW_QA_SOURCE_REVISION__??'';

const fail=()=>{throw Error('Finite policy native entry unavailable');};
const stamp=value=>typeof value==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(value)?Date.parse(value):NaN;
const getTime=Date.prototype.getTime;

/** Native setup entry only. The enclosing Workflow owns the original event. */
export async function readPrivateQaFinitePolicyEntry({env,event,step},lease){
 const payload=event.payload,params=readFiniteWorkflowPayload(payload);
 const timestamp=event.timestamp,eventTimestamp=Reflect.apply(getTime,timestamp,[]),name=event.workflowName,stepDo=step?.do;
 if(params.operation!=='finite_private_policy_setup'||typeof stepDo!=='function'||!time(eventTimestamp))fail();
 const setupInstanceId=finitePrivateQaSetupInstanceId(paramsToRefs(params));
 return readSetupProvider({
  env,refs:paramsToRefs(params),eventTimestamp,checkBoundary:()=>{
   if(event.timestamp!==timestamp||Reflect.apply(getTime,timestamp,[])!==eventTimestamp||event.payload!==payload||
      !same(readFiniteWorkflowPayload(payload),params)||event.instanceId!==setupInstanceId||
      event.schedule!==undefined||event.workflowName!==name||name!==undefined&&name!=='afw-own-qa-private-bootstrap'||step.do!==stepDo)fail();
  },
 },lease);
}

function paramsToRefs({intentId,sourceRevision}){return {intentId,sourceRevision};}

/** The actor recovers original time only from the authenticated Workflow
 * step of its own instance. RPC arguments supply selectors, never a clock. */
export async function readPrivateQaFinitePolicyOrigin({ctx,env,intentId,sourceRevision},lease){
 const storage=ctx?.storage,self=env.AFW_INDEPENDENT_CLOSURE,actor=ctx?.id;
 if(!storage||!actor||typeof self?.idFromName!=='function')fail();
 const idFromName=self.idFromName,actorId=actor.toString();
 const checkBoundary=()=>{
  if(ctx.storage!==storage||ctx.id!==actor||actor.toString()!==actorId||env.AFW_INDEPENDENT_CLOSURE!==self||
     self.idFromName!==idFromName||Reflect.apply(idFromName,self,['afw-own-successor-closure-v1']).toString()!==actorId)fail();
 };
 return readSetupProvider({env,refs:{intentId,sourceRevision},eventTimestamp:null,checkBoundary},lease);
}

async function readSetupProvider({env,refs,eventTimestamp,checkBoundary},lease){
 const spec=AFW_FIXED_WORKFLOWS.find(row=>row.className==='PrivateQaBootstrap');
 const {intentId,sourceRevision}=refs,setupInstanceId=finitePrivateQaSetupInstanceId(refs);
 const version=env.AFW_QA_VERSION,qaVersionId=version?.id,binding=env.AFW_QA_BOOTSTRAP,actor=env.AFW_INDEPENDENT_CLOSURE;
 const fetcher=globalThis.fetch,readToken=env.AFW_MCP_CLOSURE_READ_TOKEN,signal=lease?.signal,assertCurrent=lease?.assertCurrent;
 const githubCredential=readQaGithubCredential(env);
 if(!hex(compiledRevision,40)||sourceRevision!==compiledRevision||!finiteUuid(qaVersionId)||!binding||
    typeof binding.get!=='function'||!actor||typeof fetcher!=='function'||typeof readToken!=='string'||
    !/^[-A-Za-z0-9_]{16,4096}$/.test(readToken)||!(signal instanceof AbortSignal)||typeof assertCurrent!=='function')fail();
 let last=eventTimestamp??0,end=eventTimestamp===null?Infinity:eventTimestamp+30000;
 const current=()=>{
  Reflect.apply(assertCurrent,lease,[]);checkBoundary();
  const at=Date.now();
  if(!time(at)||at<last||at>=end||signal.aborted||lease.signal!==signal||lease.assertCurrent!==assertCurrent||
     env.AFW_QA_VERSION!==version||version.id!==qaVersionId||env.AFW_QA_BOOTSTRAP!==binding||env.AFW_INDEPENDENT_CLOSURE!==actor||
     globalThis.fetch!==fetcher||env.AFW_MCP_CLOSURE_READ_TOKEN!==readToken||readQaGithubCredential(env)!==githubCredential)fail();
  last=at;return at;
 };
 current();
 const cloud=finiteSeedWire({fetchImpl:fetcher,now:Date.now,signal,origin,credential:readToken,check:current,limit:4718592,requests:5});
 const read=async path=>{current();const value=finiteCfEnvelope((await cloud.request(account+path)).value);current();return value;};
 try{
  const workflow='/workflows/'+spec.name;
  const [material,definition,run]=await Promise.all([
   readFiniteMaterialSeed({intentId,sourceRevision,fetchImpl:fetcher,now:Date.now,signal,githubCredential}),
   read(workflow),
   read(workflow+'/instances/'+setupInstanceId),
  ]);
  current();
  const {T0,seedStepCompletedAt}=material.primaryEvidence,pin=material.seed.qaPublication.qaLive;
  const queuedAt=stamp(run?.queued),startedAt=stamp(run?.start);
  if(!time(T0)||!time(seedStepCompletedAt)||seedStepCompletedAt<T0||
     !time(queuedAt)||!time(startedAt)||queuedAt<seedStepCompletedAt||startedAt<queuedAt||startedAt>last||
     run.status!=='running'||run.id!==undefined&&run.id!==setupInstanceId||run.error!=null||run.end!=null||run.schedule!=null||
     run.success===true||!finiteUuid(run.versionId)||!Array.isArray(run.steps)||run.steps.length>2||run.step_count!==run.steps.length||
     !same(readFiniteWorkflowPayload(run.params),{operation:'finite_private_policy_setup',...refs})||pin.versionId!==qaVersionId||
     definition?.id!==spec.id||definition.name!==spec.name||definition.script_name!==spec.script||
     definition.class_name!==spec.className||definition.script_deleted===true)fail();
  const observingActor=eventTimestamp===null;
  if(observingActor&&run.steps.length===0)fail();
  const origin=run.steps.length?readFinitePolicyOriginStep({step:run.steps[0],refs,qaVersionId,queuedAt,startedAt,
   seedCompletedAt:seedStepCompletedAt,T0,observedAt:last}):null;
  if(run.steps.length===2&&(!finitePolicyStepName(run.steps[1],FINITE_POLICY_INSTALL_STEP)||run.steps[1].type!=='step'||
     observingActor&&run.steps[1].success===true))fail();
  const originalEventAt=eventTimestamp??origin.native.eventTimestamp;
  if(originalEventAt<seedStepCompletedAt||origin&&origin.native.eventTimestamp!==originalEventAt)fail();
  end=Math.min(end,originalEventAt+30000,queuedAt+30000,T0+50000);current();
  const [workflowVersion,pointer,metadata]=await Promise.all([
   read(workflow+'/versions/'+run.versionId),
   read('/workers/scripts/'+spec.script+'/deployments?per_page=1'),
   read('/workers/workers/'+spec.script+'/versions/'+qaVersionId+'?include=modules'),
  ]);
  current();
  const deployed=pointer?.deployments?.[0];
  if(workflowVersion?.id!==run.versionId||workflowVersion.workflow_id!==spec.id||
     workflowVersion.class_name!==spec.className||workflowVersion.language!=='javascript'||
     !Array.isArray(pointer?.deployments)||pointer.deployments.length!==1||deployed.id!==pin.deploymentId||
     deployed.strategy!=='percentage'||!Array.isArray(deployed.versions)||deployed.versions.length!==1||
     deployed.versions[0].version_id!==qaVersionId||deployed.versions[0].percentage!==100)fail();
  const {name:moduleName,sha256,bytes}=pin.module;
  qualifyFiniteWorkerVersion({metadata,pin:{versionId:qaVersionId,configurationHash:pin.configurationHash,module:{name:moduleName,sha256,bytes}},role:'qa',closed:false});
  const configuration=readFiniteQaProviderConfiguration(metadata,pin.module.exports);
  (material.seed.purpose===FINITE_QA_CANDIDATE_SEED_PURPOSE?qualifyFiniteStagingRoleMetadata:qualifyFiniteSourceRoleMetadata)({manifest:material.seed.manifest,role:'qaLive',metadata:configuration});
  current();
  return Object.freeze({setupInstanceId,sourceRevision,qaVersionId,eventTimestamp:originalEventAt,queuedAt,startedAt,T0});
 }finally{cloud.close();}
}

/** The actor must independently qualify original forwarding, the private
 * owner context, its permission and writer lineage before admitting effects. */
export async function readPrivateQaFinitePolicySource({ctx,env,intentId,sourceRevision},originalLease){
 await readPrivateQaFinitePolicyOrigin({ctx,env,intentId,sourceRevision},originalLease);
 throw Error('Finite policy owner source unavailable');
}
