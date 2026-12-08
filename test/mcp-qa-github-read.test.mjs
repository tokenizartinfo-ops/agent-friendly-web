import test from 'node:test';
import assert from 'node:assert/strict';
import * as transport from '../lib/mcp-qa-github-read.mjs';

const base='https://api.github.com/repos/tokenizartinfo-ops/agent-friendly-web';
const revision='a'.repeat(40);
const credential='github_pat_SYNTHETIC_AF_0123456789';
const historicalRevision='b8fa99bdefcfebb0192cf9b638708596517fd080';
const historicalVersion='32c5a81c-4d90-4de7-b4c6-604218c2b4d9';

function fixture(fault){
 const issued='2026-12-07T21:56:08Z';
 const comment={id:7497368560,user:{id:290715446,login:'tokenizartinfo-ops',type:'User'},author_association:'OWNER',
  issue_url:base+'/issues/497',body:'/afw-qa-finite-prepare v1 '+historicalRevision+' '+historicalVersion,
  created_at:issued,updated_at:fault==='edited'?'2026-12-07T21:56:09Z':issued};
 const rows=new Map([
  [base+'/issues/comments/7497368560',comment],
  [base+'/git/ref/heads/main',{ref:'refs/heads/main',object:{type:'commit',sha:fault==='ref'?'0'.repeat(40):revision}}],
  [base+'/actions/runs/47925627608',{id:47925627608,head_sha:historicalRevision,run_attempt:1,event:'issue_comment',
   status:'completed',conclusion:'success',repository:{id:1347578006,full_name:'tokenizartinfo-ops/agent-friendly-web'}}]
 ]);
 const env={AFW_QA_GITHUB_READ_TOKEN:credential},calls=[];
 const fetchImpl=async(url,init)=>{
  calls.push(url);
  assert.equal(init.method,'GET');
  assert.equal(init.redirect,'manual');
  assert.equal(init.headers.Authorization,'Bearer '+credential);
  assert.equal(init.headers['User-Agent'],'Agent-Friendly-Web-QA/1');
  assert(rows.has(url));
  if(fault==='forbidden'&&url.endsWith('/7497368560'))return new Response('SYN private error', {status:403});
  if(fault==='redirect'&&url.endsWith('/7497368560'))return Response.redirect('https://example.invalid/');
  if(fault==='drift')env.AFW_QA_GITHUB_READ_TOKEN='github_pat_SYNTHETIC_DRIFT_0123456789';
  return Response.json(rows.get(url),{headers:{Date:new Date().toUTCString(),'X-RateLimit-Remaining':'500'}});
 };
 return {env,calls,options:{env,sourceRevision:revision,check(){},fetchImpl}};
}

test('closed QA verifies the exact GitHub comment, source and Actions run through its own read token',async()=>{
 const f=fixture();
 assert.deepEqual(await transport.observeClosedQaGithubRead(f.options),
  {verified:true,commentStatus:200,mainStatus:200,actionsStatus:200});
 assert.equal(f.calls.length,3);
});

test('closed QA denies a blocked or changed read without fallback or disclosure',async()=>{
 for(const fault of ['forbidden','redirect','edited','ref','drift']){
  const f=fixture(fault);
  await assert.rejects(()=>transport.observeClosedQaGithubRead(f.options),/^Error: Closed QA GitHub read unavailable$/);
  assert(f.calls.length<=3);
 }
 const f=fixture();
 f.env.AFW_QA_GITHUB_READ_TOKEN='not-a-github-reader';
 await assert.rejects(()=>transport.observeClosedQaGithubRead(f.options),/^Error: Closed QA GitHub read unavailable$/);
 assert.deepEqual(f.calls,[]);
});
