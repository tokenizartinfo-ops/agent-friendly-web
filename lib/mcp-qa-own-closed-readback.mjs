import {QA_CLOUD_CLOSED_PINS as archived} from './mcp-qa-cloud-closed-pins.mjs';
import {createHash} from 'node:crypto';
import {QA_CLOUD_CLOSED_PINS as P} from './mcp-qa-cloud-runtime-pins.mjs';
import {assertHistoricalQaMigrationMetadata,qaClosedConfigurationHash} from './mcp-restoration-configuration.mjs';
import * as wf from './mcp-fixed-terminal-workflows.mjs';
const fail=()=>{throw Error('Own closed readback unavailable');};
function fields(v,keys){if(!v||Object.getPrototypeOf(v)!==Object.prototype||Reflect.ownKeys(v).length!==keys.length)fail();return Object.fromEntries(keys.map(k=>{const d=Object.getOwnPropertyDescriptor(v,k);if(!d?.enumerable||!Object.hasOwn(d,'value'))fail();return[k,d.value];}));}
/** Verify the exact historical version configuration before using its module. */
export function qualifyOwnClosedVersionMetadata(role,metadata){
 return qualifyClosed(role,metadata,P);
}
export function qualifyArchiveMetadata(role,metadata){
 return qualifyClosed(role,metadata,archived);
}
function qualifyClosed(role,metadata,pins){
 const allowed={qaClosed:pins.qaClosed,canaryClosed:pins.canary,operatorClosed:pins.operator};
 if(!Object.hasOwn(allowed,role))fail();
 const pin=allowed[role],v=metadata;
 if(v?.id!==pin.id||v.main_module!==pin.module.name||!Array.isArray(v.bindings)||
    v.bindings.length!==pin.bindingCount||!Array.isArray(v.urls)||v.urls.length)fail();
 if(role==='qaClosed')assertHistoricalQaMigrationMetadata(v);
 const seen=new Set();
 for(const b of v.bindings){
  if(typeof b?.name!=='string'||seen.has(b.name))fail();
  seen.add(b.name);
  if(b.type==='secret_text')fields(b,['name','type']);
 }
 const flags=v.bindings.filter(b=>b.name.startsWith('AFW_')&&b.name.endsWith('_ENABLED'));
 if(flags.length!==pin.flagCount||flags.some(b=>b.type!=='plain_text'||b.text!=='false')||
    qaClosedConfigurationHash(v)!==pin.configurationHash)fail();
 return {versionId:pin.id,moduleHash:pin.module.sha256,configurationHash:pin.configurationHash,
  bindingCount:pin.bindingCount,closedFlagCount:pin.flagCount};
}
/** Trusted Node wrapper supplies GET-only request and clock; no resource selectors. */
export async function readOwnClosedRuntime(options){return readOwnRuntime(options,null);}
export async function readOwnQaCandidateRuntime({request,now,candidate}){
 const c=structuredClone(candidate);if(typeof c.versionId!=='string'||!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(c.versionId)||typeof c.deploymentId!=='string'||!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(c.deploymentId)||c.versionId===P.qaClosed.id)fail();
 return readOwnRuntime({request,now},c);
}
async function readOwnRuntime(options,candidate){
 const origin=performance.now(),{request,now}=fields(options,['request','now']);if(typeof request!=='function'||typeof now!=='function'||!Number.isFinite(origin)||origin<0)fail();
 const accountId='85d0d5dadac3341a564f22ce885e9eec',cloudflare={request},pins=Object.freeze({qa:candidate?{...P.qaClosed,id:candidate.versionId,deploymentId:candidate.deploymentId}:P.qaClosed,canary:P.canary,operator:P.operator});
const root='/accounts/'+accountId,QA='agent-friendly-web-independent-closure-qa',started=now();let reads=0,lastWall=started,lastMono=origin;if(!Number.isSafeInteger(started)||started<0)fail();
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(x);
const check=()=>{const n=fields(options,['request','now']),wall=now(),mono=performance.now();if(n.request!==request||n.now!==now||!Number.isSafeInteger(wall)||wall<0||wall<lastWall||wall-started>=120000||!Number.isFinite(mono)||mono<lastMono||mono-origin>=120000||reads>128)fail();lastWall=wall;lastMono=mono;return wall;};
const digest=async raw=>createHash('sha256').update(raw).digest('hex');
const read=async(path,query)=>{check();reads++;const e=await cloudflare.request({method:'GET',path:root+path,query});check();const family=path==='/workers/durable_objects/namespaces';if(e.success!==true||!(Array.isArray(e.errors)&&e.errors.length===0||family&&e.errors===null)||!(Array.isArray(e.messages)&&e.messages.length===0||family&&e.messages===null))fail();return {value:e.result,info:e.result_info};};
const active=async name=>{const {value:v}=await read('/workers/scripts/'+name+'/deployments',{per_page:1});if(!Array.isArray(v?.deployments)||v.deployments.length!==1)fail();const d=v.deployments[0];if(!uuid(d.id)||d.strategy!=='percentage'||d.versions?.length!==1||d.versions[0].percentage!==100||!uuid(d.versions[0].version_id))fail();return {versionId:d.versions[0].version_id,deploymentId:d.id};};
const names=Object.values(pins).map(p=>p.name),before={};
for(const [role,p] of Object.entries(pins)){const a=await active(p.name);if(a.versionId!==p.id||p.deploymentId&&a.deploymentId!==p.deploymentId)fail();before[role]=a;}
const profiles={};
for(const [role,p] of Object.entries(pins)){
 const {value:v}=await read('/workers/workers/'+p.name+'/versions/'+p.id,{include:'modules'});
 if(role==='qa'&&candidate){const {qualifyQaPublishedCandidate}=await import('./mcp-qa-first-publisher-profile.mjs');profiles.qa=qualifyQaPublishedCandidate(v,candidate);continue;}
 const profile=qualifyOwnClosedVersionMetadata({qa:'qaClosed',canary:'canaryClosed',operator:'operatorClosed'}[role],v);
 if(!Array.isArray(v.modules)||v.modules.length!==1)fail();
 const m=v.modules[0];if(m.name!==p.module.name||m.content_type!=='application/javascript+module'||typeof m.content_base64!=='string')fail();
 const b=Buffer.from(m.content_base64,'base64');if(b.toString('base64')!==m.content_base64||b.length!==p.module.bytes||await digest(b)!==p.module.sha256)fail();
 profiles[role]=profile;
}
const empty=(rows,info,cursor=false)=>{if(!Array.isArray(rows)||rows.length)fail();if(info===undefined){if(cursor)fail();return;}const allowed=['per_page','page','total_pages','count','total_count','cursor','next_cursor','next_page_token','page_token','has_more'];if(!info||Object.getPrototypeOf(info)!==Object.prototype||Object.keys(info).some(k=>!allowed.includes(k))||cursor&&info.per_page!==100||info.page!==undefined&&info.page!==1||info.total_pages!==undefined&&![0,1].includes(info.total_pages)||['count','total_count'].some(k=>info[k]!==undefined&&info[k]!==0)||['cursor','next_cursor','next_page_token','page_token'].some(k=>info[k]!==undefined&&info[k]!=='')||info.has_more!==undefined&&info.has_more!==false)fail();};
for(const name of names)for(const part of ['schedules','tails']){const r=await read('/workers/scripts/'+name+'/'+part);empty(Array.isArray(r.value)?r.value:r.value?.schedules,r.info);}
const exposure=(await read('/workers/scripts/'+QA+'/subdomain')).value;if(exposure?.enabled!==false||exposure?.previews_enabled!==false)fail();
const container=await read('/containers/applications/d6fc71552de7494a863aca20365a572d/instances-v2',{state:'active',per_page:100});empty(container.value,container.info,true);
const namespaces=await read('/workers/durable_objects/namespaces',{page:1,per_page:1000}),ni=namespaces.info;
if(!Array.isArray(namespaces.value)||namespaces.value.length>1000||!ni||Object.keys(ni).some(k=>!['page','per_page','count','total_count','total_pages'].includes(k))||ni.page!==1||ni.per_page!==1000||ni.count!==namespaces.value.length||ni.total_count!==namespaces.value.length||ni.total_pages!==undefined&&ni.total_pages!==1)fail();
const own=namespaces.value.filter(n=>n.script===QA),expected={IndependentClosure:'070c4a7708eb4592a3ded7c117a88225',PrivateQaPreregistration:'6f30104244424152b800bc64d5f4cfac'};
if(own.length!==2||own.some(n=>typeof n.class!=='string'||!Object.hasOwn(expected,n.class)||n.id!==expected[n.class]||n.use_sqlite!==true)||new Set(own.map(n=>n.id)).size!==2)fail();
const ownedDefinitions=new Set(),registryIds=new Set();let total,pages,hasPages,count=0;
for(let page=1;page<=4;page++){
 const {value:rows,info}=await read('/workflows',{page,per_page:100});
 if(!Array.isArray(rows)||rows.length>100||!info||Object.keys(info).some(k=>!['page','per_page','count','total_count','total_pages','cursor'].includes(k))||info.page!==page||info.per_page!==100||info.count!==rows.length||!Number.isSafeInteger(info.total_count)||info.total_count<0||info.total_count>400||info.total_pages!==undefined&&(!Number.isSafeInteger(info.total_pages)||info.total_pages<page||info.total_pages>4)||info.cursor!==undefined&&info.cursor!=='')fail();
 if(page===1){total=info.total_count;pages=info.total_pages;hasPages=Object.hasOwn(info,'total_pages');}else if(info.total_count!==total||Object.hasOwn(info,'total_pages')!==hasPages||hasPages&&info.total_pages!==pages)fail();
 for(const row of rows){if(!uuid(row?.id)||typeof row.name!=='string'||typeof row.script_name!=='string'||typeof row.class_name!=='string'||registryIds.has(row.id))fail();registryIds.add(row.id);if(names.includes(row.script_name)){const spec=wf.AFW_FIXED_WORKFLOWS.find(s=>s.script===row.script_name&&s.id===row.id);if(!spec||row.name!==spec.name||row.class_name!==spec.className||row.script_deleted===true||row.schedules!==undefined&&(!Array.isArray(row.schedules)||row.schedules.length))fail();ownedDefinitions.add(row.id);}}
 count+=rows.length;if(count===info.total_count){if(info.total_pages!==undefined&&info.total_pages!==page||ownedDefinitions.size!==3)fail();break;}if(page===4||count>info.total_count||rows.length!==100)fail();
}
const workflows=await wf.readTerminalAfwWorkflows({read,assertCurrent:check,includeBootstrap:true});
let resourceBacking=null;if(candidate){const {readQaPublisherResourceBacking}=await import('./mcp-qa-first-publisher-resources.mjs');resourceBacking=await readQaPublisherResourceBacking({read,assertCurrent:check,now});}
for(const [role,p]of Object.entries(pins)){const a=await active(p.name);if(a.versionId!==before[role].versionId||a.deploymentId!==before[role].deploymentId)fail();}
const at=check();return {purpose:candidate?'afw.own-qa-candidate-readback.v1':'afw.own-closed-readback.v1',status:candidate?'qa_candidate_published':'closed',observedAt:new Date(at).toISOString(),profiles,deployments:before,...candidate?{resourceBacking}:{},allOwnWorkflowsTerminal:true,workflowInstances:workflows.instanceCount,ownNamespacesPreserved:true,ownContainerEmpty:true,qaExposureDisabled:true,cronAndTailsEmpty:true,reads,readOnly:true,authorizesEffects:false,guardLivenessVerified:false,nativeWithdrawalVerified:false,operationalReadiness:false,mayRetry:false};
}
