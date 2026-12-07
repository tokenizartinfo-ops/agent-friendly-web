import {createHash} from 'node:crypto';
import {finiteData} from './mcp-finite-evidence.mjs';
const CONFIG=['compatibility_date','compatibility_flags','main_module','containers','exports','limits','placement','usage_model','cache_options','assets','package_dependencies'];
const fail=()=>{throw Error('Successor canary restoration unavailable');};
const hash=x=>createHash('sha256').update(x).digest('hex');
function fields(v,keys,strict=true){
 if(!v||Object.getPrototypeOf(v)!==Object.prototype||strict&&Reflect.ownKeys(v).length!==keys.length)fail();
 const out={};for(const k of keys){const d=Object.getOwnPropertyDescriptor(v,k);if(!d?.enumerable||!Object.hasOwn(d,'value'))fail();out[k]=d.value;}return Object.freeze(out);
}
function data(value){
 let bytes=0,nodes=0;
 const copy=(v,depth)=>{
  if(++nodes>20000||depth>24)fail();
  if(v===null||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v))return v;
  if(typeof v==='string'){bytes+=Buffer.byteLength(v);if(bytes>6291456)fail();return v;}
  if(!v||typeof v!=='object'||Object.getPrototypeOf(v)!==(Array.isArray(v)?Array.prototype:Object.prototype))fail();
  const out=Array.isArray(v)?[]:{},keys=Reflect.ownKeys(v);
  if(Array.isArray(v)&&Object.keys(v).length!==v.length)fail();
  for(const k of keys){if(Array.isArray(v)&&k==='length')continue;const d=Object.getOwnPropertyDescriptor(v,k);if(typeof k!=='string'||['__proto__','toJSON','constructor'].includes(k)||!d?.enumerable||!Object.hasOwn(d,'value'))fail();Object.defineProperty(out,k,{value:copy(d.value,depth+1),enumerable:true});}
  return Object.freeze(out);
 };return copy(value,0);
}
const canonical=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:a>b?1:0)):x);
function configurationHash(v,purpose='afw.canary-restoration-configuration.v1'){
 if(!Array.isArray(v.bindings))fail();const c={};for(const k of CONFIG)if(Object.hasOwn(v,k))c[k]=v[k];
 c.bindings=[...v.bindings].sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);
 return hash(purpose+'\n'+canonical(c));
}
/** Cloudflare reports the existing QA namespace migration on version reads. */
export function assertHistoricalQaMigrationMetadata(metadata){
 const tag=Object.getOwnPropertyDescriptor(metadata,'migration_tag');
 if(Object.hasOwn(metadata,'migrations')||tag&&(!tag.enumerable||tag.value!=='afw-private-preregistry-v1'))throw Error('QA migration metadata unavailable');
}
/** Fingerprint only, never approval or authority. Does not inspect secret values. */
export function restorationConfigurationHash(metadata){
 const v=fields(metadata,[...CONFIG.filter(k=>Object.hasOwn(metadata??{},k)),'bindings'],false);
 return configurationHash(data(v));
}

/** Exact historical CLOSED-QA domain; distinct from canary restoration. Never authority. */
export function qaClosedConfigurationHash(metadata){
 const v=fields(metadata,[...CONFIG.filter(k=>Object.hasOwn(metadata??{},k)),'bindings'],false);
 return configurationHash(data(v),'afw.qa-closed-rollback-configuration.v1');
}

/** Verify the redundant Workers Versions env map without retaining it.
 * Secret bindings remain type-only on both sides of the comparison. */
export function verifyProviderBindingMirror(metadata){
 const {bindings}=metadata;
 if(!Array.isArray(bindings)||bindings.length>64)fail();
 for(const binding of bindings)if(binding?.type==='secret_text')fields(binding,['name','type']);
 if(!Object.hasOwn(metadata,'env'))return;
 const records=finiteData(bindings),names=records.map(({name})=>name);
 if(new Set(names).size!==names.length||names.some(name=>typeof name!=='string'||!/^[A-Z][A-Z0-9_]{0,127}$/.test(name)))fail();
 const env=fields(metadata.env,names);
 for(const {name,...binding} of records){
  if(binding.type==='secret_text')fields(env[name],['type']);
  if(canonical(finiteData(env[name]))!==canonical(binding))fail();
 }
}

/** Cloudflare can report database_id alongside the canonical D1 id. */
export function normalizeProviderVersionD1Binding(binding){
 if(!binding||Object.getOwnPropertyDescriptor(binding,'type')?.value!=='d1'||!Object.hasOwn(binding,'database_id'))return binding;
 const {name,type,id,database_id}=fields(binding,['name','type','id','database_id']);
 if(typeof id!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(id)||id!==database_id)fail();
 return {name,type,id};
}
