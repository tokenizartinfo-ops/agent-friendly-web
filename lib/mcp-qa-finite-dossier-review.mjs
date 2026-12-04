import {readPrivateQaFiniteReviewAck} from './mcp-qa-finite-review-preparation.mjs';
import {correlateFiniteDossierReview} from './mcp-finite-dossier-review-receipt.mjs';

/** Only the named service binding can supply the review result. A missing or
 * unavailable receipt still permits the independent protective QA rollback. */
export async function observePrivateQaFiniteDossierReview({env,control,completion,storage,check,remainingMs=()=>5000}){
 const receiver=env.AFW_FINITE_DOSSIER_REVIEW_RECEIVER;
 const {notice}=completion,p=control.plan;
 if(typeof receiver?.readReview!=='function'||!notice?.httpReceipt||!notice.eventId)return null;
 const budget=Math.min(750,Math.floor(remainingMs()-250));
 if(!Number.isFinite(budget)||budget<=0)return null;
 let expired=false,timer;
 const readback=async()=>{
  let value;
  try{
   check();
   const expected=storage?await readPrivateQaFiniteReviewAck({storage,control,check}):undefined;
   if(expired)return null;
   const correlate=value=>correlateFiniteDossierReview(value,{
    notice,controlHash:control.controlHash,startAt:p.T0,closeAt:p.C0,preparation:expected
   });
   if(storage&&completion.review){
    const r=correlate(completion.review);
    return r.revision===p.selectors.expectedProjectRevision+1?r:null;
   }
   check();
   // Workers RPC resolves remote methods through a proxy. Call the binding
   // directly and pin the binding itself for the duration of the read.
   value=await receiver.readReview({eventId:notice.eventId,controlHash:control.controlHash});
   if(expired)return null;
   check();
   if(env.AFW_FINITE_DOSSIER_REVIEW_RECEIVER!==receiver)return null;
   if(value===null)return null;
   const r=correlate(structuredClone(value));
   return r.revision===p.selectors.expectedProjectRevision+1?r:null;
  }catch{return null;}
  finally{try{value?.[Symbol.dispose]?.();}catch{}}
 };
 try{
  return await Promise.race([readback(),new Promise(resolve=>{
   timer=setTimeout(()=>{expired=true;resolve(null);},budget);
  })]);
 }finally{expired=true;clearTimeout(timer);}
}
