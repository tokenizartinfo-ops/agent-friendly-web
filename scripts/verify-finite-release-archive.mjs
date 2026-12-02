import {open} from 'node:fs/promises';
import {FINITE_RELEASE_ARCHIVE_MAX_BYTES,verifyFiniteCandidateArchive,verifyFiniteReleaseArchive} from '../lib/mcp-qa-finite-package.mjs';

try{
 const args=process.argv.slice(2);
 const candidate=args[0]==='--candidate';
 const withPreEntry=args[0]==='--candidate-pre-entry';
 if(candidate||withPreEntry)args.shift();
 const evidencePath=withPreEntry?args.shift():null;
 if(withPreEntry&&!evidencePath)throw Error();
 const [sourceRevision,sourceTree,workflowHash,expectedArchiveSha256]=args;
 if(args.length!==4||[sourceRevision,sourceTree].some(value=>!(/^[a-f0-9]{40}$/).test(value))||
    [workflowHash,expectedArchiveSha256].some(value=>!(/^[a-f0-9]{64}$/).test(value)))throw Error();
 const signal=AbortSignal.timeout(30000);
 const chunks=[];
 let size=0;
 const stopInput=()=>process.stdin.destroy(new Error('Archive input timed out'));
 signal.addEventListener('abort',stopInput,{once:true});
 try{
  for await(const chunk of process.stdin){
   if((size+=chunk.length)>FINITE_RELEASE_ARCHIVE_MAX_BYTES)throw Error();
   chunks.push(chunk);
  }
 }finally{signal.removeEventListener('abort',stopInput);}
 signal.throwIfAborted();
 const options={archive:Buffer.concat(chunks,size),sourceRevision,sourceTree,workflowHash,expectedArchiveSha256,signal};
 let receipt;
 if(withPreEntry){
  const input=await open(evidencePath,'r');
  try{
   const file=await input.stat(),{size}=file;
   if(!file.isFile()||size<1||size>262144)throw Error();
   const bytes=Buffer.alloc(size+1),{bytesRead}=await input.read(bytes,0,bytes.length,0);
   if(bytesRead!==size)throw Error();
   signal.throwIfAborted();
   const evidence=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,size)));
   const {verifyFiniteCandidatePreEntry}=await import('./verify-finite-pre-entry-evidence.mjs');
   receipt=await verifyFiniteCandidatePreEntry({...options,evidence});
  }finally{await input.close();}
 }else{
  const verify=candidate?verifyFiniteCandidateArchive:verifyFiniteReleaseArchive;
  receipt=await verify(options);
 }
 process.stdout.write(JSON.stringify(receipt)+'\n');
}catch{
 process.stderr.write('Finite package unavailable\n');
 process.exitCode=1;
}
