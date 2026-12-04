import {bootstrapCanonical} from './mcp-qa-finite-bootstrap-record.mjs';
import {readFiniteCandidateSeedOriginPrimary} from './mcp-qa-finite-candidate-seed-lineage.mjs';
import {readFiniteCandidatePreEntryPrimary} from './mcp-qa-finite-pre-entry-primary.mjs';
import {verifyFinitePreEntryEvidence} from '../scripts/verify-finite-pre-entry-evidence.mjs';
import {readFiniteR2CandidateSeedLayout} from './mcp-qa-finite-package.mjs';
import {finiteQaPointer,readFiniteQaCandidateSeedPublication} from './mcp-qa-finite-publication.mjs';

const QA_PATH='/accounts/85d0d5dadac3341a564f22ce885e9eec/workers/scripts/agent-friendly-web-independent-closure-qa/deployments?per_page=1';
const fail=()=>{throw Error('Finite QA candidate seed source unavailable');};

/** Fixed GET-only source producer. No DTO replaces GitHub, R2 or provider observations. */
export async function readFiniteCandidateSeedSource({admission,get,request,check,now,signal,fetchImpl,githubToken,credential,r2Credential}){
 const pointer=finiteQaPointer(await request(QA_PATH));
 check();
 const sourceRevision=admission.sourceRevision;
 const origin=await readFiniteCandidateSeedOriginPrimary({get,qaVersionId:pointer.versionId,sourceRevision,now});
 check();
 const {record,primary}=origin;
 if(primary.jobCompletedAt>admission.createdAt||record.qaLive.deploymentId!==pointer.deploymentId)fail();
 const evidence=await readFiniteCandidatePreEntryPrimary({
  sourceRevision,draftRunId:record.draftRunId,custodyRunId:record.custodyRunId,
  githubToken,credential,fetchImpl,now,signal,check,
 });
 check();
 const matched=verifyFinitePreEntryEvidence(evidence);
 if(matched.releaseZipSha256!==record.releaseZipSha256||matched.sourceTree!==record.sourceTree||
    evidence.draft.preEntry.qaCandidateModuleSha256!==record.qaLive.module.sha256)fail();
 const archive=await readFiniteR2CandidateSeedLayout({
  sourceRevision,sourceTree:record.sourceTree,workflowHash:record.candidateEvidence.buildWorkflowHash,
  expectedArchiveSha256:record.releaseZipSha256,credential:r2Credential,fetchImpl,now,signal,
  expectedQaLive:{provenance:{kind:'compiled-source.v1',sourceRevision,sourceTree:record.sourceTree},
   module:record.qaLive.module,publicStatic:record.qaLive.publicStatic},
 });
 check();
 if(bootstrapCanonical({...matched,archiveBytes:archive.archiveBytes,buildWorkflowHash:archive.buildWorkflowHash})!==
    bootstrapCanonical(record.candidateEvidence))fail();
 const qaPublication=await readFiniteQaCandidateSeedPublication({manifest:archive.manifest,request,check});
 check();
 if(qaPublication.qaLive.versionId!==pointer.versionId||qaPublication.qaLive.deploymentId!==pointer.deploymentId)fail();
 return {candidateSeedOrigin:origin.wire,manifest:archive.manifest,qaPublication};
}
