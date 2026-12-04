import {createOperationsHttpTransport,createFiniteDossierReviewHttpTransport} from './operations-http-transport.mjs';
import {reviewMatchesReceipt} from './operations-notice-review.mjs';
import {validateFiniteDossierReviewReceipt} from './mcp-finite-dossier-review-receipt.mjs';
import {validateDossierSignal} from './dossier-supervision.mjs';
import {validateAssistanceSignal} from './assistance-supervision-contract.mjs';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const HASH = /^[0-9a-f]{64}$/;
const fields = ['fingerprint', 'resource', 'check', 'version', 'observedAt'];
const failure = () => new Error('Operational request unavailable');
const exact = (value, names) => value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === names.length && names.every(name => Object.hasOwn(value, name));
const date = value => typeof value === 'string' && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
const noticeResource=value=>['afw_delegated_canary','afw_delegated_real_pilot'].includes(value);
const noticeCauses=new Set(['checkpoint_missing','checkpoint_invalid','clock_invalid','configuration_changed','observation_stale','delivery_pending','delivery_stale','service_failed']);
const timestamp=value=>Number.isSafeInteger(value)&&value>=0&&Number.isFinite(new Date(value).getTime());
function noticeMetadata(value){
 if(!exact(value,['resource','revision','kind','condition','observedAt'])||!noticeResource(value.resource)||!Number.isSafeInteger(value.revision)||value.revision<1||!timestamp(value.observedAt))throw failure();
 if(value.kind==='recovered'&&value.condition==='healthy')return {...value};
 try{const causes=JSON.parse(value.condition);if(value.kind!=='attention'||!Array.isArray(causes)||causes.length<1||causes.length>8||causes.some(x=>!noticeCauses.has(x))||new Set(causes).size!==causes.length||JSON.stringify([...causes].sort())!==value.condition)throw failure();}catch{throw failure();}
 return {...value};
}
function metadata(value, reservation = false) {
  const names = reservation ? [...fields, 'runId', 'expiresAt'] : fields;
  if (!exact(value, names) || names.some(name => typeof value[name] !== 'string') || !HASH.test(value.fingerprint) || !UUID.test(value.version) || !date(value.observedAt)) throw failure();
  const valid = value.resource === 'afw_public_web' ? ['public_home', 'public_discovery', 'private_boundary'].includes(value.check)
    : ['afw_delegated_canary', 'afw_delegated_real_pilot'].includes(value.resource) && value.check === 'delegated_edge';
  if (!valid || (reservation && (!UUID.test(value.runId) || !date(value.expiresAt) || Date.parse(value.expiresAt) <= Date.parse(value.observedAt)))) throw failure();
  return Object.fromEntries(names.map(name => [name, value[name]]));
}

/** Uses HTTPS proxy placeholders; never hashes, prints or persists credential values.
 * No retry: the same requestId may be explicitly reused after a lost claim response.
 */
export function createOperationsClient({ env = {}, fetchImpl = fetch, timeoutMs = 10000, onDiagnostic } = {}) {
  const request=createOperationsHttpTransport({env,fetchImpl,timeoutMs,onDiagnostic});
  const reviewRequest=createFiniteDossierReviewHttpTransport({env,fetchImpl,timeoutMs,onDiagnostic});
  async function claimDossier(transport,eventId,requestId){
    if(typeof eventId!=='string'||!HASH.test(eventId)||typeof requestId!=='string'||!UUID.test(requestId))throw failure();
    const body=await transport('/dossiers/claim',{eventId,requestId}),r=body?.reservation;
    if(!exact(body,['reservation'])||!exact(r,['eventId','requestId','runId','expiresAt'])||r.eventId!==eventId||r.requestId!==requestId||typeof r.runId!=='string'||!UUID.test(r.runId)||!timestamp(r.expiresAt)||r.expiresAt<=Date.now())throw failure();
    return {...r};
  }
  async function finishDossierReview(transport,runId,review){
    if(typeof runId!=='string'||!UUID.test(runId)||!exact(review,['eventId','executionHash','resultHash'])||
       ['eventId','executionHash','resultHash'].some(k=>typeof review[k]!=='string'||!HASH.test(review[k])))throw failure();
    const sent={...review},body=await transport('/dossiers/finish',{runId,outcome:'reviewed',review:sent});
    if(!exact(body,['outcome','receipt'])||body.outcome!=='reviewed')throw failure();
    let r;try{r=validateFiniteDossierReviewReceipt(body.receipt);}catch{throw failure();}
    if(r.runId!==runId||r.eventId!==sent.eventId||r.executionHash!==sent.executionHash||r.resultHash!==sent.resultHash||r.reviewedAt>Date.now())throw failure();
    return r;
  }
  return {
    async listAssistance(){
      const body=await request('/assistance');
      if(!exact(body,['signals'])||!Array.isArray(body.signals)||body.signals.length>3)throw failure();
      let signals;try{signals=body.signals.map(validateAssistanceSignal);}catch{throw failure();}
      if(new Set(signals.map(x=>x.eventId)).size!==signals.length)throw failure();return signals;
    },
    async claimAssistance(eventId,requestId){
      if(typeof eventId!=='string'||!HASH.test(eventId)||typeof requestId!=='string'||!UUID.test(requestId))throw failure();
      const body=await request('/assistance/claim',{eventId,requestId}),r=body?.reservation;
      if(!exact(body,['reservation'])||!exact(r,['eventId','requestId','runId','expiresAt'])||r.eventId!==eventId||r.requestId!==requestId||typeof r.runId!=='string'||!UUID.test(r.runId)||!timestamp(r.expiresAt)||r.expiresAt<=Date.now())throw failure();return {...r};
    },
    async finishAssistance(runId,outcome){
      if(typeof runId!=='string'||!UUID.test(runId)||!['reviewed','intervention_required'].includes(outcome))throw failure();
      const body=await request('/assistance/finish',{runId,outcome});
      if(!exact(body,['outcome'])||![outcome,'superseded'].includes(body.outcome))throw failure();return body.outcome;
    },
    async listDossiers(){
      const body=await request('/dossiers');
      if(!exact(body,['signals'])||!Array.isArray(body.signals)||body.signals.length>3)throw failure();
      let signals;try{signals=body.signals.map(validateDossierSignal);}catch{throw failure();}
      if(new Set(signals.map(x=>x.projectRef)).size!==signals.length)throw failure();return signals;
    },
    async listDossierReviews(){
      const body=await reviewRequest('/dossiers');
      if(exact(body,['signals'])&&Array.isArray(body.signals)&&body.signals.length===0)return [];
      if(!exact(body,['signals','review'])||!Array.isArray(body.signals)||body.signals.length!==1||
         !exact(body.review,['eventId','executionHash'])||typeof body.review.executionHash!=='string'||!HASH.test(body.review.executionHash))throw failure();
      let signal;try{signal=validateDossierSignal(body.signals[0]);}catch{throw failure();}
      if(signal.eventId!==body.review.eventId)throw failure();
      return [{...signal,executionHash:body.review.executionHash}];
    },
    async claimDossier(eventId,requestId){
      return claimDossier(request,eventId,requestId);
    },
    async claimDossierReview(eventId,requestId){
      return claimDossier(reviewRequest,eventId,requestId);
    },
    async finishDossier(runId,outcome){
      if(typeof runId!=='string'||!UUID.test(runId)||!['reviewed','intervention_required'].includes(outcome))throw failure();
      const body=await request('/dossiers/finish',{runId,outcome});
      if(!exact(body,['outcome'])||![outcome,'superseded'].includes(body.outcome))throw failure();return body.outcome;
    },
    async finishDossierReview(runId,review){
      return finishDossierReview(request,runId,review);
    },
    async finishPreparedDossierReview(runId,review){
      return finishDossierReview(reviewRequest,runId,review);
    },
    async listNoticeReceipts(){
      const body=await request('/notices/receipts');
      if(!exact(body,['receipts'])||!Array.isArray(body.receipts)||body.receipts.length>3)throw failure();
      const receipts=body.receipts.map(value=>{
        if(!(exact(value,['notice','reservation','outcome'])||exact(value,['notice','reservation','outcome','review']))||![null,'accepted','superseded'].includes(value.outcome))throw failure();
        const notice=noticeMetadata(value.notice),r=value.reservation;
        if(!exact(r,['resource','revision','requestId','runId','expiresAt'])||r.resource!==notice.resource||r.revision!==notice.revision||typeof r.requestId!=='string'||!UUID.test(r.requestId)||typeof r.runId!=='string'||!UUID.test(r.runId)||!timestamp(r.expiresAt)||r.expiresAt<=notice.observedAt)throw failure();
        if(Object.hasOwn(value,'review')&&value.review!==null&&(!reviewMatchesReceipt(value.review,value.outcome,r.expiresAt)||value.review.reviewedAt>Date.now()))throw failure();
        return {notice,reservation:{...r},outcome:value.outcome,...(Object.hasOwn(value,'review')?{review:value.review===null?null:{...value.review}}:{})};
      });
      if(new Set(receipts.map(x=>x.reservation.runId)).size!==receipts.length)throw failure();
      return receipts;
    },
    async listNotices(){
      const body=await request('/notices');
      if(!exact(body,['notices'])||!Array.isArray(body.notices)||body.notices.length>2)throw failure();
      const notices=body.notices.map(noticeMetadata);
      if(new Set(notices.map(x=>x.resource)).size!==notices.length)throw failure();
      return notices;
    },
    async claimNotice(resource,revision,requestId){
      if(!noticeResource(resource)||!Number.isSafeInteger(revision)||revision<1||typeof requestId!=='string'||!UUID.test(requestId))throw failure();
      const body=await request('/notices/claim',{resource,revision,requestId}),r=body?.reservation;
      if(!exact(body,['reservation'])||!exact(r,['resource','revision','requestId','runId','expiresAt'])||r.resource!==resource||r.revision!==revision||r.requestId!==requestId||typeof r.runId!=='string'||!UUID.test(r.runId)||!timestamp(r.expiresAt))throw failure();
      return {...r};
    },
    async ackNotice(runId){
      if(typeof runId!=='string'||!UUID.test(runId))throw failure();
      const body=await request('/notices/ack',{runId});
      if(!exact(body,['outcome'])||!['accepted','superseded'].includes(body.outcome))throw failure();
      return body.outcome;
    },
    async list() {
      const body = await request('/incidents');
      if (!exact(body, ['incidents']) || !Array.isArray(body.incidents) || body.incidents.length > 10) throw failure();
      return body.incidents.map(value => metadata(value));
    },
    async claim(fingerprint, requestId) {
      if (typeof fingerprint !== 'string' || !HASH.test(fingerprint) || typeof requestId !== 'string' || !UUID.test(requestId)) throw failure();
      const body = await request('/claim', { fingerprint, requestId });
      if (!exact(body, ['reservation'])) throw failure();
      const reservation = metadata(body.reservation, true);
      if (reservation.fingerprint !== fingerprint) throw failure();
      return reservation;
    },
    async finish(runId, outcome) {
      if (typeof runId !== 'string' || !UUID.test(runId) || !['diagnosed', 'blocked'].includes(outcome)) throw failure();
      const body = await request('/finish', { runId, outcome });
      if (!exact(body, ['outcome']) || ![outcome, 'superseded'].includes(body.outcome)) throw failure();
      return body.outcome;
    },
  };
}
