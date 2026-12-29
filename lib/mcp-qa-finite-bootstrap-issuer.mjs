import {encodeFiniteQaCandidateSeedOrigin} from './mcp-qa-finite-candidate-seed-origin.mjs';
import process from 'node:process';
import {setTimeout as delay} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';
import {compileFiniteNativeStaging} from '../scripts/build-finite-native-package.mjs';
import {readFiniteCandidatePreEntryPrimary} from './mcp-qa-finite-pre-entry-primary.mjs';
import {verifyFiniteCandidatePreEntry} from '../scripts/verify-finite-pre-entry-evidence.mjs';
import {assertQaBootstrapAdmission} from './mcp-qa-finite-bootstrap-admission.mjs';
import {finiteGhaCustody,verifyFiniteGhaCustody} from './mcp-qa-finite-custody.mjs';
import {finiteSeedWire} from './mcp-qa-finite-seed-wire.mjs';
import {readFiniteQaBootstrapPublication} from './mcp-qa-finite-bootstrap-publication.mjs';
import {readFiniteQaBootstrapPrimary} from './mcp-qa-finite-bootstrap-primary.mjs';
import {BOOTSTRAP,bootstrapFields,bootstrapCanonical,bootstrapHex,encodeFiniteQaBootstrap,decodeFiniteQaBootstrap,finiteQaBootstrapClaimRef} from './mcp-qa-finite-bootstrap-record.mjs';
const fail=()=>{throw Error('Finite QA bootstrap issuer unavailable');};
// Only the issuer can attach a stage. Never log provider messages, URLs or payloads.
const stages=new WeakMap();
export function qaBootstrapFailureStage(error){return stages.get(error)??'entry';}
let attempted=false,spent=false;
/** Only original dedicated CLI. Process cap is not a durable cross-launch lock.
 * Unknown ACK/conflict never refunds or resends; no CF mutation capability.
 * Git ref nonmutation against other repository writers is NOT established. */
export async function issueFiniteQaBootstrap(options){
 let gh,cf,stage='admission';
 try{
  const v2=options?.admission?.commandVersion===2;
  bootstrapFields(options,['admission','githubToken','credential','signal',...v2?['r2Credential']:[]]);
  for(const k of Object.keys(options)){const d=Object.getOwnPropertyDescriptor(options,k);if(!d?.enumerable||!Object.hasOwn(d,'value'))fail();}
  const {admission:a,githubToken,credential,signal,r2Credential}=options;assertQaBootstrapAdmission(a);
  if(attempted||spent||!(signal instanceof AbortSignal))fail();attempted=true;
  const pid=process.pid,marker=process.env.AFW_FINITE_BOOTSTRAP_ORIGINAL_PID,fetcher=globalThis.fetch;
  const expectedEnv={GITHUB_JOB:'publish',GITHUB_ACTION:'finite_bootstrap_once',GITHUB_RUN_ID:String(a.runId),GITHUB_RUN_ATTEMPT:'1',GITHUB_SHA:a.sourceRevision,GITHUB_REPOSITORY:BOOTSTRAP.repository,GITHUB_REPOSITORY_ID:String(BOOTSTRAP.repositoryId),GITHUB_REF:'refs/heads/main',GITHUB_EVENT_NAME:'issue_comment'};
  const check=()=>{assertQaBootstrapAdmission(a);if(signal.aborted||process.pid!==pid||marker!==String(pid)||process.env.AFW_FINITE_BOOTSTRAP_ORIGINAL_PID!==marker||globalThis.fetch!==fetcher||Object.entries(expectedEnv).some(([k,v])=>process.env[k]!==v))fail();};
  check();
  stage='compile';
  const staging=await compileFiniteNativeStaging({cwd:fileURLToPath(new URL('..',import.meta.url)),sourceRevision:a.sourceRevision});check();
  const expected=staging.bootstrapSource;
  if(expected?.sourceRevision!==a.sourceRevision||expected.sourceTree!==staging.sourceTree)fail();
  gh=finiteSeedWire({fetchImpl:fetcher,now:Date.now,signal,credential:githubToken,origin:'https://api.github.com/repos/'+BOOTSTRAP.repository,check,duration:300000,limit:2097152,requests:48});
  const get=async p=>{const r=await gh.request(p);check();return r.value;};
  const base={purpose:v2?'afw.finite-qa-bootstrap.v2':'afw.finite-qa-bootstrap.v1',...v2?{commandVersion:2,releaseZipSha256:a.releaseZipSha256,draftRunId:a.draftRunId,custodyRunId:a.custodyRunId}:{},repository:BOOTSTRAP.repository,repositoryId:BOOTSTRAP.repositoryId,sourceRevision:a.sourceRevision,sourceTree:staging.sourceTree,sourceCheck:staging.sourceCheck,workflowHash:expected.workflowHash,cliHash:expected.cliHash,commandId:a.commandId,runId:a.runId,attempt:1,workflowPath:BOOTSTRAP.workflowPath,job:BOOTSTRAP.job,step:BOOTSTRAP.step,P0:a.P0,Pend:a.Pend};
  stage='initial_primary';
  const initial=await readFiniteQaBootstrapPrimary({get,record:base,phase:'issuer',now:Date.now,expected});check();
  cf=finiteSeedWire({fetchImpl:fetcher,now:Date.now,signal,credential,origin:'https://api.cloudflare.com/client/v4',check,duration:300000,limit:8388608,requests:4});
  stage='custody';
  await verifyFiniteGhaCustody({custody:finiteGhaCustody(),request:p=>cf.request(p),check,now:Date.now,R1:a.Pend});check();
  let candidateEvidence,claimed=false;
  if(v2){
   stage='candidate_primary';
   const evidence=await readFiniteCandidatePreEntryPrimary({sourceRevision:a.sourceRevision,draftRunId:a.draftRunId,
    custodyRunId:a.custodyRunId,githubToken,credential,fetchImpl:fetcher,now:Date.now,signal,check});check();
   stage='candidate_archive';
   candidateEvidence=await verifyFiniteCandidatePreEntry({evidence,r2Credential,sourceRevision:a.sourceRevision,
    sourceTree:staging.sourceTree,workflowHash:staging.buildWorkflowHash,expectedArchiveSha256:a.releaseZipSha256,
    expectedQaLive:staging.modules.qaLive,fetchImpl:fetcher,now:Date.now,signal});check();
   if(Date.parse(candidateEvidence.restoredAt)>a.P0)fail();
  }
  stage='qa_publication';
  const publication=await readFiniteQaBootstrapPublication({staging,request:p=>cf.request(p),check});check();
  const record={...base,...initial,...publication,...v2?{candidateEvidence}:{}};
  if(v2){
   if(spent)fail();spent=true;
   stage='claim';
   const ref=finiteQaBootstrapClaimRef(record),claim=await gh.request('/git/refs',{method:'POST',body:{ref,sha:a.sourceRevision}});check();
   if(claim.status!==201||claim.value.ref!==ref||claim.value.object?.type!=='commit'||claim.value.object.sha!==a.sourceRevision)fail();
   claimed=true;
  }
  stage='claimed_primary';
  const before=await readFiniteQaBootstrapPrimary({get,record,phase:'issuer',now:Date.now,expected});check();if(bootstrapCanonical(before)!==bootstrapCanonical(initial))fail();
  stage='encode';
  const message=encodeFiniteQaBootstrap(record),id=record.qaLive.versionId,ref='refs/tags/afw-finite-bootstrap/'+id,refPath='/git/ref/tags/afw-finite-bootstrap/'+id,tagName='afw-finite-bootstrap-'+id;
  stage='absence';
  const absent=await gh.request(refPath,{allow404:true});check();if(absent.status!==404||spent&&!claimed)fail();
  // Cap spent BEFORE either mutation. Never retry POST after uncertain ACK.
  spent=true;
  stage='write_tag';
  const tag=await gh.request('/git/tags',{method:'POST',body:{tag:tagName,message,object:a.sourceRevision,type:'commit'}});check();
  if(tag.status!==201||!bootstrapHex(tag.value.sha,40)||tag.value.tag!==tagName||tag.value.object?.type!=='commit'||tag.value.object.sha!==a.sourceRevision||tag.value.message!==message)fail();
  stage='check_main';
  const main=await get('/git/ref/heads/main');check();if(main.ref!=='refs/heads/main'||main.object?.type!=='commit'||main.object.sha!==a.sourceRevision)fail();
  stage='write_reference';
  const created=await gh.request('/git/refs',{method:'POST',body:{ref,sha:tag.value.sha}});check();
  if(created.status!==201||created.value.ref!==ref||created.value.object?.type!=='tag'||created.value.object.sha!==tag.value.sha)fail();
  // Both writes have exact acknowledgements. A just-created object can still
  // return 404. Allow only one extra GET across the pair, within the original
  // wall and monotonic fences. All other responses remain terminal.
  let spareRead=true;
  const observeCreated=async path=>{
   const result=await gh.request(path,{allow404:true});check();
   if(result.status===200)return result.value;
   if(result.status!==404||!spareRead||Date.now()+5500>=a.Pend)fail();
   spareRead=false;
   await delay(500,undefined,{signal});check();
   if(Date.now()+5000>=a.Pend)fail();
   return get(path);
  };
  stage='read_reference';
  const readRef=await observeCreated(refPath);
  stage='check_reference';
  if(readRef.ref!==ref||readRef.object?.type!=='tag'||readRef.object.sha!==tag.value.sha)fail();
  stage='read_tag';
  const readTag=await observeCreated('/git/tags/'+tag.value.sha);
  stage='check_tag';
  if(readTag.sha!==tag.value.sha||readTag.tag!==tagName||readTag.object?.type!=='commit'||readTag.object.sha!==a.sourceRevision||readTag.message!==message)fail();
  stage='final_primary';
  const final=await readFiniteQaBootstrapPrimary({get,record,phase:'issuer',now:Date.now,expected});check();if(bootstrapCanonical(final)!==bootstrapCanonical(initial))fail();
  stage='decode';
  const {recordHash}=decodeFiniteQaBootstrap(message);
  return Object.freeze({status:'qa_bootstrap_created',recordHash,tagSha:tag.value.sha,...v2?{candidateSeedOrigin:encodeFiniteQaCandidateSeedOrigin({bootstrap:readTag.message,tagSha:readTag.sha})}:{},qaPublicationBridgeVerified:false,qaCodeProvenanceVerified:false,sourceIdentityVerified:false,scopeVerified:false,authorizesEffects:false,operationalReadiness:false,completePackage:false,repositoryWriterTrustAssumed:true,historicalRefNonmutationVerified:false,mayRetry:false});
 }catch{
  const error=Error('Finite QA bootstrap issuer unavailable');
  stages.set(error,stage);
  throw error;
 }finally{gh?.close();cf?.close();}
}
