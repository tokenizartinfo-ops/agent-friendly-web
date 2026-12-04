import {
 bootstrapCanonical, bootstrapFields, bootstrapFreeze, bootstrapHash, bootstrapHex,
 bootstrapOwn, decodeFiniteQaBootstrap, encodeFiniteQaBootstrap,
} from './mcp-qa-finite-bootstrap-record.mjs';

const PURPOSE='afw.finite-qa-candidate-seed-origin.v1';
const MAX_BYTES=20000;
const fail=()=>{throw Error('Finite QA candidate seed origin unavailable');};

/** Versioned facts from candidate bootstrap. A future nominal consumer must
 * re-read the annotated tag and primary records under its own admission. */
export function encodeFiniteQaCandidateSeedOrigin({bootstrap,tagSha}){
 const {record,recordHash}=decodeFiniteQaBootstrap(bootstrap);
 if(record.commandVersion!==2||!bootstrapHex(tagSha,40))fail();
 const origin={
  purpose:PURPOSE,
  tagSha,
  recordHash,
  record,
  completePackage:false,
  authorizesEffects:false,
  operationalReadiness:false,
 };
 const envelope=bootstrapCanonical({
  origin,
  originHash:bootstrapHash(PURPOSE+'\n'+bootstrapCanonical(origin)),
 });
 if(Buffer.byteLength(envelope)>MAX_BYTES)fail();
 return envelope;
}

export function decodeFiniteQaCandidateSeedOrigin(wire){
 if(typeof wire!=='string'||Buffer.byteLength(wire)>MAX_BYTES)fail();
 let value;
 try{value=bootstrapOwn(JSON.parse(wire),MAX_BYTES);}catch{fail();}
 const {origin}=bootstrapFields(value,['origin','originHash']);
 bootstrapFields(origin,['purpose','tagSha','recordHash','record','completePackage','authorizesEffects','operationalReadiness']);
 const bootstrap=encodeFiniteQaBootstrap(origin.record);
 if(wire!==encodeFiniteQaCandidateSeedOrigin({bootstrap,tagSha:origin.tagSha}))fail();
 return bootstrapFreeze(value);
}
