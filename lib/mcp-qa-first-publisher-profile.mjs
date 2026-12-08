import {hasQaPublisherResourceBacking} from './mcp-qa-first-publisher-resources.mjs';
import {bootstrapCanonical,bootstrapHash,bootstrapUuid} from './mcp-qa-finite-bootstrap-record.mjs';
import {finitePublicProfileTemplate,projectFinitePublicConfiguration} from './mcp-qa-finite-profile.mjs';
import {readFiniteQaProviderConfiguration} from './mcp-qa-finite-publication.mjs';
import {QA_GITHUB_READ_BINDING} from './mcp-qa-github-read.mjs';
const denials=new WeakMap();
const custodyBindings=new Set(['AFW_MCP_CLOSURE_READ_TOKEN','AFW_MCP_CLOSURE_PUBLISH_TOKEN',QA_GITHUB_READ_BINDING]);
function missing(binding){const error=Error('QA candidate resource backing unavailable');denials.set(error,Object.freeze({code:'baseline_binding_missing',binding:binding.name,type:binding.type}));throw error;}
export function qaCandidateProjectionBlocker(error){return denials.get(error)??null;}
const fail=()=>{throw Error('QA candidate publication profile unavailable');};
/** Facts-only candidate profile, also used by the independent GET-only reader. */
export function qualifyQaPublishedCandidate(metadata,candidate){
 const {versionId,descriptor,moduleBase64,intentId}=candidate;
 if(metadata?.id!==versionId||metadata.annotations?.['workers/tag']!==intentId||!Array.isArray(metadata.urls)||metadata.urls.length||metadata.modules?.length!==1)fail();
 const m=metadata.modules[0],d=descriptor.module;
 if(Object.keys(m).sort().join(',')!=='content_base64,content_type,name'||m.name!==d.name||m.content_type!=='application/javascript+module'||m.content_base64!==moduleBase64)fail();
 const bytes=Buffer.from(m.content_base64,'base64');if(bytes.toString('base64')!==moduleBase64||bytes.length!==d.bytes||bootstrapHash(bytes)!==d.sha256)fail();
 projectFinitePublicConfiguration({role:'qaLive',metadata:readFiniteQaProviderConfiguration(metadata,d.exports)});
 return {versionId,moduleHash:d.sha256,publicStatic:descriptor.publicStatic};
}
/** Never allocate or discover new resources. Nonplain resources require the verified
 * baselines or live primary proof of the fixed receiver/confirmation pair.
 * The custody bindings use the independently qualified QA source. */
export function qaCandidateUploadProjection({baselines,descriptor,bytes,intentId,message,resourceBacking,custodyVersionId}){
 const template=structuredClone(finitePublicProfileTemplate('qaLive')),qa=baselines.qa;
 if(!qa||!baselines.canary||!baselines.operator||bootstrapHash(bytes)!==descriptor.module.sha256)fail();
 const resource=(binding,role)=>{
  const b=structuredClone(binding);delete b.name;
  if(b.type==='d1'&&b.database_id!==undefined){if(b.id!==undefined&&b.id!==b.database_id)fail();b.id=b.database_id;delete b.database_id;}
  if(b.type==='durable_object_namespace'&&!b.script_name)b.script_name=baselines[role].name;
  return bootstrapCanonical(b);
 };
 const bindings=template.bindings.map(b=>{
  if(b.type==='plain_text'||b.type==='version_metadata')return b;
  if(b.type==='secret_text'){
   if(custodyBindings.has(b.name)){
    if(!bootstrapUuid(custodyVersionId)||custodyVersionId===qa.metadata.id)fail();
    return {name:b.name,type:'inherit',version_id:custodyVersionId};
   }
   const old=qa.metadata.bindings.find(x=>x.name===b.name);
   if(!old||bootstrapCanonical(old)!==bootstrapCanonical(b))missing(b);
   return {name:b.name,type:'inherit',version_id:qa.metadata.id};
  }
  const wanted=resource(b,'qa');
  if(!Object.entries(baselines).some(([role,base])=>base.metadata.bindings.some(old=>resource(old,role)===wanted)))if(!hasQaPublisherResourceBacking(resourceBacking,b))missing(b);
  return b;
 });
 // No optional baseline settings may be silently dropped during publication.
 for(const key of ['limits','placement','cache_options','assets','package_dependencies'])if(Object.hasOwn(qa.metadata,key))fail();
 const nativeExports={IndependentClosure:{type:'durable-object',storage:'sqlite'},PrivateQaPreregistration:{type:'durable-object',storage:'sqlite'}};
 if(bootstrapCanonical(qa.metadata.exports)!==bootstrapCanonical(nativeExports))fail();
 return {...template,exports:nativeExports,bindings,modules:[{name:descriptor.module.name,content_type:'application/javascript+module',content_base64:Buffer.from(bytes).toString('base64')}],annotations:{'workers/tag':intentId,'workers/message':message}};
}
