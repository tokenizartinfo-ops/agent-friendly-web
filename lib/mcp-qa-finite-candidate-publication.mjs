import {verifyFiniteCandidatePreEntry} from '../scripts/verify-finite-pre-entry-evidence.mjs';
import {readFiniteQaBootstrapPublication} from './mcp-qa-finite-bootstrap-publication.mjs';
import {finiteData} from './mcp-finite-evidence.mjs';

const fail=()=>{throw Error('Finite QA candidate publication evidence unavailable');};

/** Read-only prerequisite, never a publication capability. The trusted caller
 * must retrieve pre-entry records independently from their primary APIs and
 * supply compiler-owned staging. No receipt can authorize a write or launch. */
export async function readFiniteQaCandidatePublication({evidence,staging,sourceRevision,sourceTree,
 workflowHash,expectedArchiveSha256,r2Credential,fetchImpl,now,signal,request,check}={}){
 try{
  if(typeof check!=='function'||typeof request!=='function'||typeof r2Credential!=='string'||!r2Credential)fail();
  check();
  if(staging?.sourceRevision!==sourceRevision||staging.sourceTree!==sourceTree||
     !(staging.files?.['qaLive/index.mjs'] instanceof Uint8Array))fail();
  // Retain only detached QA facts/bytes across awaits, never caller-mutable staging.
  const qa=finiteData(staging.modules?.qaLive);
  const retained={purpose:staging.purpose,sourceRevision,sourceTree,sourceCheck:staging.sourceCheck,
   completePackage:staging.completePackage,operationalReadiness:staging.operationalReadiness,
   modules:{qaLive:qa},files:{'qaLive/index.mjs':Buffer.from(staging.files['qaLive/index.mjs'])}};
  const preEntry=await verifyFiniteCandidatePreEntry({evidence,sourceRevision,sourceTree,workflowHash,
   expectedArchiveSha256,r2Credential,fetchImpl,now,signal,expectedQaLive:qa});
  check();if(signal?.aborted)fail();
  const publication=await readFiniteQaBootstrapPublication({staging:retained,request,check});
  check();if(signal?.aborted)fail();
  return Object.freeze({purpose:'afw.finite-qa-candidate-publication-evidence.v1',preEntry,publication,
   completePackage:false,authorizesEffects:false,operationalReadiness:false});
 }catch{fail();}
}
