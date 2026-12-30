import {resolve} from 'node:path';
import {privateQaExtension} from '../lib/mcp-qa-finite-initial-custody-profile.mjs';

// Project only the exact identities and time bounds needed by private QA.
// No process environment, raw approval record or evidence references in Workers.
export function privateQaCompiler(cwd,role){
 const path=resolve(cwd,'lib/mcp-qa-private-input.mjs');
 const current=privateQaExtension;
 if(!['qaLive','probe','canaryLive'].includes(role))throw Error('Invalid QA build target');
 const value=!current||role==='canaryLive'?null:
  role==='probe'?{history:current.history,profile:current.profile}:current;
 return {name:'qa-custody-projection',setup(builder){
  builder.onLoad({filter:/mcp-qa-private-input[.]mjs$/},args=>{
   if(resolve(args.path)!==path)throw Error('Unexpected QA import');
   return {loader:'js',contents:'export const privateExtension=()=>'+(value?'Object.freeze('+JSON.stringify(value)+')':'null')+';'};
  });
 }};
}

export function checkQaProjection(role,buffer){
 const p=privateQaExtension;
 if(buffer.includes('AFW_QA_PRIVATE_RENEWAL')||buffer.includes('afw.private-qa-renewal.v1'))throw Error('Unexpected QA loader');
 if(!p)return;
 const ids=[p.history.reader.id,p.history.publisher.id,p.profile.reader.id,p.profile.publisher.id,p.controller];
 for(const [i,id] of ids.entries()){
  const expected=role==='qaLive'||(role==='probe'&&i<4);
  if(buffer.includes(id)!==expected)throw Error('Unexpected QA projection');
 }
}
