import {open} from 'node:fs/promises';
import {FINITE_RELEASE_ARCHIVE_MAX_BYTES,verifyFiniteCandidateArchive,verifyFiniteReleaseArchive} from '../lib/mcp-qa-finite-package.mjs';

try{
 const args=process.argv.slice(2);
 const candidate=args[0]==='--candidate';
 const withPreEntry=args[0]==='--candidate-pre-entry';
 const fromR2=args[0]==='--candidate-pre-entry-r2';
 if(candidate||withPreEntry||fromR2)args.shift();
 const evidencePath=withPreEntry?args.shift():null;
 if(withPreEntry&&!evidencePath)throw Error();
 const [sourceRevision,sourceTree,workflowHash,expectedArchiveSha256]=args;
 if(args.length!==4||[sourceRevision,sourceTree].some(value=>!(/^[a-f0-9]{40}$/).test(value))||
    [workflowHash,expectedArchiveSha256].some(value=>!(/^[a-f0-9]{64}$/).test(value)))throw Error();
 const signal=AbortSignal.timeout(30000);
 const r2Credential=fromR2?process.env.AFW_R2_CANDIDATE_READ_URL:undefined;
 if(fromR2){
  delete process.env.AFW_R2_CANDIDATE_READ_URL;
  if(!r2Credential)throw Error();
 }
 const chunks=[];
 let size=0;
 const stopInput=()=>process.stdin.destroy(new Error('Archive input timed out'));
 signal.addEventListener('abort',stopInput,{once:true});
 try{
  for await(const chunk of process.stdin){
   if((size+=chunk.length)>(fromR2?262144:FINITE_RELEASE_ARCHIVE_MAX_BYTES))throw Error();
   chunks.push(chunk);
  }
 }finally{signal.removeEventListener('abort',stopInput);}
 signal.throwIfAborted();
 const bytes=Buffer.concat(chunks,size);
 const options={sourceRevision,sourceTree,workflowHash,expectedArchiveSha256,signal};
 let receipt;
 if(fromR2){
  const evidence=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  const {verifyFiniteCandidatePreEntry}=await import('./verify-finite-pre-entry-evidence.mjs');
  receipt=await verifyFiniteCandidatePreEntry({...options,evidence,r2Credential});
 }else if(withPreEntry){
  const input=await open(evidencePath,'r');
  try{
   const file=await input.stat(),{size}=file;
   if(!file.isFile()||size<1||size>262144)throw Error();
   const proof=Buffer.alloc(size+1),{bytesRead}=await input.read(proof,0,proof.length,0);
   if(bytesRead!==size)throw Error();
   signal.throwIfAborted();
   const evidence=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(proof.subarray(0,size)));
   const {verifyFiniteCandidatePreEntry}=await import('./verify-finite-pre-entry-evidence.mjs');
   receipt=await verifyFiniteCandidatePreEntry({...options,archive:bytes,evidence});
  }finally{await input.close();}
 }else{
  const verify=candidate?verifyFiniteCandidateArchive:verifyFiniteReleaseArchive;
  receipt=await verify({...options,archive:bytes});
 }
 process.stdout.write(JSON.stringify(receipt)+'\n');
}catch{
 process.stderr.write('Finite package unavailable\n');
 process.exitCode=1;
}
