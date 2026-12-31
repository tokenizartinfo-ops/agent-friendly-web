import {QA_CLOUD_CLOSED_PINS as runtime} from './mcp-qa-cloud-runtime-pins.mjs';
import {createHash} from 'node:crypto';
import {initialOwn as own,initialFields as fields,initialCanonical as canonical,decodeFiniteInitialMaterialRecord} from './mcp-qa-finite-initial-material-records.mjs';
import {finitePublicProfileTemplate} from './mcp-qa-finite-profile.mjs';
import {qualifyFiniteConnectionProfile} from './mcp-qa-finite-connection-profile.mjs';
import {restorationConfigurationHash} from './mcp-restoration-configuration.mjs';
import {normalizeProviderVersionD1Binding,verifyProviderBindingMirror} from './mcp-qa-finite-provider-bindings.mjs';
import {qualifyFiniteWorkerVersion} from './mcp-finite-primary-inventory.mjs';
import {snapshotOwnWorkerExecution} from './mcp-own-worker-execution.mjs';
const fail=()=>{throw Error('Finite initial upload wire unavailable');};
export const initialUploadSha=x=>createHash('sha256').update(x).digest('hex');
const sha=initialUploadSha,BASE=runtime.canary.id;
export const FINITE_INITIAL_CALLBACK_DONOR='fd17aa4a-4b37-46b5-bea6-42f7f63436d8';
const CALLBACK_SECRET='AFW_DOSSIER_FINITE_CALLBACK_SECRET';
const CONFIG=['compatibility_date','compatibility_flags','main_module','exports','bindings','usage_model','containers'];
const READONLY=['id','number','startup_time_ms','annotations','urls','source','created_on','author_id','author_email','modules'];
const same=(a,b)=>canonical(a)===canonical(b);
/** Pure supported profile projection; neither caller data nor this output grants upload. */
export function buildFiniteInitialUpload(material,baseline,bytes,callbackDonor){
 const aliases=callbackDonor?.bindings;
 if(callbackDonor?.id!==FINITE_INITIAL_CALLBACK_DONOR||!Array.isArray(aliases)||
    !Array.isArray(callbackDonor.urls)||callbackDonor.urls.length||callbackDonor.modules?.length!==1)fail();
 const m0=fields(callbackDonor.modules[0],['name','content_type','content_base64']);
 if(m0.name!=='index.mjs'||m0.content_type!=='application/javascript+module'||
    m0.content_base64!==Buffer.from(baseline.bytes).toString('base64'))fail();
 const signed=aliases.filter(b=>b.name===CALLBACK_SECRET);
 if(signed.length!==1||!same(signed[0],{name:CALLBACK_SECRET,type:'secret_text'}))fail();
 const current=Object.fromEntries(Object.keys(baseline.rawConfiguration).map(key=>[key,
  key==='bindings'?aliases.filter(b=>b.name!==CALLBACK_SECRET):callbackDonor[key]]));
 if(restorationConfigurationHash(current)!==restorationConfigurationHash(baseline.rawConfiguration))fail();
 const m=decodeFiniteInitialMaterialRecord('InitialMaterial',canonical(material)),p=m.ownerSelection;
 if(!(bytes instanceof Uint8Array)||bytes.length<1||bytes.length>2097152||sha(bytes)!==m.originalContext.artifact.workerHash)fail();
 const cfg=structuredClone(finitePublicProfileTemplate('canaryLive'));
 cfg.bindings=cfg.bindings.map(b=>b.name.endsWith('_ENABLED')?{name:b.name,type:'plain_text',text:'false'}:b.privateSlot?{name:b.name,type:'plain_text',text:b.name==='AFW_OAUTH_PILOT_CLIENT_ID'?p.clientId:b.name==='AFW_OAUTH_PILOT_PROJECT_ID'?p.project.projectId:''}:b);
 cfg.bindings.push({name:'ACCESS_TEAM_DOMAIN',type:'plain_text',text:p.access.teamDomain},{name:'ACCESS_AUD',type:'plain_text',text:p.access.audience},{name:'AFW_OAUTH_PILOT_EXPIRES_AT',type:'plain_text',text:new Date(m.intent.I0+900000).toISOString()},structuredClone(p.limiter),{name:'AFW_DOSSIER_MONITORING_OWNER_POLICY',type:'plain_text',text:''});
 qualifyFiniteConnectionProfile({phase:'closed_ui',metadata:cfg});
 // Every physical/secret binding must already exist under the same actual ID;
 // the two explicitly reviewed profile references are the only exceptions.
 const physical=b=>!['plain_text','version_metadata'].includes(b.type);
 const original=baseline.configuration.bindings.filter(physical).map(normalizeProviderVersionD1Binding),next=cfg.bindings.filter(physical).filter(b=>!['AFW_FINITE_TRIAL_CONTROL',CALLBACK_SECRET].includes(b.name)).map(normalizeProviderVersionD1Binding);
 if(!same(original.slice().sort((a,b)=>a.name.localeCompare(b.name)),next.slice().sort((a,b)=>a.name.localeCompare(b.name))))fail();
 const configuration=own(cfg);
 const body=JSON.stringify({
  ...configuration,
  bindings:configuration.bindings.map(binding=>binding.type==='secret_text'?{
   name:binding.name,type:'inherit',version_id:binding.name===CALLBACK_SECRET?FINITE_INITIAL_CALLBACK_DONOR:BASE
  }:binding),
  modules:[{name:'index.mjs',content_type:'application/javascript+module',content_base64:Buffer.from(bytes).toString('base64')}]
 });
 return {configuration,body,bodyHash:sha(body)};
}
/** The create response can carry read-only provider metadata. The later
 * version GET verifies the exact module, bindings, and inactive deployment. */
export function qualifyFiniteInitialUploadAck(value,baselineVersionId,qaVersionId){
 const optional=[...CONFIG,...READONLY.filter(key=>key!=='id'),'env','cache_options','exports_reconciliation'];
 const v=fields(value,['id',...optional.filter(key=>Object.hasOwn(value,key))]);
 if(typeof v.id!=='string'||!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(v.id)||
    [baselineVersionId,qaVersionId].includes(v.id)||
    Object.hasOwn(v,'urls')&&(!Array.isArray(v.urls)||v.urls.length))fail();
 if(Object.hasOwn(v,'exports_reconciliation')){
  const r=own(v.exports_reconciliation);
  const keys=['created','deleted','renamed','transfer_pending','transferred','updated','removable_entries','info','warnings'];
  if(!r||Array.isArray(r)||Object.keys(r).some(key=>!keys.includes(key))||Object.entries(r).some(([key,items])=>
   !Array.isArray(items)||(key==='updated'?items.some(name=>name!=='AfwOwnEventNode'):items.length>0)))fail();
 }
 return v.id;
}

/** Project only the known finite-canary metadata. Callers still verify the
 * version, module and expected configuration through their own gates. */
export function readFiniteCanaryProviderConfiguration(v,bindings,{requireNamedContainer=false}={}){
 fields(v,[...CONFIG,...[...READONLY,'env','cache_options'].filter(key=>Object.hasOwn(v,key))]);
 if(!Array.isArray(v.urls)||v.urls.length)fail();
 verifyProviderBindingMirror(v);
 // Keep neither the large module nor the redundant environment map in metadata.
 const raw=own(Object.fromEntries(Object.entries(v).filter(([key])=>key!=='modules'&&key!=='env')));
 const cfg=structuredClone(Object.fromEntries(CONFIG.map(key=>[key,raw[key]])));
 const order=new Map((bindings??v.bindings).map(({name},index)=>[name,index]));
 cfg.bindings=cfg.bindings.map(normalizeProviderVersionD1Binding)
  .sort((a,b)=>(order.get(a.name)??-1)-(order.get(b.name)??-1));
 fields(cfg.exports,['default','AfwNodeControl','AfwOwnEventNode']);
 for(const [name,e]of Object.entries(cfg.exports)){
  const keys=name==='AfwOwnEventNode'?['type','storage','container']:['type'];
  fields(e,[...keys,...Object.hasOwn(e,'state')?['state']:[],...Object.hasOwn(e,'cache')?['cache']:[]]);
  if(Object.hasOwn(e,'state')){if(e.state!=='created')fail();delete e.state;}
  if(Object.hasOwn(e,'cache')){fields(e.cache,['enabled']);if(name==='AfwOwnEventNode'||e.cache.enabled!==false)fail();delete e.cache;}
 }
 if(Object.hasOwn(raw,'cache_options')){const keys=['enabled','cross_version_cache'].filter(k=>Object.hasOwn(raw.cache_options??{},k));if(!keys.length)fail();fields(raw.cache_options,keys);if(keys.some(k=>raw.cache_options[k]!==false))fail();}
 // Historical reads can project the Container name from the corresponding export.
 // New publications separately require the name in the raw Container metadata.
 Object.assign(cfg,snapshotOwnWorkerExecution(cfg));
 if(requireNamedContainer&&!same(raw.containers,cfg.containers))fail();
 return cfg;
}

export function readFiniteCanaryProviderVersion(v,bindings,options){
 return {...readFiniteCanaryProviderConfiguration(v,bindings,options),id:v.id,urls:v.urls,modules:v.modules};
}

export function qualifyFiniteInitialUploadedVersion(v,versionId,configuration,bytes,options){
 if(v.id!==versionId)fail();
 const cfg=readFiniteCanaryProviderConfiguration(v,configuration.bindings,options);
 if(!same(cfg,configuration))fail();
 qualifyFiniteConnectionProfile({phase:'closed_ui',metadata:cfg});
 fields(v.modules?.[0],['name','content_type','content_base64']);
 qualifyFiniteWorkerVersion({metadata:{...cfg,id:v.id,urls:v.urls,modules:v.modules},pin:{versionId,module:{name:'index.mjs',sha256:sha(bytes),bytes:bytes.length},configurationHash:restorationConfigurationHash(cfg)},role:'canary',closed:true});
 return own(cfg);
}
