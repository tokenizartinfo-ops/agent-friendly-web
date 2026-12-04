/** Both lanes use the same original owner command and intent domain. */
export function finiteConfirmationLane(body,sourceRevision){
 const original='/afw-qa-finite-confirmation v1 '+sourceRevision;
 if(body===original)return 'release';
 if(body===original+' qa-candidate')return 'qa-candidate';
 return null;
}

export function matchesFiniteConfirmationComment(comment,sourceRevision){
 const lane=finiteConfirmationLane(comment?.body,sourceRevision);
 return lane==='release'||lane==='qa-candidate'&&comment.updated_at===comment.created_at;
}
