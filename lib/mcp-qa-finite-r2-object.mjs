import backup from '../scripts/mcp-finite-r2-historical-inputs.json' with {type:'json'};
import {createHash} from 'node:crypto';

const host='85d0d5dadac3341a564f22ce885e9eec.r2.cloudflarestorage.com';
const allowed=new Set(['X-Amz-Algorithm','X-Amz-Credential','X-Amz-Date','X-Amz-Expires','X-Amz-Signature',
 'X-Amz-SignedHeaders','X-Amz-Content-Sha256','X-Amz-Security-Token','x-amz-checksum-mode','x-id']);
const fail=cause=>{throw Error('Finite R2 archive unavailable',{cause});};
const signingInFuture=Symbol(),signingTooShort=Symbol();
function revisionKey(directory,sourceRevision){
 if(typeof sourceRevision!=='string'||!/^[a-f0-9]{40}$/.test(sourceRevision))fail();
 return directory+'/'+sourceRevision+'.zip';
}
export function finiteR2BundleKey(sourceRevision){return revisionKey('finite-bundles-v1',sourceRevision);}
export function finiteR2PackageKey(sourceRevision){return revisionKey('finite-packages-v2',sourceRevision);}
export function finiteR2CandidateKey(sourceRevision){return revisionKey('finite-candidates-v1',sourceRevision);}

function signedObject(credential,at,requiredUntil,objectKey=backup.objectKey,method='GET'){
 if(typeof credential!=='string'||credential.length>8192||!/^https:\/\/[!-~]+$/.test(credential)||
    !Number.isSafeInteger(at)||!Number.isSafeInteger(requiredUntil)||requiredUntil<at)fail();
 const url=new URL(credential);
 if(url.protocol!=='https:'||url.port||url.username||url.password||url.hash||backup.bucket!=='afw-release-backups'||
    !/^historical-v1\/sha256-[a-f0-9]{64}\.zip$/.test(backup.objectKey)||
    backup.objectKey!=='historical-v1/sha256-'+backup.archiveSha256+'.zip')fail();
 const path='/'+objectKey,write=method==='PUT';
 if(!(url.hostname===host&&url.pathname==='/'+backup.bucket+path||
      url.hostname===backup.bucket+'.'+host&&url.pathname===path))fail();
 const p=url.searchParams,keys=[...p.keys()];
 if(keys.some(k=>!allowed.has(k))||new Set(keys).size!==keys.length||
    p.get('X-Amz-Algorithm')!=='AWS4-HMAC-SHA256'||p.get('X-Amz-SignedHeaders')!==(write?'host;if-none-match':'host')||
    !/^[a-f0-9]{64}$/.test(p.get('X-Amz-Signature')??'')||
    p.has('X-Amz-Content-Sha256')&&p.get('X-Amz-Content-Sha256')!=='UNSIGNED-PAYLOAD'||
    p.has('x-amz-checksum-mode')&&(write||p.get('x-amz-checksum-mode')!=='ENABLED')||
    p.has('x-id')&&p.get('x-id')!==(write?'PutObject':'GetObject')||p.has('X-Amz-Security-Token')&&!p.get('X-Amz-Security-Token'))fail();
 const stamp=p.get('X-Amz-Date')??'',ttl=p.get('X-Amz-Expires')??'',scope=(p.get('X-Amz-Credential')??'').split('/');
 if(!/^\d{8}T\d{6}Z$/.test(stamp)||!/^\d{1,6}$/.test(ttl)||Number(ttl)<1||Number(ttl)>604800||
    scope.length!==5||!/^[A-Za-z0-9]{16,128}$/.test(scope[0])||scope[1]!==stamp.slice(0,8)||
    scope[2]!=='auto'||scope[3]!=='s3'||scope[4]!=='aws4_request')fail();
 const signedAt=Date.parse(stamp.slice(0,4)+'-'+stamp.slice(4,6)+'-'+stamp.slice(6,8)+'T'+
  stamp.slice(9,11)+':'+stamp.slice(11,13)+':'+stamp.slice(13,15)+'Z');
 if(!Number.isSafeInteger(signedAt)||stamp!==new Date(signedAt).toISOString().replace(/[-:]/g,'').replace('.000',''))fail();
 if(signedAt>at)throw signingInFuture;
 if(signedAt+Number(ttl)*1000<=Math.max(at,requiredUntil))throw signingTooShort;
 return url.href;
}

export function assertFiniteR2ArchiveCredential(credential,{now=Date.now,requiredUntil}={}){
 try{const at=now();signedObject(credential,at,requiredUntil??at+15000);}catch{fail();}
}

/** The previous name is accepted only if it already signs the final ZIP. */
export function finiteR2PackageReadCredential(env,{sourceRevision,now=Date.now}={}){
 try{
  const credential=env.AFW_R2_PACKAGE_READ_URL||env.AFW_R2_BUNDLE_READ_URL,at=now();
  signedObject(credential,at,at+15000,finiteR2PackageKey(sourceRevision));
  return credential;
 }catch{throw Error('Finite R2 package credential unavailable');}
}

/** Retrieve a signing-authorized GET for the fixed archive. Cloudflare
 * verifies the signature and the callers independently verify the bytes. */
export async function readFiniteR2Archive({credential,fetchImpl=fetch,now=Date.now,requiredUntil,signal}={}){
 let stage='credential_format_or_scope',httpStatus=null;
 const abortState=Object.getOwnPropertyDescriptor(AbortSignal.prototype,'aborted').get;
 const isAborted=()=>Reflect.apply(abortState,signal,[]);
 try{
  if(credential===undefined||credential===null||credential===''){stage='credential_missing';fail();}
  const at=now(),url=signedObject(credential,at,requiredUntil??at+15000);
  stage='archive_read_deadline';
  if(!(signal instanceof AbortSignal)||isAborted())fail();
  stage='archive_request_failed';
  const r=await fetchImpl(url,{method:'GET',redirect:'error',cache:'no-store',credentials:'omit',
   referrerPolicy:'no-referrer',signal,headers:{Accept:'application/octet-stream'}});
  if(isAborted()){stage='archive_read_deadline';fail();}
  if(!(r instanceof Response)||r.redirected)fail();
  const status=r.status;
  httpStatus=Number.isInteger(status)&&status>=100&&status<=599?status:null;
  if(status===200){
   stage='archive_response_metadata';
   const length=r.headers.get('content-length'),mime=r.headers.get('content-type')?.split(';')[0].toLowerCase();
   if(r.body&&['application/zip','application/octet-stream'].includes(mime)&&
      (length===null||length===String(backup.archiveBytes)))return r;
  }else stage='archive_http_status';
  // Discard a rejected response without waiting for an untrusted body to cancel.
  try{void r.body?.cancel().catch(()=>{});}catch{}
  fail();
 }catch(error){
  if(stage==='credential_format_or_scope'){
   if(error===signingInFuture)stage='signing_time_in_future';
   if(error===signingTooShort)stage='signing_window_too_short';
  }else if(stage==='archive_request_failed'&&isAborted())stage='archive_read_deadline';
  // Node may print the cause. Only fixed stage names and a numeric status leave this boundary.
  fail({stage,httpStatus});
 }
}

/** The credential must sign GET for the immutable key of this exact source. */
export async function readFiniteR2Bundle({sourceRevision,...options}={}){
 return readRevisionArchive(finiteR2BundleKey(sourceRevision),options);
}
export async function readFiniteR2Package({sourceRevision,...options}={}){
 return readRevisionArchive(finiteR2PackageKey(sourceRevision),options);
}
export async function readFiniteR2Candidate({sourceRevision,...options}={}){
 return readRevisionArchive(finiteR2CandidateKey(sourceRevision),options);
}
async function readRevisionArchive(key,{archiveBytes,credential,fetchImpl=fetch,now=Date.now,signal}){
 try{
  if(archiveBytes!==undefined&&(!Number.isSafeInteger(archiveBytes)||archiveBytes<1||archiveBytes>64*1024*1024)||
     !(signal instanceof AbortSignal)||signal.aborted)fail();
  const at=now(),url=signedObject(credential,at,at+15000,key);
  const r=await fetchImpl(url,{method:'GET',redirect:'error',cache:'no-store',credentials:'omit',
   referrerPolicy:'no-referrer',signal,headers:{Accept:'application/octet-stream'}});
  const mime=r?.headers?.get('content-type')?.split(';')[0].toLowerCase();
  const length=r?.headers?.get('content-length');
  if(signal.aborted||!(r instanceof Response)||r.redirected||r.status!==200||!r.body||
     !['application/zip','application/octet-stream'].includes(mime)||
     !/^[1-9][0-9]{0,7}$/.test(length??'')||Number(length)>64*1024*1024||
     archiveBytes!==undefined&&length!==String(archiveBytes))fail();
  return r;
 }catch{fail();}
}

/** One create-only write, followed by an independent read of the same
 * immutable source key. A lost response can reconcile but never replay. */
export function storeFiniteR2Bundle(options){return storeRevisionArchive(finiteR2BundleKey,options);}
const candidateTransferMs=30000;
export async function storeFiniteR2Candidate({bytes,expectedArchiveSha256,signal,...options}={}){
 if(!(bytes instanceof Uint8Array)||bytes.byteLength<1||bytes.byteLength>64*1024*1024||
    typeof expectedArchiveSha256!=='string'||!/^[a-f0-9]{64}$/.test(expectedArchiveSha256)||
    !(signal instanceof AbortSignal)||signal.aborted)fail();
 const snapshot=Buffer.from(bytes);
 if(createHash('sha256').update(snapshot).digest('hex')!==expectedArchiveSha256)fail();
 const bounded=AbortSignal.any([signal,AbortSignal.timeout(candidateTransferMs)]);
 return storeRevisionArchive(finiteR2CandidateKey,{...options,bytes:snapshot,signal:bounded},candidateTransferMs);
}
async function storeRevisionArchive(keyFor,{sourceRevision,bytes,writeCredential,readCredential,fetchImpl=fetch,now=Date.now,signal}={},transferMs=15000){
 try{
  if(!(bytes instanceof Uint8Array)||
     bytes.byteLength<1||bytes.byteLength>64*1024*1024||!(signal instanceof AbortSignal)||signal.aborted)fail();
  const objectKey=keyFor(sourceRevision),at=now();
  const write=signedObject(writeCredential,at,at+transferMs,objectKey,'PUT');
  const read=signedObject(readCredential,at,at+transferMs,objectKey);
  const expected=createHash('sha256').update(bytes).digest('hex');
  const common={redirect:'error',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal};
  let put;
  try{
   put=await fetchImpl(write,{...common,method:'PUT',headers:{'If-None-Match':'*','Content-Type':'application/zip'},body:bytes});
  }catch{/* An unacknowledged write is observed once through the separate GET. */}
  if(put!==undefined){
   if(!(put instanceof Response)||put.redirected||![200,412].includes(put.status))fail();
   await put.body?.cancel();
  }
  if(signal.aborted)fail();
  const r=await fetchImpl(read,{...common,method:'GET',headers:{Accept:'application/octet-stream'}});
  const mime=r?.headers?.get('content-type')?.split(';')[0].toLowerCase();
  if(!(r instanceof Response)||r.redirected||r.status!==200||!r.body||
     !['application/zip','application/octet-stream'].includes(mime)||
     r.headers.get('content-length')!==String(bytes.byteLength))fail();
  const sha=createHash('sha256');let size=0;
  for await(const chunk of r.body){
   if(signal.aborted||!(chunk instanceof Uint8Array)||(size+=chunk.byteLength)>bytes.byteLength)fail();
   sha.update(chunk);
  }
  if(signal.aborted||size!==bytes.byteLength||sha.digest('hex')!==expected)fail();
  return Object.freeze({objectKey,archiveSha256:expected,archiveBytes:size,status:put?.status===200?'created_verified':'readback_verified'});
 }catch{fail();}
}
