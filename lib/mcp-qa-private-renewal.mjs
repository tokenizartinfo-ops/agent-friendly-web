// The approved digest is pinned in a separate source module. Never log input.
import {createHash} from 'node:crypto';
const fail=()=>{throw new Error('Private QA approval unavailable');};
const id=x=>typeof x==='string'&&/^[0-9a-f]{32}$/.test(x);
const digest=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
const obj=(v,keys)=>{
 if(!v||Object.getPrototypeOf(v)!==Object.prototype||
    Object.keys(v).length!==keys.split(' ').length||!keys.split(' ').every(k=>Object.hasOwn(v,k)))fail();
};
function iso(s){
 if(typeof s!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(s))fail();
 const ms=Date.parse(s);
 if(!Number.isSafeInteger(ms)||ms<0||new Date(ms).toISOString()!==(s.length===20?s.slice(0,-1)+'.000Z':s))fail();
 return ms;
}
export function loadPrivateRenewal(text,expectedDigest,baseline){
 try{
  if(typeof text!=='string'||text.length>4096||!digest(expectedDigest)||
    createHash('sha256').update('afw.private-qa-renewal.v1\0').update(text).digest('hex')!==expectedDigest)fail();
  const r=JSON.parse(text);
  if(JSON.stringify(r)!==text)fail();
  obj(r,'purpose accountId policyHash previousEnd identityObservedAt metadataObservedAt expiresAt controller reader publisher identityEvidence');
  const {receipt,profiles}=baseline;
  if(r.purpose!=='afw.private-qa-renewal.v1'||!id(r.accountId)||r.accountId!==receipt.accountId||
     receipt.purpose!=='afw.finite-gha-custody-receipt.v1'||receipt.tokenKind!=='account'||
     receipt.scopeVerified!==false||receipt.notBefore!==null||!digest(r.policyHash)||
     r.policyHash!==receipt.policyHash||!Array.isArray(profiles)||!profiles.length||
     r.previousEnd!==profiles.at(-1).endAt||r.previousEnd!==iso(receipt.expiresAt))fail();
  const startAt=iso(r.metadataObservedAt),verifiedAt=iso(r.identityObservedAt),endAt=iso(r.expiresAt);
  if(verifiedAt<r.previousEnd||verifiedAt>startAt||startAt>=endAt)fail();
  const ids=[r.controller,r.reader,r.publisher];
  const used=new Set([receipt.tokenId,...profiles.flatMap(x=>[x.reader.id,x.publisher.id])]);
  if(!ids.every(id)||new Set(ids).size!==3||ids.some(i=>used.has(i)))fail();
  obj(r.identityEvidence,'runId jobId artifactId');
  if(!Object.values(r.identityEvidence).every(n=>Number.isSafeInteger(n)&&n>0))fail();
  const role=id=>Object.freeze({id,expiresAt:endAt});
  const active=Object.freeze({startAt,endAt,reader:role(r.reader),publisher:role(r.publisher)});
  const renewed=Object.freeze({...receipt,permissionGroupIds:Object.freeze([...receipt.permissionGroupIds]),
   tokenId:r.controller,metadataObservedAt:r.metadataObservedAt,identityObservedAt:r.identityObservedAt,
   expiresAt:r.expiresAt,identityEvidence:Object.freeze(r.identityEvidence)});
  return Object.freeze({receipt:renewed,profiles:Object.freeze([...profiles,active])});
 }catch{fail();}
}

// Approvals remain independently pinned. A prior record can validate past
// observations only, and cannot select the controller for a new operation.
export function loadPrivatePair(prior,current,pins,baseline){
 try{
  if(!Array.isArray(pins)||pins.length!==2||pins[0]===pins[1])fail();
  const first=loadPrivateRenewal(prior,pins[0],baseline);
  const next=loadPrivateRenewal(current,pins[1],first);
  const history=first.profiles.at(-1),profile=next.profiles.at(-1);
  if([profile.reader.id,profile.publisher.id,next.receipt.tokenId].includes(baseline.receipt.tokenId)||
     profile.endAt-profile.startAt>7*86400000||
     ['runId','jobId','artifactId'].some(key=>next.receipt.identityEvidence[key]===first.receipt.identityEvidence[key]))fail();
  return Object.freeze({history,profile,controller:next.receipt.tokenId});
 }catch{fail();}
}
