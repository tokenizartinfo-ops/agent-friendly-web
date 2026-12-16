// This inventory describes key presence, never a verified action or a grant.
// In particular close_fence can insert its own D1 row without an open_fence.
import {finiteFields} from './mcp-finite-evidence.mjs';

const forward=['absent','root','begin_send','begin_observed','reservation',
 'open_send','open_ack','authorization_send','authorization_ack','authorization_link'];
const cleanup=['absent','freeze','close_send','close_ack'];
const fail=()=>{throw Error('Closed OAuth journal observation unavailable');};

export function parseOAuthJournalKeys(value){
 const v=finiteFields(value,['forward','cleanup']);
 if(!forward.includes(v.forward)||!cleanup.includes(v.cleanup)||
    v.cleanup!=='absent'&&forward.indexOf(v.forward)<forward.indexOf('reservation'))fail();
 return v;
}

export async function inspectOAuthJournalKeys(tx,id,check){
 if(typeof id!=='string'||!/^[a-f0-9]{64}$/.test(id))fail();
 const sdk='afw.finite-owner-issuer-provenance.v1:'+id+':';
 const issuer='afw.finite-preparation-issuer.v1:'+id+':';
 const opening=[sdk+'root',sdk+'sdk_begin:send',sdk+'sdk_begin:observed',
  issuer+'reservation',issuer+'open_fence:send',issuer+'open_fence:ack',
  issuer+'authorization:send',issuer+'authorization:ack'];
 const closing=[issuer+'freeze',issuer+'close_fence:send',issuer+'close_fence:ack'];
 const p='afw.finite-owner-cleanup.v1:'+id+':',owner=[p+'identity',p+'receipt'];
 const keys=[...opening,...closing,...owner];
 check();
 const rows=await tx.get(keys);
 check();
 if(!(rows instanceof Map)||rows.size>keys.length||[...rows.keys()].some(k=>!keys.includes(k)))fail();
 const progress=group=>{
  let n=0;
  for(const k of group){
   if(!rows.has(k))break;
   n++;
  }
  return n;
 };
 const a=progress(opening),b=progress(closing),c=progress(owner);
 // A missing predecessor anywhere makes a prefix shorter than the row count.
 if(a+b+c!==rows.size||b&&a<4)fail();
 // The presence of a key is not consent. Archival still needs the exact
 // record and sealed D1 reservation, neither of which leave the actor.
 let stage=forward[a];
 if(a===opening.length){
  check();
  const links=await tx.list({prefix:'connection-authorization:',limit:2});
  check();
  if(!(links instanceof Map)||links.size>1)fail();
  if(links.size){
   const key=links.keys().next().value;
   if(typeof key!=='string'||!/^connection-authorization:[a-f0-9]{64}$/.test(key))fail();
   stage='authorization_link';
  }
 }
 return [stage,cleanup[b],['absent','identity','receipt'][c]].join('/');
}
