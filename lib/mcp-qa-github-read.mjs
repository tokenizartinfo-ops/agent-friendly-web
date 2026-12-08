import {finiteSeedWire} from './mcp-qa-finite-seed-wire.mjs';

export const QA_GITHUB_READ_BINDING='AFW_QA_GITHUB_READ_TOKEN';
const origin='https://api.github.com/repos/tokenizartinfo-ops/agent-friendly-web';
const historicRevision='b8fa99bdefcfebb0192cf9b638708596517fd080';
const historicVersion='32c5a81c-4d90-4de7-b4c6-604218c2b4d9';
const historicalCommand='/afw-qa-finite-prepare v1 '+historicRevision+' '+historicVersion;
const historicalDate='2026-12-07T21:56:08Z';
const fail=()=>{throw Error('Closed QA GitHub read unavailable');};

export function readQaGithubCredential(env){
 const token=env?.[QA_GITHUB_READ_BINDING];
 if(typeof token!=='string'||!/^github_pat_[A-Za-z0-9_]{20,256}$/.test(token))fail();
 return token;
}

export function qaGithubReadHeaders(credential){
 return {Authorization:'Bearer '+credential,Accept:'application/json','Cache-Control':'no-cache',
  'User-Agent':'Agent-Friendly-Web-QA/1','X-GitHub-Api-Version':'2022-11-28'};
}

/** Factual QA-only inspection of the GitHub permission surface. Never reads an
 * arbitrary path, logs provider payloads, or accepts an unverified fallback. */
export async function observeClosedQaGithubRead({env,sourceRevision,check,fetchImpl=fetch}){
 const token=readQaGithubCredential(env);
 const current=()=>{check();if(readQaGithubCredential(env)!==token)fail();};
 if(typeof sourceRevision!=='string'||!/^[a-f0-9]{40}$/.test(sourceRevision)||typeof fetchImpl!=='function')fail();
 const signal=new AbortController().signal;
 const wire=finiteSeedWire({fetchImpl,now:Date.now,signal,credential:token,origin,check:current,requests:3,limit:98304,duration:4000});
 const read=async path=>(await wire.request(path)).value;
 try{
  const [comment,main,actions]=await Promise.all([
   read('/issues/comments/7497368560'),
   read('/git/ref/heads/main'),
   read('/actions/runs/47925627608')
  ]);
  current();
  if(comment.id!==7497368560||comment.user?.id!==290715446||comment.user?.login!=='tokenizartinfo-ops'||
     comment.user?.type!=='User'||comment.author_association!=='OWNER'||comment.issue_url!==origin+'/issues/497'||
     comment.body!==historicalCommand||comment.created_at!==historicalDate||comment.updated_at!==historicalDate||
     main.ref!=='refs/heads/main'||main.object?.type!=='commit'||main.object?.sha!==sourceRevision||
     actions.id!==47925627608||actions.head_sha!==historicRevision||actions.run_attempt!==1||actions.event!=='issue_comment'||
     actions.status!=='completed'||actions.conclusion!=='success'||actions.repository?.id!==1347578006||
     actions.repository?.full_name!=='tokenizartinfo-ops/agent-friendly-web')fail();
  return Object.freeze({verified:true,commentStatus:200,mainStatus:200,actionsStatus:200});
 }catch{fail();}finally{wire.close();}
}
