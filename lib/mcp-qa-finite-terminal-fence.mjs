import {initialHash as hash,initialCanonical as canonical} from './mcp-qa-finite-initial-material-records.mjs';
import {issuerUuid} from './mcp-qa-finite-preparation-issuer-records.mjs';

// Only for the cleanup reader, after strict journal decoding. This check
// cannot authorize an open, acknowledge an unknown write or mint a receipt.
export function requireFiniteCloseOnlyFence(issuer,row){
 const {reservation:r,freeze,operations:ops}=issuer;
 const {send,ack}=ops.close_fence;
 if(Object.entries(ops).some(([op,v])=>op!=='close_fence'&&(v.send||v.ack)))fail();
 verifyTerminal(r,freeze,send,ack,row);
}

const fail=()=>{throw Error('Unverified terminal issuer barrier');};

// Called only after exact namespace and canonical record checks. A send
// without ACK is not consent. Never pass this journal to a live issuer.
export function requireInterruptedAuthorizationFence({reservation:r,freeze,send,ack,open,opened,authorization},row){
 verifyTerminal(r,freeze,send,ack,row);
 const i=r.identity;
 for(const [record,operation] of [[open,'open_fence'],[authorization,'authorization']]){
  if(!record||record.operation!==operation||record.identityHash!==i.identityHash||
     record.reservationHash!==r.recordHash||record.requestId!==null||
     record.requestHash!==hash('afw.finite-owner-issuer-request.v1',{identityHash:i.identityHash,operation})||
     record.deadline>i.C0)fail();
 }
 if(!opened||open.issuedAt<r.issuedAt||opened.sendHash!==open.recordHash||opened.outcome!=='applied'||
    opened.observedAt<open.issuedAt||opened.observedAt>=open.deadline||authorization.issuedAt<opened.observedAt||
    authorization.deadline>freeze.frozenAt||
    opened.rowHash!==hash('afw.finite-preparation-issuer-row.v1',{...row,fence_request_id:null,fenced_at:null}))fail();
}

function verifyTerminal(r,freeze,send,ack,row){
 const i=r?.identity;
 if(!i||!freeze||!send||!ack||!row||
    freeze.identityHash!==i.identityHash||freeze.reservationHash!==r.recordHash||
    send.identityHash!==i.identityHash||send.reservationHash!==r.recordHash||
    send.operation!=='close_fence'||!issuerUuid(send.requestId)||
    send.requestHash!==hash('afw.finite-owner-cleanup-fence-request.v1',{identityHash:i.identityHash})||
    ack.sendHash!==send.recordHash||ack.outcome!=='applied'||
    ![r.issuedAt,freeze.frozenAt,send.issuedAt,send.deadline,row.fenced_at,ack.observedAt,i.C1].every(Number.isSafeInteger)||
    freeze.frozenAt<r.issuedAt||freeze.frozenAt>send.issuedAt||send.issuedAt>row.fenced_at||
    row.fenced_at>=send.deadline||send.deadline>i.C1||ack.observedAt<send.issuedAt||ack.observedAt>=send.deadline)fail();
 const expected={preconnection_id:i.preconnectionId,authorization_hash:i.authorizationHash,
  grant_id:i.grantId,enrollment_hash:i.enrollmentHash,identity_hash:i.identityHash,
  reserved_at:i.reservedAt,forward_until:i.C0,cleanup_until:i.C1,
  fence_request_id:send.requestId,fenced_at:row.fenced_at};
 if(canonical(row)!==canonical(expected)||ack.rowHash!==hash('afw.finite-preparation-issuer-row.v1',row))fail();
}
