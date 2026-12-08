import test from 'node:test';
import assert from 'node:assert/strict';
import {qaCandidateUploadProjection,qaCandidateProjectionBlocker} from '../lib/mcp-qa-first-publisher-profile.mjs';
import {firstQaPublisherBaselines} from './fixtures/first-qa-publisher.mjs';
import {createHash} from 'node:crypto';
function fixture(){const f=firstQaPublisherBaselines(),baselines=Object.fromEntries(['qa','canary','operator'].map(role=>{const p=f.pins[role==='qa'?'qaClosed':role];return[role,{name:p.name,metadata:structuredClone(f.versions[p.id])}];})),bytes=Buffer.from('export default{};');return{baselines,bytes,descriptor:{module:{name:'index.mjs',sha256:createHash('sha256').update(bytes).digest('hex')}},intentId:'e'.repeat(64),message:'synthetic',custodyVersionId:'cccccccc-cccc-4ccc-8ccc-cccccccccccc'};}
test('publisher projection inherits only own QA secrets and contains no allocations or migrations',()=>{
 const x=fixture(),body=qaCandidateUploadProjection(x),inherited=body.bindings.filter(b=>b.type==='inherit');
 assert.deepEqual(inherited.map(b=>b.name).sort(),['AFW_MCP_CLOSURE_PUBLISH_TOKEN','AFW_MCP_CLOSURE_READ_TOKEN','AFW_QA_GITHUB_READ_TOKEN']);
 assert.ok(inherited.every(b=>b.version_id===x.custodyVersionId));
 assert.equal('migrations'in body,false);assert.equal('routes'in body,false);assert.equal(JSON.stringify(body).includes('secret_text'),false);
});
for(const name of ['AFW_FINITE_DOSSIER_REVIEW_RECEIVER','AFW_QA_DB','AFW_FINITE_OWNER_OAUTH_KV'])test('publisher projection requires existing baseline resource '+name,()=>{
 const x=fixture();for(const b of Object.values(x.baselines))b.metadata.bindings=b.metadata.bindings.filter(v=>v.name!==name);
 try{qaCandidateUploadProjection(x);assert.fail('must deny');}catch(e){assert.equal(qaCandidateProjectionBlocker(e)?.binding,name);}
});
test('publisher projection cannot silently drop optional baseline configuration or introduce a new native class',()=>{
 for(const change of [x=>x.baselines.qa.metadata.limits={cpu_ms:10},x=>x.baselines.qa.metadata.exports.Extra={type:'durable-object',storage:'sqlite'}]){const x=fixture();change(x);assert.throws(()=>qaCandidateUploadProjection(x));}
});

test('publisher projection requires the distinct custody witness for all three secret bindings',()=>{
 const x=fixture(),{custodyVersionId,...without}=x;
 assert.throws(()=>qaCandidateUploadProjection(without));
 assert.throws(()=>qaCandidateUploadProjection({...x,custodyVersionId:x.baselines.qa.metadata.id}));
 assert.equal(qaCandidateUploadProjection({...without,custodyVersionId}).bindings.filter(b=>b.version_id===custodyVersionId).length,3);
});
