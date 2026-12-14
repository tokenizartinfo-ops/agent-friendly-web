// Only locally issued classifications survive. Never serialize a caught value.
const phases=new WeakMap();
const allowed=new Set([
 'compiler','credential','primary','github_records','github_artifact','cloudflare_records',
 'receipt_match','candidate_archive','custody_witness','compiled_descriptor','controller',
]);
export function publicationFailure(stage,cause){
 const error=Error('QA candidate publication blocked');
 phases.set(error,phases.get(cause)??(allowed.has(stage)?stage:'entry'));
 return error;
}
export function publicationFailureReceipt(error){
 return Object.freeze({purpose:'afw.qa-candidate-publication-entry.v1',status:'blocked',
  stage:phases.get(error)??'entry',authorizesEffects:false,operationalReadiness:false,mayRetry:false});
}
