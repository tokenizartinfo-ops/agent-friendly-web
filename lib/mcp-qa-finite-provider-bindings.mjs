import {finiteData,finiteFields as fields} from './mcp-finite-evidence.mjs';

const fail=()=>{throw Error('Worker binding metadata unavailable');};
const canonical=v=>JSON.stringify(v,(_,value)=>value&&typeof value==='object'&&!Array.isArray(value)?Object.fromEntries(Object.entries(value).sort(([a],[b])=>a<b?-1:a>b?1:0)):value);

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
