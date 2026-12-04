import {QA_PUBLISHER_RECEIVER_PIN as R} from './mcp-qa-first-publisher-resource-pins.mjs';
import {AFW_FIXED_WORKFLOWS} from './mcp-fixed-terminal-workflows.mjs';
import {bootstrapCanonical,bootstrapHash} from './mcp-qa-finite-bootstrap-record.mjs';
import {readFiniteDossierReviewPolicy} from './dossier-supervision-finite-review.mjs';
import {operationsWindowOpen} from './operations-window.mjs';
const verified=new WeakMap(),fail=()=>{throw Error('Fixed QA publisher resource backing unavailable');};
const pair=Object.freeze([
 Object.freeze({name:'AFW_FINITE_DOSSIER_REVIEW_RECEIVER',type:'service',service:R.name,environment:R.environment,entrypoint:R.entrypoint}),
 Object.freeze({name:'AFW_QA_NAMED_CONFIRMATION',type:'workflow',workflow_name:'afw-own-qa-private-confirmation',class_name:'PrivateQaNamedConfirmation'})
]);
/** Only a live handle produced by the fixed primary reader can supplement the
 * two missing baseline bindings. A DTO or a different binding is never proof. */
export function hasQaPublisherResourceBacking(handle,binding){
 const state=verified.get(handle);if(!state)return false;state.assertCurrent();
 return pair.some(b=>bootstrapCanonical(b)===bootstrapCanonical(binding));
}
function empty(rows,info){
 if(!Array.isArray(rows)||rows.length)fail();
 if(info!==undefined&&(!info||Object.keys(info).some(k=>!['page','per_page','count','total_count','total_pages','cursor','has_more'].includes(k))||['count','total_count'].some(k=>info[k]!==undefined&&info[k]!==0)||info.total_pages!==undefined&&![0,1].includes(info.total_pages)||info.page!==undefined&&info.page!==1||info.cursor!==undefined&&info.cursor!==''||info.has_more!==undefined&&info.has_more!==false))fail();
}
// Keep this check in the publisher. The historical wrapper bundles the shared
// Workflow reader and its bytes must continue to match the committed pin.
async function readEmptyQaNamedConfirmation({read,assertCurrent}){
 const spec=AFW_FIXED_WORKFLOWS[1];
 const path='/workflows/'+spec.name;
 const {value:definition}=await read(path);
 assertCurrent();
 if(definition?.id!==spec.id||definition.name!==spec.name||
    definition.script_name!==spec.script||definition.class_name!==spec.className||
    definition.script_deleted===true||
    definition.schedules!==undefined&&(!Array.isArray(definition.schedules)||definition.schedules.length))fail();

 const {value:rows,info}=await read(path+'/instances',{per_page:100,direction:'desc'});
 assertCurrent();
 const required=['per_page','count','total_count'];
 const keys=info&&Reflect.ownKeys(info);
 if(!info||Object.getPrototypeOf(info)!==Object.prototype||
    !required.every(key=>Object.hasOwn(info,key))||
    keys.some(key=>![...required,'page','total_pages','cursor'].includes(key)||
     !Object.getOwnPropertyDescriptor(info,key)?.enumerable||
     !Object.hasOwn(Object.getOwnPropertyDescriptor(info,key),'value')))fail();
 if(!Array.isArray(rows)||rows.length||info.per_page!==100||info.count!==0||info.total_count!==0||
    info.page!==undefined&&info.page!==1||
    info.total_pages!==undefined&&![0,1].includes(info.total_pages)||
    info.cursor!==undefined&&info.cursor!=='')fail();
 return Object.freeze({name:spec.name,id:spec.id,script:spec.script,className:spec.className,empty:true});
}

/** GET-only fixed read adapter. Never calls the receiver, executes its module,
 * reads data rows, or accepts caller-provided resources/expected hashes. */
export async function readQaPublisherResourceBacking({read,assertCurrent,now}){
 if(typeof read!=='function'||typeof assertCurrent!=='function'||typeof now!=='function')fail();
 const get=async(path,query)=>{assertCurrent();const r=await read(path,query);assertCurrent();return r;};
 const active=async()=>{
  const {value:v}=await get('/workers/scripts/'+R.name+'/deployments',{per_page:1}),d=v?.deployments?.[0];
  if(v?.deployments?.length!==1||d.id!==R.deploymentId||d.strategy!=='percentage'||d.versions?.length!==1||d.versions[0].version_id!==R.versionId||d.versions[0].percentage!==100)fail();
 };
 await active();
 const {value:v}=await get('/workers/workers/'+R.name+'/versions/'+R.versionId,{include:'modules'});
 if(v?.id!==R.versionId||v.main_module!==R.module.name||v.modules?.length!==1||!Array.isArray(v.urls)||v.urls.length||!Array.isArray(v.bindings)||v.bindings.length>100)fail();
 const m=v.modules[0];if(Object.keys(m).sort().join(',')!=='content_base64,content_type,name'||m.name!==R.module.name||m.content_type!=='application/javascript+module'||typeof m.content_base64!=='string'||m.content_base64.length!==4*Math.ceil(R.module.bytes/3))fail();
 const bytes=Buffer.from(m.content_base64,'base64');if(bytes.toString('base64')!==m.content_base64||bytes.length!==R.module.bytes||bootstrapHash(bytes)!==R.module.sha256)fail();
 const env={},seen=new Set();
 for(const b of v.bindings){
  if(typeof b?.name!=='string'||!/^[_A-Za-z][_A-Za-z0-9]{0,127}$/.test(b.name)||seen.has(b.name))fail();seen.add(b.name);
  if(b.type==='secret_text'&&Object.keys(b).sort().join(',')!=='name,type')fail();
  if(b.name.endsWith('_ENABLED')&&(b.type!=='plain_text'||b.text!=='false'))fail();
  if(b.type==='plain_text')Object.defineProperty(env,b.name,{value:b.text,enumerable:true});
 }
 if(Object.hasOwn(v,'env')){
  if(!v.env||Object.getPrototypeOf(v.env)!==Object.prototype||Object.keys(v.env).length!==seen.size)fail();
  for(const {name,...binding}of v.bindings)if(!Object.hasOwn(v.env,name)||bootstrapCanonical(v.env[name])!==bootstrapCanonical(binding))fail();
 }
 for(const name of ['AFW_OPERATIONS_CONSUMER_ENABLED','AFW_DOSSIER_FINITE_REVIEW_ENABLED','AFW_DOSSIER_SUPERVISION_ENABLED','AFW_DOSSIER_FINITE_CALLBACK_ENABLED'])if(env[name]!=='false')fail();
 if(readFiniteDossierReviewPolicy(env)!==null||operationsWindowOpen(env,now()))fail();
 // Provider exports {} does not enumerate WorkerEntrypoint exports. Reuse the
 // static archive parser on pinned bytes; never import or run receiver code.
 const {readArchivedExports}=await import(new URL('../scripts/read-finite-module-exports.mjs',import.meta.url).href);
 const exports=await readArchivedExports(bytes,R.module.name,v.exports);assertCurrent();
 if(bootstrapCanonical(exports)!=='["FiniteDossierReviews","default"]')fail();
 for(const part of ['schedules','tails']){const r=await get('/workers/scripts/'+R.name+'/'+part);empty(Array.isArray(r.value)?r.value:r.value?.schedules,r.info);}
 const exposure=(await get('/workers/scripts/'+R.name+'/subdomain')).value;
 if(exposure?.enabled!==false||exposure.previews_enabled!==false)fail();
 const namedConfirmation=await readEmptyQaNamedConfirmation({read:get,assertCurrent});
 await active();assertCurrent();
 const handle=Object.freeze({purpose:'afw.qa-publisher-existing-resources.v1',receiver:Object.freeze({name:R.name,versionId:R.versionId,deploymentId:R.deploymentId,moduleHash:R.module.sha256,closed:true}),namedConfirmation,readOnly:true,authorizesEffects:false,operationalReadiness:false});
 verified.set(handle,{assertCurrent});return handle;
}
