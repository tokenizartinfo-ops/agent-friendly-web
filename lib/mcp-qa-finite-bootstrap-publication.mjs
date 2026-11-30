import {finiteCfEnvelope} from './mcp-qa-finite-custody.mjs';
import {finiteQaPointer,readFiniteQaProviderConfiguration} from './mcp-qa-finite-publication.mjs';
import {projectFinitePublicConfiguration,finitePublicStaticExpectation} from './mcp-qa-finite-profile.mjs';
import {BOOTSTRAP,bootstrapCanonical,bootstrapHash,bootstrapFields,bootstrapFreeze} from './mcp-qa-finite-bootstrap-record.mjs';
const fail=()=>{throw Error('Finite QA bootstrap publication unavailable');};
const ROOT='/accounts/'+BOOTSTRAP.accountId,PATH=ROOT+'/workers/scripts/'+BOOTSTRAP.workerName+'/deployments?per_page=1';
/** Narrow QA-role comparison. Only issuer's actual compiler supplies staging.
 * No full-package qualification is called or bypassed; no authority returned. */
export async function readFiniteQaBootstrapPublication({staging,request,check}){
 check();if(staging?.purpose!=='afw.finite-native-compiler-staging.v1'||staging.sourceCheck!==BOOTSTRAP.sourceCheck||staging.completePackage!==false||staging.operationalReadiness!==false)fail();
 const d=staging.modules?.qaLive,bytes=staging.files?.['qaLive/index.mjs'];
 if(!(bytes instanceof Uint8Array)||bytes.length!==d?.module?.bytes||bootstrapHash(bytes)!==d.module.sha256||d.provenance?.kind!=='compiled-source.v1'||d.provenance.sourceRevision!==staging.sourceRevision||d.provenance.sourceTree!==staging.sourceTree||bootstrapCanonical(d.publicStatic)!==bootstrapCanonical(finitePublicStaticExpectation('qaLive')))fail();
 const first=finiteQaPointer(await request(PATH));check();
 const v=finiteCfEnvelope((await request(ROOT+'/workers/workers/'+BOOTSTRAP.workerName+'/versions/'+first.versionId+'?include=modules')).value);check();
 if(!v||v.id!==first.versionId||!Array.isArray(v.urls)||v.urls.length||!Array.isArray(v.modules)||v.modules.length!==1)fail();
 const configuration=readFiniteQaProviderConfiguration(v,d.module.exports);
 const m=bootstrapFields(v.modules[0],['name','content_type','content_base64']);
 if(m.name!==d.module.name||m.content_type!=='application/javascript+module'||typeof m.content_base64!=='string'||m.content_base64.length>Math.ceil(d.module.bytes/3)*4)fail();
 const observed=Buffer.from(m.content_base64,'base64');if(observed.toString('base64')!==m.content_base64||observed.length!==bytes.length||bootstrapHash(observed)!==d.module.sha256||!observed.equals(Buffer.from(bytes)))fail();
 new TextDecoder('utf-8',{fatal:true}).decode(observed);
 projectFinitePublicConfiguration({role:'qaLive',metadata:configuration});
 const last=await request(PATH);check();if(bootstrapCanonical(finiteQaPointer(last))!==bootstrapCanonical(first))fail();
 return bootstrapFreeze({qaLive:{...first,module:d.module,publicStatic:d.publicStatic},observedAt:last.date});
}
