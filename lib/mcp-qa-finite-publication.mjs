import {qualifyFiniteStagingPackageProfiles,qualifyFiniteStagingRoleMetadata} from './mcp-qa-finite-profile.mjs';
import {finiteData,finiteFields} from './mcp-finite-evidence.mjs';
import {bootstrapCanonical} from './mcp-qa-finite-bootstrap-record.mjs';
import {assertHistoricalQaMigrationMetadata,qaClosedConfigurationHash} from './mcp-restoration-configuration.mjs';
import {QA_CLOUD_CLOSED_PINS} from './mcp-qa-cloud-runtime-pins.mjs';
import {qualifyFiniteWorkerVersion} from './mcp-finite-primary-inventory.mjs';
import {finiteCfEnvelope} from './mcp-qa-finite-custody.mjs';
import {qualifyFiniteSourcePackage,qualifyFiniteSourceRoleMetadata} from './mcp-qa-finite-source-authority.mjs';
import {validateFinitePackageManifest} from './mcp-qa-finite-seed.mjs';
const ROOT='/accounts/85d0d5dadac3341a564f22ce885e9eec',QA='agent-friendly-web-independent-closure-qa';
const fail=()=>{throw Error('Finite QA publication unavailable');};
const qaDurableClasses=Object.freeze(['IndependentClosure','PrivateQaPreregistration']);
function requireNativeExports(providerExports,moduleExports){
 // Worker Versions reports native Durable Object descriptors. The compiled
 // module has the broader ESM export list including workflow bindings.
 const native=finiteFields(providerExports,qaDurableClasses);
 if(!Array.isArray(moduleExports))fail();
 for(const name of qaDurableClasses){
  const descriptor=finiteFields(native[name],['type','storage']);
  if(descriptor.type!=='durable-object'||descriptor.storage!=='sqlite'||!moduleExports.includes(name))fail();
 }
}
export function normalizeFiniteQaProviderConfiguration(configuration,moduleExports){
 requireNativeExports(configuration.exports,moduleExports);
 if(!Array.isArray(configuration.bindings))fail();
 // Workers Versions may return database_id beside id for a D1 binding.
 const bindings=configuration.bindings.map(binding=>{
  if(!binding||Object.getOwnPropertyDescriptor(binding,'type')?.value!=='d1'||
     !Object.hasOwn(binding,'database_id'))return binding;
  const {name,type,id,database_id}=finiteFields(binding,['name','type','id','database_id']);
  if(!uuid(id)||id!==database_id)fail();
  return {name,type,id};
 });
 return {...configuration,bindings,exports:moduleExports};
}
const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(v);
const qaConfigurationKeys=['compatibility_date','compatibility_flags','main_module','usage_model','containers','exports','bindings'];
const qaVersionFields=['id','number','startup_time_ms','annotations','urls','source','created_on','author_id','author_email','modules','env','migration_tag'];

export function readFiniteQaProviderConfiguration(metadata,moduleExports){
 const required=qaConfigurationKeys.filter(k=>k!=='containers'||Object.hasOwn(metadata,'containers'));
 const v=finiteFields(metadata,[...required,...qaVersionFields.filter(k=>Object.hasOwn(metadata,k))]);
 assertHistoricalQaMigrationMetadata(v);
 if(!Array.isArray(v.bindings)||v.bindings.length>64)fail();
 for(const b of v.bindings)if(b?.type==='secret_text')finiteFields(b,['name','type']);
 if(Object.hasOwn(v,'env')){
  // API env is a redundant binding map. Accept only an exact copy without
  // names, and require secret entries to remain type-only.
  const bindings=finiteData(v.bindings),names=bindings.map(({name})=>name);
  if(new Set(names).size!==names.length||names.some(name=>typeof name!=='string'||!/^[A-Z][A-Z0-9_]{0,127}$/.test(name)))fail();
  const env=finiteFields(v.env,names);
  for(const {name,...binding} of bindings){
   if(binding.type==='secret_text')finiteFields(env[name],['type']);
   if(bootstrapCanonical(finiteData(env[name]))!==bootstrapCanonical(binding))fail();
  }
 }
 // This QA role has no native Container export. Versions can omit containers
 // when they include the verified env map. Explicit metadata still applies.
 if(!Object.hasOwn(v,'containers')&&!Object.hasOwn(v,'env'))fail();
 return normalizeFiniteQaProviderConfiguration(
  Object.fromEntries(qaConfigurationKeys.map(k=>[k,k==='containers'&&!Object.hasOwn(v,k)?[]:v[k]])),
  moduleExports
 );
}

export function finiteQaPointer(response){
 const result=finiteCfEnvelope(response.value),d=result?.deployments?.[0];
 if(!Array.isArray(result?.deployments)||result.deployments.length!==1||!uuid(d.id)||d.strategy!=='percentage'||!Array.isArray(d.versions)||d.versions.length!==1||d.versions[0].percentage!==100||!uuid(d.versions[0].version_id))fail();
 return Object.freeze({versionId:d.versions[0].version_id,deploymentId:d.id});
}
/** Actual bytes first; independently approved SOURCE semantics are mandatory.
 * No caller expected-hash callback, override locator or source-success DTO. */
export async function readFiniteQaPublication({manifest,request,check}){
 const m=validateFinitePackageManifest(manifest);
 qualifyFiniteSourcePackage({manifest:m});
 return readQaPublication({m,request,check,candidate:false});
}
/** Facts from the staging ZIP. The issuer establishes bootstrap and custody
 * separately and the actor retains all nominal authorization. */
export function readFiniteQaCandidateSeedPublication({manifest,request,check}){
 const m=qualifyFiniteStagingPackageProfiles({manifest});
 return readQaPublication({m,request,check,candidate:true});
}
async function readQaPublication({m,request,check,candidate}){
 check();
 const first=finiteQaPointer(await request(ROOT+'/workers/scripts/'+QA+'/deployments?per_page=1'));check();
 const closed=QA_CLOUD_CLOSED_PINS.qaClosed,roles={};
 if(first.versionId===closed.id)fail();
 for(const role of ['qaLive','qaClosed']){
  const descriptor=m.modules[role],versionId=role==='qaLive'?first.versionId:closed.id;
  if(role==='qaClosed'&&(descriptor.module.name!==closed.module.name||descriptor.module.sha256!==closed.module.sha256||descriptor.module.bytes!==closed.module.bytes))fail();
  const response=await request(ROOT+'/workers/workers/'+QA+'/versions/'+versionId+'?include=modules');check();
  const metadata=finiteCfEnvelope(response.value),{exports,...module}=descriptor.module;
  const configurationHash=qaClosedConfigurationHash(metadata);
  if(role==='qaClosed'&&configurationHash!==closed.configurationHash)fail();
  qualifyFiniteWorkerVersion({metadata,pin:{versionId,module,configurationHash},role:'qa',closed:role==='qaClosed'});
  if(role==='qaClosed')requireNativeExports(metadata.exports,exports);
  if(role==='qaClosed'&&(metadata.bindings.length!==closed.bindingCount||metadata.bindings.filter(b=>b.name.startsWith('AFW_')&&b.name.endsWith('_ENABLED')).length!==closed.flagCount))fail();
  // 4C validates exact profile/binding semantics and their independently built
  // manifest commitments, exports/classes/namespaces and closed history.
  let configuration=metadata;
  if(role==='qaLive'){
   if(Object.hasOwn(metadata,'env'))configuration=readFiniteQaProviderConfiguration(metadata,exports);
   else{
    const publicKeys=[...qaConfigurationKeys,...['limits','placement','cache_options','assets','package_dependencies'].filter(k=>Object.hasOwn(metadata,k))];
    configuration=normalizeFiniteQaProviderConfiguration(Object.fromEntries(publicKeys.map(k=>
     [k,metadata[k]??(k==='containers'?[]:k==='usage_model'?'standard':undefined)])),exports);
   }
  }
  const qualify=candidate?qualifyFiniteStagingRoleMetadata:qualifyFiniteSourceRoleMetadata;
  const qualified=qualify({manifest:m,role,metadata:configuration});check();
  roles[role]={versionId,...(role==='qaLive'?{deploymentId:first.deploymentId}:{}),module:descriptor.module,configurationHash,publicStatic:qualified.publicStatic};
 }
 const last=await request(ROOT+'/workers/scripts/'+QA+'/deployments?per_page=1');check();
 if(JSON.stringify(finiteQaPointer(last))!==JSON.stringify(first))fail();
 return Object.freeze({purpose:'afw.finite-qa-publication.v1',accountId:'85d0d5dadac3341a564f22ce885e9eec',workerName:QA,...roles,observedAt:last.date});
}
