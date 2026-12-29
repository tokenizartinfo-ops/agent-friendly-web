// This inventory describes key presence, never a verified action or a grant.
// In particular close_fence can insert its own D1 row without an open_fence.
import {finiteFields} from './mcp-finite-evidence.mjs';
import {inspectRevocation} from './mcp-qa-finite-revocation-check.mjs';

const forward=['absent','root','begin_send','begin_observed','reservation',
 'open_send','open_ack','authorization_send','authorization_ack','authorization_link'];
// Last contiguous key only. For example grant_send does not establish
// a committed grant. Even an SDK reference cannot prove a redirect,
// an exchange, or a subscription. No journal value leaves the actor.
const postStages=['approve_send','approve_observed','expected_grant',
 'consume_send','consume_ack','grant_send','grant_ack','grant_link','connection_link',
 'complete_send','complete_observed','sdk_reference'];
const cleanup=['absent','freeze','close_send','close_ack'];
const fail=()=>{throw Error('Closed OAuth journal observation unavailable');};

export function parseOAuthJournalKeys(value){
 const v=finiteFields(value,['forward','cleanup']);
 const stages=[...forward,...postStages];
 if(!stages.includes(v.forward)||!cleanup.includes(v.cleanup)||
    v.cleanup!=='absent'&&stages.indexOf(v.forward)<stages.indexOf('reservation'))fail();
 return v;
}

export async function inspectOAuthJournalKeys(tx,id,check,entry,proof,recovery){
 if(typeof id!=='string'||!/^[a-f0-9]{64}$/.test(id))fail();
 const sdk='afw.finite-owner-issuer-provenance.v1:'+id+':';
 const issuer='afw.finite-preparation-issuer.v1:'+id+':';
 const opening=[sdk+'root',sdk+'sdk_begin:send',sdk+'sdk_begin:observed',
  issuer+'reservation',issuer+'open_fence:send',issuer+'open_fence:ack',
  issuer+'authorization:send',issuer+'authorization:ack'];
 const closing=[issuer+'freeze',issuer+'close_fence:send',issuer+'close_fence:ack'];
 const p='afw.finite-owner-cleanup.v1:'+id+':',owner=[p+'identity',p+'receipt'];
 const prep='connection-preparation:'+id+':';
 const post=[sdk+'sdk_approve:send',sdk+'sdk_approve:observed',sdk+'grant',
  issuer+'consume:send',issuer+'consume:ack',issuer+'grant:send',issuer+'grant:ack',
  prep+'grant',prep+'connection',sdk+'sdk_complete:send',sdk+'sdk_complete:observed',sdk+'reference'];
 const grant=[issuer+'revoke_grant:send',issuer+'revoke_grant:ack'];
 const sdkRevoke=[p+'sdk_revoke:send',p+'sdk_revoke:observed'];
 const keys=[...opening,...closing,...owner,...post,...grant,...sdkRevoke];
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
 const a=progress(opening),b=progress(closing),c=progress(owner),d=progress(post);
 const g=progress(grant),s=progress(sdkRevoke);
 // A missing predecessor anywhere makes a prefix shorter than the row count.
 if(a+b+c+d+g+s!==rows.size||b&&a<4||g&&b!==3||s&&(!c||d<10))fail();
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
 if(d){
  if(stage!=='authorization_link')fail();
  stage=postStages[d-1];
 }
 const tag=[stage,cleanup[b],['absent','identity','receipt'][c]].join('/');
 // The two digits count contiguous issuer and SDK revocation keys respectively.
 // They never replace the writer's checks of the original rows and acknowledgements.
 const exchanged=tag==='sdk_reference/close_ack/receipt'&&proof?.exchangedAt&&entry?.commandId===proof.commandId;
 if(!exchanged&&tag!=='complete_observed/close_ack/identity')return tag;
 const counts=tag+'/'+g+s;
 if(g!==2||s!==(exchanged?2:0))return counts;
 const comparison=inspectRevocation({rows,id,entry,proof,recovery});
 check();
 return counts+comparison;
}
