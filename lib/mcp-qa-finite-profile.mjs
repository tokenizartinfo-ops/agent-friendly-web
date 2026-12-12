import {createHash} from 'node:crypto';
import {validateFinitePackageManifest,validateFiniteStagingPackageLayout} from './mcp-qa-finite-seed.mjs';
import {QA_CLOUD_CLOSED_PINS} from './mcp-qa-cloud-closed-pins.mjs';
import {qualifyArchiveMetadata,qualifyOwnClosedVersionMetadata} from './mcp-qa-own-closed-readback.mjs';
import {HISTORICAL_CLOSED_BINDINGS} from './mcp-qa-finite-closed-bindings.mjs';
const fail=()=>{throw Error('Finite source authority unavailable');};
const canonical=v=>Array.isArray(v)?'['+v.map(canonical).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}':JSON.stringify(v);
const hash=(domain,v)=>createHash('sha256').update(domain+'\n'+canonical(v)).digest('hex');
function freeze(v){if(v&&typeof v==='object'){for(const x of Object.values(v))freeze(x);Object.freeze(v);}return v;}
function snapshot(v,depth=0,budget={nodes:0,bytes:0}){
 if(++budget.nodes>4096||depth>20)fail();
 if(v===null||typeof v==='boolean'||typeof v==='number'&&Number.isSafeInteger(v))return v;
 if(typeof v==='string'){budget.bytes+=Buffer.byteLength(v);if(budget.bytes>262144)fail();return v;}
 const array=Array.isArray(v);if(!v||typeof v!=='object'||Object.getPrototypeOf(v)!==(array?Array.prototype:Object.prototype))fail();
 const keys=Reflect.ownKeys(v),out=array?[]:{};
 if(array&&(keys.length!==v.length+1||v.length>1024))fail();
 for(const k of keys){if(array&&k==='length')continue;const d=Object.getOwnPropertyDescriptor(v,k);
  if(typeof k!=='string'||['__proto__','constructor','toJSON','prototype'].includes(k)||!d?.enumerable||!Object.hasOwn(d,'value')||array&&!/^(0|[1-9][0-9]*)$/.test(k))fail();
  out[k]=snapshot(d.value,depth+1,budget);
 }return out;
}
// Reviewed live source templates. Typed markers are NOT provider metadata and
// must never be passed to activationConfigurationHash/Known or deployed as vars.
const templates=freeze({"qaLive":{"compatibility_date":"2026-09-07","compatibility_flags":["nodejs_compat","enable_request_signal"],"main_module":"index.mjs","usage_model":"standard","containers":[],"exports":["IndependentClosure","PrivateQaBootstrap","PrivateQaCatalog","PrivateQaNamedConfirmation","PrivateQaPreregistration","default","observePrivateQa"],"bindings":[{"type":"service","name":"AFW_FINITE_DOSSIER_REVIEW_RECEIVER","service":"agent-friendly-web-finite-review-qa","environment":"production","entrypoint":"FiniteDossierReviews"},{"name":"AFW_FINITE_OWNER_OAUTH_KV","type":"kv_namespace","namespace_id":"6b94ff702e504e14a7730cee73a0f6ff"},{"name":"AFW_INDEPENDENT_CLOSURE","class_name":"IndependentClosure","type":"durable_object_namespace","namespace_id":"070c4a7708eb4592a3ded7c117a88225"},{"name":"AFW_MCP_CLOSURE_DISPATCH_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_MCP_CLOSURE_DISPATCH_POLICY","type":"plain_text","text":""},{"name":"AFW_MCP_CLOSURE_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_MCP_CLOSURE_NODE","class_name":"AfwOwnEventNode","script_name":"agent-friendly-web-delegated-canary","type":"durable_object_namespace","namespace_id":"d6fc71552de7494a863aca20365a572d"},{"name":"AFW_MCP_CLOSURE_POLICY","type":"plain_text","text":""},{"name":"AFW_MCP_CLOSURE_PUBLISH_TOKEN","type":"secret_text"},{"name":"AFW_MCP_CLOSURE_READ_TOKEN","type":"secret_text"},{"name":"AFW_MCP_CLOSURE_REDUCTION_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_MCP_PUBLISHER_PROBE_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_MCP_PUBLISHER_PROBE_POLICY","type":"plain_text","text":""},{"name":"AFW_MCP_READER_PROBE_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_MCP_READER_PROBE_POLICY","type":"plain_text","text":""},{"name":"AFW_QA_BOOTSTRAP","type":"workflow","workflow_name":"afw-own-qa-private-bootstrap","class_name":"PrivateQaBootstrap"},{"name":"AFW_QA_BOOTSTRAP_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_QA_CHALLENGE_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_QA_CHALLENGE_IDENTITY","type":"plain_text","text":""},{"name":"AFW_QA_DB","type":"d1","id":"676ca49e-af71-4f2f-a12d-11f13de78a51"},{"name":"AFW_QA_DOSSIER_DB","type":"d1","id":"6a728254-1494-4039-802e-b39288a55fcc"},{"name":"AFW_QA_GITHUB_READ_TOKEN","type":"secret_text"},{"name":"AFW_QA_HTTP_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_QA_HTTP_POLICY","type":"plain_text","text":""},{"name":"AFW_QA_INSTALLATION_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_QA_NAMED_CONFIRMATION","type":"workflow","workflow_name":"afw-own-qa-private-confirmation","class_name":"PrivateQaNamedConfirmation"},{"name":"AFW_QA_OCCURRENCE_RATE_LIMITER","type":"ratelimit","namespace_id":"2026101003","simple":{"limit":10,"period":60}},{"name":"AFW_QA_ORIGINALS_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_QA_PREREGISTRATION","type":"plain_text","text":""},{"name":"AFW_QA_PREREGISTRY","class_name":"PrivateQaPreregistration","type":"durable_object_namespace","namespace_id":"6f30104244424152b800bc64d5f4cfac"},{"name":"AFW_QA_PRIMARY_ADMISSION_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_QA_PRIMARY_CATALOG_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_QA_PRIMARY_RESERVATION_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_QA_PROVIDER_OBSERVATION_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_QA_VERSION","type":"version_metadata"},{"name":"AFW_RELEASE_CONFIRMATION_WORKFLOW_ENABLED","type":"plain_text","text":"true"},{"name":"AFW_RELEASE_EVENTS_NODE","class_name":"AfwOwnEventNode","script_name":"agent-friendly-web-delegated-canary","type":"durable_object_namespace","namespace_id":"d6fc71552de7494a863aca20365a572d"},{"name":"AFW_RELEASE_OPERATOR_ENABLED","type":"plain_text","text":"true"},{"name":"AFW_RELEASE_RESERVATION_WORKFLOW_ENABLED","type":"plain_text","text":"true"},{"name":"AFW_RELEASE_WORKFLOW_ENABLED","type":"plain_text","text":"true"},{"name":"RELEASE_DB","type":"d1","id":"6a728254-1494-4039-802e-b39288a55fcc"}]},"canaryLive":{"compatibility_date":"2026-09-07","compatibility_flags":["nodejs_compat","global_fetch_strictly_public","enable_request_signal"],"main_module":"index.mjs","usage_model":"standard","containers":[{"class_name":"AfwOwnEventNode","name":"agent-friendly-web-delegated-canary-afwowneventnode"}],"exports":{"default":{"type":"worker"},"AfwNodeControl":{"type":"worker"},"AfwOwnEventNode":{"type":"durable-object","storage":"sqlite","container":"agent-friendly-web-delegated-canary-afwowneventnode"}},"bindings":[{"name":"AFW_DELEGATED_OAUTH_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_DOSSIER_EVENTS_CUSTODY_KEY","type":"secret_text"},{"name":"AFW_DOSSIER_EVENTS_ENABLED","type":"plain_text","text":"true"},{"name":"AFW_DOSSIER_EVENTS_NODE","class_name":"AfwOwnEventNode","type":"durable_object_namespace","namespace_id":"d6fc71552de7494a863aca20365a572d"},{"name":"AFW_DOSSIER_EVENTS_NODE_NAME","type":"plain_text","text":"afw-own-event-first-successor-v1"},{"name":"AFW_DOSSIER_EVENTS_POLICY","type":"plain_text","privateSlot":{"purpose":"afw.finite-private-slot.v1","kind":"events-policy"}},{"name":"AFW_DOSSIER_EVENTS_PROJECTION_SECRET","type":"secret_text"},{"name":"AFW_DOSSIER_EVENTS_SCHEDULE_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_DOSSIER_FINITE_CALLBACK_SECRET","type":"secret_text"},{"name":"AFW_DOSSIER_MONITORING_OWNER_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_DOSSIER_OWN_SAVE_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_DOSSIER_PERMISSION_WITHDRAWAL_ENABLED","type":"plain_text","text":"true"},{"name":"AFW_DOSSIER_PERMISSION_WITHDRAWAL_POLICY","type":"plain_text","privateSlot":{"purpose":"afw.finite-private-slot.v1","kind":"withdrawal-policy"}},{"name":"AFW_DOSSIER_PROVIDER_READ_TOKEN","type":"secret_text"},{"name":"AFW_DOSSIER_RETIREMENT_POLICY","type":"plain_text","privateSlot":{"purpose":"afw.finite-private-slot.v1","kind":"retirement-policy"}},{"name":"AFW_DOSSIER_RETIREMENT_READ_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_DOSSIER_SUCCESSOR_ENABLED","type":"plain_text","text":"true"},{"name":"AFW_DOSSIER_SUCCESSOR_POLICY","type":"plain_text","privateSlot":{"purpose":"afw.finite-private-slot.v1","kind":"successor-policy"}},{"name":"AFW_FINITE_TRIAL_CONTROL","class_name":"IndependentClosure","script_name":"agent-friendly-web-independent-closure-qa","type":"durable_object_namespace","namespace_id":"070c4a7708eb4592a3ded7c117a88225"},{"name":"AFW_FINITE_TRIAL_VERSION","type":"version_metadata"},{"name":"AFW_OAUTH_ISSUER","type":"plain_text","text":"https://delegated-canary.agentfriendlyweb.dev"},{"name":"AFW_OAUTH_PILOT_CLIENT_ID","type":"plain_text","privateSlot":{"purpose":"afw.finite-private-slot.v1","kind":"client-id"}},{"name":"AFW_OAUTH_PILOT_PROJECT_ID","type":"plain_text","privateSlot":{"purpose":"afw.finite-private-slot.v1","kind":"project-id"}},{"name":"AFW_OAUTH_REFRESH_ENABLED","type":"plain_text","text":"false"},{"name":"AFW_OAUTH_RESOURCE","type":"plain_text","text":"https://delegated-canary.agentfriendlyweb.dev/mcp"},{"name":"AFW_OAUTH_SERVICE_MODE","type":"plain_text","text":"window"},{"name":"DB","type":"d1","id":"6a728254-1494-4039-802e-b39288a55fcc"},{"name":"OAUTH_KV","type":"kv_namespace","namespace_id":"6b94ff702e504e14a7730cee73a0f6ff"}]}});
const configs=freeze({"qaLive":{"name":"agent-friendly-web-independent-closure-qa","account_id":"85d0d5dadac3341a564f22ce885e9eec","main":"worker/independent-closure/finite.mjs","compatibility_date":"2026-09-07","workers_dev":false,"preview_urls":false,"routes":[],"triggers":{"crons":[]},"durable_objects":{"bindings":[{"name":"AFW_INDEPENDENT_CLOSURE","class_name":"IndependentClosure"},{"name":"AFW_QA_PREREGISTRY","class_name":"PrivateQaPreregistration"},{"name":"AFW_MCP_CLOSURE_NODE","class_name":"AfwOwnEventNode","script_name":"agent-friendly-web-delegated-canary"},{"name":"AFW_RELEASE_EVENTS_NODE","class_name":"AfwOwnEventNode","script_name":"agent-friendly-web-delegated-canary"}]},"migrations":[{"tag":"afw-own-qa-closed-v1","new_sqlite_classes":["IndependentClosure"]},{"tag":"afw-private-preregistry-v1","new_sqlite_classes":["PrivateQaPreregistration"]}],"d1_databases":[{"database_id":"676ca49e-af71-4f2f-a12d-11f13de78a51","database_name":"agent-friendly-web-independent-closure-qa","binding":"AFW_QA_DB"},{"binding":"RELEASE_DB","database_name":"agent-friendly-web-delegated-canary","database_id":"6a728254-1494-4039-802e-b39288a55fcc"},{"binding":"AFW_QA_DOSSIER_DB","database_name":"agent-friendly-web-delegated-canary","database_id":"6a728254-1494-4039-802e-b39288a55fcc"}],"kv_namespaces":[{"binding":"AFW_FINITE_OWNER_OAUTH_KV","id":"6b94ff702e504e14a7730cee73a0f6ff"}],"workflows":[{"name":"afw-own-qa-private-bootstrap","binding":"AFW_QA_BOOTSTRAP","class_name":"PrivateQaBootstrap"},{"name":"afw-own-qa-private-confirmation","binding":"AFW_QA_NAMED_CONFIRMATION","class_name":"PrivateQaNamedConfirmation"}],"ratelimits":[{"name":"AFW_QA_OCCURRENCE_RATE_LIMITER","namespace_id":"2026101003","simple":{"limit":10,"period":60}}],"vars":{"AFW_QA_HTTP_ENABLED":"false","AFW_QA_HTTP_POLICY":"","AFW_QA_BOOTSTRAP_ENABLED":"false","AFW_QA_PREREGISTRATION":"","AFW_QA_CHALLENGE_ENABLED":"false","AFW_QA_CHALLENGE_IDENTITY":"","AFW_MCP_CLOSURE_ENABLED":"false","AFW_MCP_CLOSURE_POLICY":"","AFW_MCP_READER_PROBE_ENABLED":"false","AFW_MCP_READER_PROBE_POLICY":"","AFW_MCP_PUBLISHER_PROBE_ENABLED":"false","AFW_MCP_PUBLISHER_PROBE_POLICY":"","AFW_MCP_CLOSURE_DISPATCH_ENABLED":"false","AFW_MCP_CLOSURE_DISPATCH_POLICY":"","AFW_QA_ORIGINALS_ENABLED":"false","AFW_QA_PROVIDER_OBSERVATION_ENABLED":"false","AFW_QA_PRIMARY_RESERVATION_ENABLED":"false","AFW_QA_INSTALLATION_ENABLED":"false","AFW_QA_PRIMARY_CATALOG_ENABLED":"false","AFW_QA_PRIMARY_ADMISSION_ENABLED":"false","AFW_MCP_CLOSURE_REDUCTION_ENABLED":"false","AFW_RELEASE_OPERATOR_ENABLED":"true","AFW_RELEASE_WORKFLOW_ENABLED":"true","AFW_RELEASE_CONFIRMATION_WORKFLOW_ENABLED":"true","AFW_RELEASE_RESERVATION_WORKFLOW_ENABLED":"true"},"compatibility_flags":["nodejs_compat","enable_request_signal"],"version_metadata":{"binding":"AFW_QA_VERSION"},"tail_consumers":[],"services":[{"binding":"AFW_FINITE_DOSSIER_REVIEW_RECEIVER","service":"agent-friendly-web-finite-review-qa","environment":"production","entrypoint":"FiniteDossierReviews"}]},"canaryLive":{"name":"agent-friendly-web-delegated-canary","account_id":"85d0d5dadac3341a564f22ce885e9eec","main":"worker/mcp-own/finite.mjs","compatibility_date":"2026-09-07","compatibility_flags":["nodejs_compat","global_fetch_strictly_public","enable_request_signal"],"workers_dev":false,"preview_urls":false,"routes":[],"triggers":{"crons":[]},"tail_consumers":[],"observability":{"enabled":false},"vars":{"AFW_DELEGATED_OAUTH_ENABLED":"false","AFW_OAUTH_REFRESH_ENABLED":"false","AFW_OAUTH_SERVICE_MODE":"window","AFW_OAUTH_ISSUER":"https://delegated-canary.agentfriendlyweb.dev","AFW_OAUTH_RESOURCE":"https://delegated-canary.agentfriendlyweb.dev/mcp","AFW_DOSSIER_EVENTS_ENABLED":"true","AFW_DOSSIER_SUCCESSOR_ENABLED":"true","AFW_DOSSIER_PERMISSION_WITHDRAWAL_ENABLED":"true","AFW_DOSSIER_EVENTS_SCHEDULE_ENABLED":"false","AFW_DOSSIER_RETIREMENT_READ_ENABLED":"false","AFW_DOSSIER_OWN_SAVE_ENABLED":"false","AFW_DOSSIER_MONITORING_OWNER_ENABLED":"false","AFW_DOSSIER_EVENTS_NODE_NAME":"afw-own-event-first-successor-v1"},"d1_databases":[{"binding":"DB","database_name":"agent-friendly-web-delegated-canary","database_id":"6a728254-1494-4039-802e-b39288a55fcc"}],"kv_namespaces":[{"binding":"OAUTH_KV","id":"6b94ff702e504e14a7730cee73a0f6ff"}],"durable_objects":{"bindings":[{"name":"AFW_DOSSIER_EVENTS_NODE","class_name":"AfwOwnEventNode"},{"name":"AFW_FINITE_TRIAL_CONTROL","class_name":"IndependentClosure","script_name":"agent-friendly-web-independent-closure-qa"}]},"version_metadata":{"binding":"AFW_FINITE_TRIAL_VERSION"},"exports":{"default":{"type":"worker"},"AfwNodeControl":{"type":"worker"},"AfwOwnEventNode":{"type":"durable-object","storage":"sqlite","container":"agent-friendly-web-delegated-canary-afwowneventnode"}},"unsafe":{"metadata":{"exports":{"default":{"type":"worker"},"AfwNodeControl":{"type":"worker"},"AfwOwnEventNode":{"type":"durable-object","storage":"sqlite","container":"agent-friendly-web-delegated-canary-afwowneventnode"}},"containers":[{"class_name":"AfwOwnEventNode"}]}}}});
export function finitePublicProfileTemplate(role){if(typeof role!=='string'||!Object.hasOwn(templates,role))fail();return templates[role];}
export function finiteWranglerProfileTemplate(role){if(typeof role!=='string'||!Object.hasOwn(configs,role))fail();return configs[role];}
export function projectFinitePublicConfiguration(input){
 const args=snapshot(input);if(!args||canonical(Object.keys(args).sort())!=='["metadata","role"]')fail();
 const {role,metadata:value}=args,expected=finitePublicProfileTemplate(role);
 // Provider wrapper fields must be consumed outside this function. Exact
 // normalized supported configuration only; no author/env/modules/private DTOs.
 if(canonical(Object.keys(value).sort())!==canonical(Object.keys(expected).sort())||!Array.isArray(value.bindings)||value.bindings.length!==expected.bindings.length)fail();
 const names=new Set();
 for(let i=0;i<value.bindings.length;i++){
  const b=value.bindings[i];if(!b||typeof b.name!=='string'||names.has(b.name))fail();names.add(b.name);
  const rule=expected.bindings.find(x=>x.name===b.name);if(!rule)fail();
  if(rule.privateSlot){
   if(role!=='canaryLive'||canonical(Object.keys(b).sort())!=='["name","text","type"]'||b.type!=='plain_text'||typeof b.text!=='string'||!b.text.length||Buffer.byteLength(b.text)>65536)fail();
   value.bindings[i]={name:b.name,type:'plain_text',privateSlot:rule.privateSlot};
  }else if(canonical(b)!==canonical(rule))fail();
 }
 value.bindings.sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);
 if(canonical(value)!==canonical(expected))fail();
 return freeze(value);
}
function staticCommitment(role,projection){
 const c=configs[role];
 return freeze({purpose:'afw.finite-public-static-profile.v1',
  configurationHash:hash('afw.finite-public-configuration.v1',projection),
  profileHash:hash('afw.finite-profile.v1',{role,configuration:projection,accountId:c.account_id,workerName:c.name,routes:c.routes,workersDev:c.workers_dev,previewUrls:c.preview_urls,crons:c.triggers.crons,tails:c.tail_consumers,entrypoint:role==='qaLive'?'finite_qa':'finite_trial_event',readAlias:role==='qaLive'?'AFW_MCP_CLOSURE_READ_TOKEN':null}),
  bindingsHash:hash('afw.finite-public-bindings.v1',projection.bindings)});
}
// Published binding inventories contain names, types and closed flag state.
const historicalRoles=freeze({
 qaClosed:QA_CLOUD_CLOSED_PINS.qaClosed,
 canaryClosed:QA_CLOUD_CLOSED_PINS.canary,
 operatorClosed:QA_CLOUD_CLOSED_PINS.operator
});
const historicalRole=role=>typeof role==='string'&&Object.hasOwn(historicalRoles,role);
const historicalMetadataFields=['id','urls','main_module','bindings','compatibility_date','compatibility_flags','containers',
 'exports','limits','placement','usage_model','cache_options','assets','package_dependencies'];
const closedFlag=binding=>binding.name.startsWith('AFW_')&&binding.name.endsWith('_ENABLED');

function historicalStaticExpectation(role){
 const pin=historicalRoles[role],bindingsHash=HISTORICAL_CLOSED_BINDINGS[role];
 const configurationHash=hash('afw.finite-public-configuration.v1',{
  role,versionId:pin.id,historicalConfigurationHash:pin.configurationHash
 });
 return freeze({
  purpose:'afw.finite-public-static-profile.v1',
  configurationHash,
  profileHash:hash('afw.finite-profile.v1',{
   role,workerName:pin.name,versionId:pin.id,module:pin.module,configurationHash,bindingsHash
  }),
  bindingsHash
 });
}

export function finitePublicStaticExpectation(role){
 return historicalRole(role)?historicalStaticExpectation(role):staticCommitment(role,finitePublicProfileTemplate(role));
}

export function qualifyHistoricalClosedVersionProfile(role,metadata){
 return qualifyClosedProfile(role,metadata,qualifyArchiveMetadata);
}
function qualifyClosedProfile(role,metadata,qualify){
 if(!historicalRole(role)||!metadata||Object.getPrototypeOf(metadata)!==Object.prototype)fail();
 // Provider wrappers can include author fields and complete Worker bytes.
 const configuration={};
 for(const key of historicalMetadataFields){
  const descriptor=Object.getOwnPropertyDescriptor(metadata,key);
  if(!descriptor)continue;
  if(!descriptor.enumerable||!Object.hasOwn(descriptor,'value'))fail();
  configuration[key]=descriptor.value;
 }
 const normalized=snapshot(configuration);
 const fixed=qualify(role,normalized);
 const inventory=normalized.bindings.map(binding=>({
  name:binding.name,type:binding.type,...(closedFlag(binding)?{enabled:false}:{})
 })).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);
 const publicStatic=historicalStaticExpectation(role);
 if(hash('afw.finite-public-bindings.v1',inventory)!==publicStatic.bindingsHash)fail();
 return freeze({...fixed,publicStatic});
}
export function qualifyFiniteSourceRoleMetadata({manifest,role,metadata}){
 return qualifyRoleMetadata(validateFinitePackageManifest(manifest),role,metadata);
}
export function qualifyFiniteStagingRoleMetadata({manifest,role,metadata}){
 return qualifyRoleMetadata(validateFiniteStagingPackageLayout(manifest),role,metadata);
}
function qualifyRoleMetadata(m,role,metadata){
 if(historicalRole(role)){
  const {publicStatic}=qualifyClosedProfile(role,metadata,qualifyOwnClosedVersionMetadata);
  if(canonical(m.modules[role].publicStatic)!==canonical(publicStatic))fail();
  return freeze({publicStatic,privateFull:{configurationAlgorithm:'qaClosedConfigurationHash',activationAlgorithm:null,privateSlots:[],nativeValidationRequired:true}});
 }
 const projection=projectFinitePublicConfiguration({role,metadata});
 const publicStatic=staticCommitment(role,projection);
 if(canonical(m.modules[role].publicStatic)!==canonical(publicStatic))fail();
 return freeze({publicStatic,privateFull:{configurationAlgorithm:role==='qaLive'?'qaClosedConfigurationHash':'restorationConfigurationHash',activationAlgorithm:role==='canaryLive'?'finiteActivationConfigurationHash':null,privateSlots:projection.bindings.filter(b=>b.privateSlot).map(b=>b.name),nativeValidationRequired:true}});
}
function qualifyPackageProfiles(m){
 for(const [role,descriptor] of Object.entries(m.modules)){
  if(canonical(descriptor.publicStatic)!==canonical(finitePublicStaticExpectation(role)))fail();
  if(!historicalRole(role)){
   const {exports}=finitePublicProfileTemplate(role);
   const expectedNames=Array.isArray(exports)?[...exports]:Object.keys(exports);
   if(canonical(descriptor.module.exports)!==canonical(expectedNames.sort()))fail();
  }
 }
 return m;
}
export function qualifyFiniteSourcePackageProfiles({manifest}){
 return qualifyPackageProfiles(validateFinitePackageManifest(manifest));
}
export function qualifyFiniteStagingPackageProfiles({manifest}){
 return qualifyPackageProfiles(validateFiniteStagingPackageLayout(manifest));
}
export function qualifyFiniteSourcePackage(options){
 qualifyFiniteSourcePackageProfiles(options);
 // Native custody and the full armed-to-restored path still require qualification.
 fail();
}
