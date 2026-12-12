import {QA_CLOUD_CLOSED_PINS as runtime} from './mcp-qa-cloud-runtime-pins.mjs';
import {decodeFiniteQaCandidateSeedOrigin} from './mcp-qa-finite-candidate-seed-origin.mjs';
import {QA_CLOUD_CLOSED_PINS} from './mcp-qa-cloud-closed-pins.mjs';
import {createHash} from 'node:crypto';

// Pure structural codec. Hashes/true assertions establish no runtime authority,
// profile semantics, artifact availability, custody or child-create SEND evidence.
const fail=()=>{throw Error('Finite material unavailable');};
const SEED='afw.finite-material-seed.v2',ENVELOPE='afw.finite-material-seed-envelope.v2';
const QA_SEED='afw.finite-qa-candidate-material-seed.v1',QA_ENVELOPE='afw.finite-qa-candidate-material-seed-envelope.v1';
const MANIFEST='afw.finite-native-package.v2',MANIFEST_DOMAIN='afw.finite-native-manifest.v2';
const ROLES=['qaLive','qaClosed','canaryLive','canaryClosed','operatorClosed'];
const COMPATIBILITY=['qaClassesPreserved','qaNamespacesPreserved','canaryClassesPreserved','canaryNamespacesPreserved','closedEntrypointsDenied','legacyContainmentQualified'];
const bytes=v=>Buffer.byteLength(v,'utf8');
const hex=(v,n=64)=>typeof v==='string'&&new RegExp('^[a-f0-9]{'+n+'}$').test(v);
const positive=v=>Number.isSafeInteger(v)&&v>0;
const digest=(domain,text)=>createHash('sha256').update(domain+'\n','utf8').update(text,'utf8').digest('hex');
function fields(v,keys){
 if(!v||Array.isArray(v)||typeof v!=='object'||Object.keys(v).length!==keys.length||keys.some(k=>!Object.hasOwn(v,k)))fail();
 return v;
}
// Snapshot own data descriptors without invoking getters/toJSON; bounded before
// schema/canonical processing. Reject exotic prototypes and sparse/extended arrays.
function snapshot(v,depth=0,budget={nodes:0}){
 if(++budget.nodes>2048||depth>12)fail();
 if(v===null||typeof v==='boolean')return v;
 if(typeof v==='number'){if(!Number.isSafeInteger(v))fail();return v;}
 if(typeof v==='string'){if(bytes(v)>32768)fail();return v;}
 if(!v||typeof v!=='object')fail();
 const array=Array.isArray(v);if(Object.getPrototypeOf(v)!==(array?Array.prototype:Object.prototype))fail();
 const keys=Reflect.ownKeys(v),out=array?[]:{};
 if(array){if(!Number.isSafeInteger(v.length)||v.length>2048||keys.length!==v.length+1)fail();}
 for(const key of keys){
  if(array&&key==='length')continue;
  if(typeof key!=='string'||['__proto__','prototype','constructor','toJSON'].includes(key))fail();
  if(array&&(!/^(0|[1-9][0-9]*)$/.test(key)||Number(key)>=v.length))fail();
  const d=Object.getOwnPropertyDescriptor(v,key);if(!d?.enumerable||!Object.hasOwn(d,'value'))fail();
  out[key]=snapshot(d.value,depth+1,budget);
 }
 if(array&&out.length!==v.length)fail();return Object.freeze(out);
}
function canonical(v){
 if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';
 if(v&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
 return JSON.stringify(v);
}
function provenance(p,role,m){
 const live=['qaLive','canaryLive'].includes(role);
 if(live){
  fields(p,['kind','sourceRevision','sourceTree']);
  if(p.kind!=='compiled-source.v1'||p.sourceRevision!==m.sourceRevision||p.sourceTree!==m.sourceTree)fail();
 }else{
  const historicalSource=p?.kind==='historical-source-pin.v1';
  fields(p,['kind','receiptPath','receiptBlobSha','receiptKey','versionId',...(historicalSource?['sourceRevision','sourceTree']:[])]);
  const key={qaClosed:'qaClosed',canaryClosed:'canary',operatorClosed:'operator'}[role];
  if(!['historical-content-pin.v1','historical-source-pin.v1'].includes(p.kind)||p.receiptPath!=='lib/mcp-qa-cloud-closed-pins.mjs'||p.receiptBlobSha!=='26213123304eea25e652a52d808d25b7e0e3475e'||p.receiptKey!==key||p.versionId!==QA_CLOUD_CLOSED_PINS[key].id)fail();
  if(historicalSource&&(role!=='canaryClosed'||p.sourceRevision!=='2a4773737764c5038aaa0b3528b43df2a0572441'||p.sourceTree!=='637af253296ac1c771cb73ea353cb960a2e59204'))fail();
 }
}
function publicStatic(p){
 fields(p,['purpose','configurationHash','profileHash','bindingsHash']);
 if(p.purpose!=='afw.finite-public-static-profile.v1'||['configurationHash','profileHash','bindingsHash'].some(k=>!hex(p[k])))fail();
}
function manifestShape(m,legacyContainmentQualified=true){
 fields(m,['purpose','sourceRevision','sourceTree','sourceCheck','buildWorkflowHash','modules','compatibility']);
 if(m.purpose!==MANIFEST||!hex(m.sourceRevision,40)||!hex(m.sourceTree,40)||m.sourceCheck!=='git-inputs-and-configuration-before-after-v1'||!hex(m.buildWorkflowHash))fail();
 fields(m.modules,ROLES);
 for(const role of ROLES){
  const d=fields(m.modules[role],['provenance','module','publicStatic']);
  provenance(d.provenance,role,m);publicStatic(d.publicStatic);
  const mod=fields(d.module,['name','sha256','bytes','exports']);
  if(mod.name!==(role==='qaClosed'?'closed-rollback.mjs':'index.mjs')||!hex(mod.sha256)||!positive(mod.bytes)||mod.bytes>3145728||!Array.isArray(mod.exports)||mod.exports.length>128)fail();
  for(let i=0;i<mod.exports.length;i++){
   const name=mod.exports[i];if(typeof name!=='string'||!/^[A-Za-z_$][A-Za-z0-9_$]{0,127}$/.test(name)||i>0&&mod.exports[i-1]>=name)fail();
  }
 }
 fields(m.compatibility,COMPATIBILITY);if(COMPATIBILITY.some(k=>m.compatibility[k]!== (k==='legacyContainmentQualified'?legacyContainmentQualified:true))||bytes(canonical(m))>24576)fail();
 return m;
}
/** Exact five-role structural manifest; historical descriptor pins stay intact. */
export function validateFinitePackageManifest(value){return manifestShape(snapshot(value));}
/** Specific manifest encoding/hash helpers share the codec's private validation. */
export function encodeFinitePackageManifest(value){return canonical(validateFinitePackageManifest(value));}
/** Exact v2 layout for the private compiler rehearsal. The live codec still requires containment. */
export function validateFiniteStagingPackageLayout(value){return manifestShape(snapshot(value),false);}
export function encodeFiniteStagingPackageLayout(value){return canonical(validateFiniteStagingPackageLayout(value));}
export function hashFinitePackageManifest(value){return digest(MANIFEST_DOMAIN,encodeFinitePackageManifest(value));}
function seedShape(s){
 const candidate=s.purpose===QA_SEED;
 fields(s,['purpose','repository','repositoryId','intentId','sourceRevision','commandId','finalizer',candidate?'candidateSeedOrigin':'build','manifest','qaPublication']);
 if(![SEED,QA_SEED].includes(s.purpose)||s.repository!=='tokenizartinfo-ops/agent-friendly-web'||s.repositoryId!==1347578006||!hex(s.intentId)||!hex(s.sourceRevision,40)||typeof s.commandId!=='string'||!/^[1-9][0-9]*$/.test(s.commandId))fail();
 const f=fields(s.finalizer,['runId','attempt','jobId','workflowPath','seedStep']);
 if(!positive(f.runId)||!positive(f.jobId)||f.attempt!==1||f.workflowPath!=='.github/workflows/afw-finite-finalizer.yml'||f.seedStep!=='seed-material')fail();
 const m=manifestShape(s.manifest,!candidate);
 if(m.sourceRevision!==s.sourceRevision)fail();
 if(!candidate){
  const b=fields(s.build,['workflowPath','runId','attempt','artifactId','artifactName','artifactDigest','manifestHash']);
  if(b.workflowPath!=='.github/workflows/afw-finite-native-package.yml'||!positive(b.runId)||b.attempt!==1||!positive(b.artifactId)||b.artifactName!=='afw-finite-native-package-'+s.sourceRevision||typeof b.artifactDigest!=='string'||!/^sha256:[a-f0-9]{64}$/.test(b.artifactDigest)||!hex(b.manifestHash))fail();
  if(b.manifestHash!==digest(MANIFEST_DOMAIN,canonical(m)))fail();
 }
 const p=fields(s.qaPublication,['purpose','accountId','workerName','qaLive','qaClosed','observedAt']);
 const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(v);
 if(p.purpose!=='afw.finite-qa-publication.v1'||p.accountId!=='85d0d5dadac3341a564f22ce885e9eec'||p.workerName!==QA_CLOUD_CLOSED_PINS.qaClosed.name||!Number.isSafeInteger(p.observedAt)||p.observedAt<0||p.observedAt>8640000000000000)fail();
 for(const role of ['qaLive','qaClosed']){
  const r=fields(p[role],['versionId',...(role==='qaLive'?['deploymentId']:[]),'module','configurationHash','publicStatic']);
  if(!uuid(r.versionId)||role==='qaLive'&&!uuid(r.deploymentId)||!hex(r.configurationHash)||['module','publicStatic'].some(k=>canonical(r[k])!==canonical(m.modules[role][k])))fail();
 }
 if(p.qaLive.versionId===p.qaClosed.versionId||p.qaClosed.versionId!==runtime.qaClosed.id)fail();
 if(candidate){
  const {origin:{record}}=decodeFiniteQaCandidateSeedOrigin(s.candidateSeedOrigin);
  const evidence=record.candidateEvidence;
  if(record.sourceRevision!==s.sourceRevision||record.sourceTree!==m.sourceTree||
     evidence.buildWorkflowHash!==m.buildWorkflowHash||record.qaLive.versionId!==p.qaLive.versionId||
     record.qaLive.deploymentId!==p.qaLive.deploymentId||canonical(record.qaLive.module)!==canonical(p.qaLive.module)||
     canonical(record.qaLive.publicStatic)!==canonical(p.qaLive.publicStatic)||record.observedAt>p.observedAt)fail();
 }
 return s;
}
export function encodeFiniteMaterialSeed(seed){
 const s=seedShape(snapshot(seed)),text=canonical({purpose:s.purpose===QA_SEED?QA_ENVELOPE:ENVELOPE,seed:s,seedHash:digest(s.purpose,canonical(s))});
 if(bytes(text)>32768)fail();return text;
}
export function decodeFiniteMaterialSeed(text){
 if(typeof text!=='string'||bytes(text)>32768)fail();
 let parsed;try{parsed=JSON.parse(text);}catch{fail();}
 const envelope=fields(snapshot(parsed),['purpose','seed','seedHash']);
 if(![ENVELOPE,QA_ENVELOPE].includes(envelope.purpose)||!hex(envelope.seedHash))fail();
 const seed=seedShape(envelope.seed),encoded=encodeFiniteMaterialSeed(seed);
 // Exact canonical equality also rejects duplicate (including escaped duplicate)
 // JSON keys: parsing necessarily loses those bytes, so they cannot roundtrip.
 if(text!==encoded||envelope.seedHash!==digest(seed.purpose,canonical(seed)))fail();
 return Object.freeze({seed,seedHash:envelope.seedHash});
}
export const FINITE_QA_CANDIDATE_SEED_PURPOSE=QA_SEED;
export const finiteCandidateSeedClaimRef=intentId=>{
 if(!hex(intentId))fail();
 return 'refs/tags/afw-finite-qa-candidate-seed-claim/'+intentId;
};
