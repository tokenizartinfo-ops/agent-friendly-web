// This inventory describes key presence, never a verified action or a grant.
// In particular close_fence can insert its own D1 row without an open_fence.
import {finiteFields} from './mcp-finite-evidence.mjs';

const forward=['absent','root','begin_send','begin_observed','reservation',
 'open_send','open_ack','authorization_send','authorization_ack'];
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
 const keys=[...opening,...closing];
 check();
 const rows=await tx.get(keys);
 check();
 if(!(rows instanceof Map)||rows.size>keys.length||[...rows.keys()].some(k=>!keys.includes(k)))fail();
 const progress=(group,labels)=>{
  const n=group.filter(k=>rows.has(k)).length;
  if(group.some((k,i)=>rows.has(k)!==(i<n)))fail();
  return labels[n];
 };
 return parseOAuthJournalKeys({forward:progress(opening,forward),cleanup:progress(closing,cleanup)});
}

// Independent of the outer alarm receipt. A marker cannot authorize archival.
export function parseOwnerCleanupKeys(label){
 if(!['absent','identity','receipt'].includes(label))fail();
 return label;
}
export async function inspectOwnerCleanupKeys(tx,id,check){
 if(typeof id!=='string'||!/^[a-f0-9]{64}$/.test(id))fail();
 const p='afw.finite-owner-cleanup.v1:'+id+':';
 const keys=[p+'identity',p+'receipt'];
 check();
 const rows=await tx.get(keys);
 check();
 if(!(rows instanceof Map)||[...rows.keys()].some(k=>!keys.includes(k))||
    rows.has(keys[1])&&!rows.has(keys[0]))fail();
 return parseOwnerCleanupKeys(['absent','identity','receipt'][rows.size]);
}
