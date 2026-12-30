import {createHash} from 'node:crypto';

// Only the private verifier can reproduce this run-bound comparison.
// Never spread the provider response or credential metadata into an artifact.
export function custodyArtifact(result) {
  const {purpose, status, failure, observedAt, sourceRevision, commentId, runId} = result;
  const limits={readOnly:true,scopeVerified:false,workflowCreateVerified:false,operationalReadiness:false,mayRetry:false};
  if (status === 'blocked') {
    return {purpose,status,failure,observedAt:null,sourceRevision,commentId,runId,
      tokenId:null,tokenStatus:null,notBefore:null,expiresAt:null,expectedTokenMatch:null,...limits,
      httpStatus:result.httpStatus??null,errorCodes:result.errorCodes??[],
      responseSchema:result.responseSchema??null,responseShape:result.responseShape??null};
  }
  if (status !== 'verified' || failure !== null || result.tokenStatus !== 'active' ||
      result.notBefore !== null || !/^[a-f0-9]{32}$/.test(result.tokenId) ||
      !/^[a-f0-9]{40}$/.test(sourceRevision) || ![commentId,runId].every(n=>/^[1-9]\d{0,15}$/.test(n)) ||
      !(Date.parse(result.expiresAt) > Date.parse(observedAt))) throw Error('QA identity unavailable');
  const proof = createHash('sha256').update(JSON.stringify([
    'afw.qa.identity-proof.v1', sourceRevision, String(commentId), String(runId), observedAt,
    result.tokenId, result.tokenStatus, Date.parse(result.expiresAt), result.notBefore
  ])).digest('hex');
  return {purpose, status, failure, observedAt, sourceRevision, commentId, runId, proof,
    ...limits};
}
