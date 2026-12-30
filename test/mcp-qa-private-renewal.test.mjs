// Synthetic inputs only.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {loadPrivateRenewal} from '../lib/mcp-qa-private-renewal.mjs';
const start='2030-01-01T00:00:00Z',verified='2030-01-01T00:02:00.000Z',metadata='2030-01-01T00:03:00.000Z',expiry='2030-01-02T00:00:00Z';
const id=x=>x.repeat(32);
const old={receipt:{purpose:'afw.finite-gha-custody-receipt.v1',accountId:id('1'),tokenKind:'account',tokenId:id('2'),scopeVerified:false,policyHash:'a'.repeat(64),permissionGroupIds:[id('a')],expiresAt:start,notBefore:null},profiles:[{endAt:Date.parse(start),reader:{id:id('3')},publisher:{id:id('4')}}]};
const r={purpose:'afw.private-qa-renewal.v1',accountId:id('1'),policyHash:old.receipt.policyHash,previousEnd:Date.parse(start),identityObservedAt:verified,metadataObservedAt:metadata,expiresAt:expiry,controller:id('5'),reader:id('6'),publisher:id('7'),identityEvidence:{runId:1,jobId:2,artifactId:3}};
const serialize=JSON.stringify;
// Test-only hash computation. Actual approval must have independent provenance.
const pin=s=>createHash('sha256').update('afw.private-qa-renewal.v1\0').update(s).digest('hex');
const raw=serialize(r),approved=pin(raw);
test('keeps previous evidence and leaves verification of effective scope pending',()=>{
 const initial=serialize(old),result=loadPrivateRenewal(raw,approved,old);
 assert.equal(serialize(old),initial);
 assert.equal(result.profiles[0],old.profiles[0]);
 assert.equal(result.profiles.length,2);
 assert.equal(result.profiles[1].startAt,Date.parse(metadata));
 assert.equal(result.profiles[1].endAt,Date.parse(expiry));
 assert.equal(result.profiles[1].reader.id,r.reader);
 assert.equal(result.profiles[1].publisher.id,r.publisher);
 assert.equal(result.receipt.tokenId,r.controller);
 assert.equal(result.receipt.scopeVerified,false);
 assert.equal(result.receipt.policyHash,old.receipt.policyHash);
 assert.equal(Object.isFrozen(result.profiles[1].reader),true);
});
function rejects(s,d=approved){assert.throws(()=>loadPrivateRenewal(s,d,old),/^Error: Private QA approval unavailable$/);}
test('missing data, missing commitment, role swap or deadline change',()=>{
 rejects('');rejects(raw,'');rejects(serialize({...r,reader:r.publisher,publisher:r.reader}));rejects(serialize({...r,expiresAt:expiry.replace('02T','03T')}));
});
test('malformed, reused, cross-scope or overlapping data even with matching test commitment',()=>{
 for(const diff of [{publisher:r.reader},{controller:r.reader},{reader:old.profiles[0].publisher.id},{controller:old.receipt.tokenId},{expiresAt:metadata},{metadataObservedAt:'bad'},{previousEnd:1},{identityEvidence:{runId:1}},{policyHash:'0'.repeat(64)},{accountId:id('0')},{unknown:true},{identityObservedAt:expiry}]){
  const s=serialize({...r,...diff});rejects(s,pin(s));
 }
 rejects(raw+' ',pin(raw+' '));
});
import {readFile} from 'node:fs/promises';
import {parse} from 'yaml';
import {privateExtension} from '../lib/mcp-qa-private-input.mjs';
import {privateQaCompiler,checkQaProjection} from '../scripts/qa-private-renewal-compiler.mjs';
test('a missing record grants nothing, an empty or unpinned record fails and is detached',()=>{
 const key='AFW_QA_PRIVATE_RENEWAL';
 assert.equal(Object.hasOwn(process.env,key),false);
 assert.equal(privateExtension([]),null);
 for(const record of ['',raw,raw+'|','|'+raw,raw+'|'+raw+'|'+raw]){
  process.env[key]=record;
  assert.throws(()=>privateExtension([]),/QA/);
  assert.equal(Object.hasOwn(process.env,key),false);
 }
});
test('public builds have no live approval and cannot carry the private loader',()=>{
 for(const role of ['probe','qaLive','canaryLive']){
  let load;
  privateQaCompiler(process.cwd(),role).setup({onLoad(_,handler){load=handler;}});
  assert.throws(()=>load({path:'unexpected.mjs'}));
  assert.doesNotThrow(()=>checkQaProjection(role,Buffer.from('synthetic')));
  assert.throws(()=>checkQaProjection(role,Buffer.from('AFW_QA_PRIVATE_RENEWAL')));
  assert.throws(()=>checkQaProjection(role,Buffer.from('afw.private-qa-renewal.v1')));
 }
 assert.throws(()=>privateQaCompiler(process.cwd(),'unexpected'));
});
test('approval is step-scoped, never given to PRs, installers or public artifacts',async()=>{
 const expected={'private-backup-package-input':3,'qa-closed-custody-observation':2,'qa-first-candidate-publisher':1,
  'finite-qa-bootstrap':2,'finite-finalizer':5,'finite-coupled-restore':1};
 for(const [name,count] of Object.entries(expected)){
  const w=parse(await readFile('.github/workflows/afw-'+name+'.yml','utf8'));
  assert.ok(Object.keys(w.on).every(k=>['issue_comment','workflow_dispatch'].includes(k)));
  assert.equal(w.env?.AFW_QA_PRIVATE_RENEWAL,undefined);
  let scopes=0;
  for(const job of Object.values(w.jobs)){
   assert.equal(job.env?.AFW_QA_PRIVATE_RENEWAL,undefined);
   for(const step of job.steps){
    if(!step.env?.AFW_QA_PRIVATE_RENEWAL)continue;
    assert.equal(job.environment,'afw-qa-cloud-closed-rollback');
    assert.equal(step.env.AFW_QA_PRIVATE_RENEWAL,"${{ format('{0}|{1}', secrets.AFW_QA_PRIVATE_RENEWAL, secrets.AFW_QA_PRIVATE_RENEWAL_V2) }}");
    assert.equal(step.uses,undefined);
    assert.doesNotMatch(step.run,/npm |printenv|github-script/);
    assert.match(step.run,/node (?:scripts\/|--input-type=module)/);
    if(step.run.includes('check-qa-private-renewal.mjs'))assert.deepEqual(Object.keys(step.env),['AFW_QA_PRIVATE_RENEWAL']);
    scopes++;
   }
  }
  assert.equal(scopes,count);
 }
});

import {loadPrivatePair} from '../lib/mcp-qa-private-renewal.mjs';
const successor={...r,previousEnd:Date.parse(expiry),identityObservedAt:'2030-01-02T00:00:01Z',
 metadataObservedAt:'2030-01-02T00:01:00Z',expiresAt:'2030-01-08T23:59:59Z',
 controller:id('8'),reader:id('9'),publisher:id('b'),identityEvidence:{runId:4,jobId:5,artifactId:6}};
const second=serialize(successor),pins=[approved,pin(second)];
test('keeps the previous observation distinct and exposes only the new controller',()=>{
 const out=loadPrivatePair(raw,second,pins,old);
 assert.deepEqual(Object.keys(out),['history','profile','controller']);
 assert.equal(out.history.endAt,out.profile.startAt-60000);
 assert.equal(out.history.reader.id,r.reader);
 assert.equal(out.profile.publisher.id,successor.publisher);
 assert.equal(out.controller,successor.controller);
 assert.ok(Object.isFrozen(out)&&Object.isFrozen(out.profile)&&Object.isFrozen(out.history));
 for(const value of [r.controller,r.accountId,r.policyHash,'identityEvidence'])assert.ok(!serialize(out).includes(value));
});
test('rejects missing, replayed, out of order, repinned but inconsistent or overly long successors',()=>{
 for(const args of [[raw,undefined,pins],[undefined,second,pins],[second,raw,pins],[raw,raw,pins],
   [raw,raw,[approved,approved]],[raw,second,[approved]],[raw,second+' ',pins]]){
  assert.throws(()=>loadPrivatePair(...args,old),/^Error: Private QA approval unavailable$/);
 }
 for(const diff of [{controller:old.receipt.tokenId},{publisher:old.receipt.tokenId},{reader:r.controller},
  {previousEnd:0},{identityObservedAt:metadata},{identityEvidence:{...successor.identityEvidence,runId:1}},
  {expiresAt:'2030-01-09T00:01:01Z'}]){
  const text=serialize({...successor,...diff});
  assert.throws(()=>loadPrivatePair(raw,text,[approved,pin(text)],old),/^Error: Private QA approval unavailable$/);
 }
});
