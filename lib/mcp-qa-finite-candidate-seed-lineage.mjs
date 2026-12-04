import {verifyFiniteSeedWorkflow} from './mcp-qa-finite-seed-primary.mjs';
import {
 BOOTSTRAP, bootstrapHex, bootstrapUuid, decodeFiniteQaBootstrap,
} from './mcp-qa-finite-bootstrap-record.mjs';
import {readFiniteQaBootstrapPrimary} from './mcp-qa-finite-bootstrap-primary.mjs';
import {
 decodeFiniteQaCandidateSeedOrigin, encodeFiniteQaCandidateSeedOrigin,
} from './mcp-qa-finite-candidate-seed-origin.mjs';
import {finiteCandidateSeedClaimRef} from './mcp-qa-finite-seed.mjs';

const fail=()=>{throw Error('Finite QA candidate seed lineage unavailable');};

export async function readFiniteCandidateSeedOriginPrimary({get,qaVersionId,sourceRevision,now}){
 if(!bootstrapUuid(qaVersionId)||!bootstrapHex(sourceRevision,40))fail();
 const tagName='afw-finite-bootstrap/'+qaVersionId;
 const refName='refs/tags/'+tagName;
 const ref=await get('/git/ref/tags/'+tagName),tagSha=ref?.object?.sha;
 if(ref?.ref!==refName||ref.object?.type!=='tag'||!bootstrapHex(tagSha,40))fail();
 const tag=await get('/git/tags/'+tagSha);
 if(tag?.sha!==tagSha||tag.tag!=='afw-finite-bootstrap-'+qaVersionId||
    tag.object?.type!=='commit'||tag.object.sha!==sourceRevision)fail();
 const {record}=decodeFiniteQaBootstrap(tag.message);
 if(record.sourceRevision!==sourceRevision||record.qaLive.versionId!==qaVersionId||record.commandVersion!==2||
    record.repository!==BOOTSTRAP.repository)fail();
 const primary=await readFiniteQaBootstrapPrimary({get,record,phase:'reader',now,
  expected:{workflowHash:record.workflowHash,cliHash:record.cliHash}});
 const after=await get('/git/ref/tags/'+tagName);
 if(after?.ref!==refName||after.object?.type!=='tag'||after.object.sha!==tagSha)fail();
 return {record,primary,wire:encodeFiniteQaCandidateSeedOrigin({bootstrap:tag.message,tagSha})};
}

export async function qualifyFiniteCandidateSeedLineage({get,seed,now,primary}){
 const {origin}=decodeFiniteQaCandidateSeedOrigin(seed.candidateSeedOrigin);
 const claimRef=finiteCandidateSeedClaimRef(seed.intentId);
 const [claim,bootstrap]=await Promise.all([
  get('/git/ref/'+claimRef.slice(5)),

  readFiniteCandidateSeedOriginPrimary({get,qaVersionId:seed.qaPublication.qaLive.versionId,
   sourceRevision:seed.sourceRevision,now}),
  verifyFiniteSeedWorkflow({get,seed}),
 ]);
 if(claim?.ref!==claimRef||claim.object?.type!=='commit'||claim.object.sha!==seed.sourceRevision||
    bootstrap.wire!==seed.candidateSeedOrigin||bootstrap.primary.jobCompletedAt>primary.T0)fail();
 return Object.freeze({sourceTree:origin.record.sourceTree,bootstrapTagSha:origin.tagSha,
  bootstrapRecordHash:origin.recordHash,releaseZipSha256:origin.record.releaseZipSha256});
}
