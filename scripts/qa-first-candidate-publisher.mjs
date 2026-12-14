import {publicationFailure,publicationFailureReceipt} from '../lib/mcp-qa-publication-diagnostic.mjs';
import process from 'node:process';
import {readFile,writeFile,stat} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {validateQaCandidatePublicationCommand,assertQaCandidatePublicationAdmission} from '../lib/mcp-qa-cloud-lifecycle-admission.mjs';
import {prepareQaCandidatePublication} from '../lib/mcp-qa-first-publisher-preparation.mjs';
import {runQaCandidatePublication} from '../lib/mcp-qa-cloud-clone.mjs';
const fail=()=>{throw Error('QA candidate publication entry unavailable');};
/** Fixed source entry. Credentials are captured then removed before any compiler child. */
export async function runQaFirstCandidatePublisherCli({prepareOnly=false}={}){
 const e=process.env,credential=e.AFW_QA_CLOSED_TOKEN,githubCredential=e.GITHUB_TOKEN,r2Credential=e.AFW_R2_CANDIDATE_READ_URL;
 delete e.AFW_QA_CLOSED_TOKEN;delete e.GITHUB_TOKEN;delete e.AFW_R2_CANDIDATE_READ_URL;
 if(typeof prepareOnly!=='boolean'||e.GITHUB_JOB!=='publish'||e.GITHUB_ACTION!=='first_qa_candidate_once')fail();
 const info=await stat(e.GITHUB_EVENT_PATH);if(!info.isFile()||info.size>262144)fail();
 const raw=await readFile(e.GITHUB_EVENT_PATH,'utf8');if(Buffer.byteLength(raw)>262144)fail();
 const event=JSON.parse(raw),now=Date.now,fetchImpl=globalThis.fetch;
 const context={repository:e.GITHUB_REPOSITORY,repositoryId:e.GITHUB_REPOSITORY_ID,ref:e.GITHUB_REF,eventName:e.GITHUB_EVENT_NAME,runId:e.GITHUB_RUN_ID,runAttempt:e.GITHUB_RUN_ATTEMPT,sourceRevision:e.GITHUB_SHA};
 const admission=validateQaCandidatePublicationCommand({event,context,now});
 const signal=AbortSignal.timeout(Math.max(1,admission.expiresAt-now()));
 const prepared=await prepareQaCandidatePublication({admission,githubToken:githubCredential,credential,r2Credential,fetchImpl,now,signal});
 assertQaCandidatePublicationAdmission(admission);
 try{
  const result=await runQaCandidatePublication({admission,credential,githubCredential,fetchImpl,now,prepared,prepareOnly});
  assertQaCandidatePublicationAdmission(admission,'cleanup');
  return result;
 }catch(error){throw publicationFailure('controller',error);}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  if(process.argv.length>3||process.argv.length===3&&process.argv[2]!=='--prepare')fail();
  const r=await runQaFirstCandidatePublisherCli({prepareOnly:process.argv[2]==='--prepare'}),text=JSON.stringify(r)+'\n';
  if(Buffer.byteLength(text)>32768)fail();
  await writeFile('afw-qa-first-candidate-publication-result.json',text,{flag:'wx',mode:0o600});
  console.log(text.trim());if(!['verified','prepared'].includes(r.status))process.exitCode=1;
 }catch(error){
  const r=publicationFailureReceipt(error);
  try{await writeFile('afw-qa-first-candidate-publication-entry-failure.json',JSON.stringify(r)+'\n',{flag:'wx',mode:0o600});}catch{/* Preserve existing receipt. */}
  console.error('QA candidate publication blocked; no automatic retry',r.stage);process.exitCode=1;
 }
}
