import {verifyOperationsServiceIdentity as identity,readOperationsServicePayload as payload} from './operations-service-request-controls.mjs';
import { listPendingIncidents, reserveInvestigation, completeInvestigation } from './operations-consumer.mjs';
import {listCurrentNotices,reserveNotice,acknowledgeNotice,listNoticeReceipts} from './operations-notice-reservation.mjs';
import {usesPreparedFiniteDossierReview} from './mcp-finite-review-preparation.mjs';
import {operationsWindowOpen} from './operations-window.mjs';
import {finishFiniteDossierReview,finiteDossierReviewWorkScope,FINITE_DOSSIER_QA_ORIGIN} from './dossier-supervision-finite-review.mjs';
import {listDossierSignals,claimDossierSignal,finishDossierSignal} from './dossier-supervision.mjs';
import {enrolledDossierRefs} from './dossier-supervision-bridge.mjs';
import {enrolledAssistanceRefs} from './assistance-supervision-delivery.mjs';
import {listAssistanceSignals,claimAssistanceSignal,finishAssistanceSignal} from './assistance-supervision-review.mjs';

export const OPERATIONS_MANAGER_ORIGIN = 'https://operations-manager.agentfriendlyweb.dev';
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function exact(value, fields) { return Object.keys(value).length === fields.length && fields.every(field => Object.hasOwn(value, field) && typeof value[field] === 'string'); }

/** Prepared service-only adapter. No deploy, customer reads, email or arbitrary commands.
 * Config/keySet/limiter are trusted server dependencies, never request arguments.
 */
export function createOperationsServiceControls({ db, config, keySet, limiter, noticeEnv, now = Date.now, bodyTimeoutMs = 1000 }) {
  return async request => {
    if (config?.enabled !== true) return json({ code: 'unavailable' }, 404);
    const url = new URL(request.url);
    const assistancePath=['/assistance','/assistance/claim','/assistance/finish'].includes(url.pathname);
    const sharedAssistanceBudget=noticeEnv?.AFW_OPERATIONS_SHARED_ASSISTANCE_BUDGET_ENABLED==='true';
    const assistanceOpen=()=>operationsWindowOpen(noticeEnv,now())&&noticeEnv?.AFW_ASSISTANCE_SUPERVISION_ENABLED==='true'&&noticeEnv?.AFW_OPERATIONS_SHARED_ASSISTANCE_BUDGET_ENABLED==='true'&&noticeEnv?.AFW_DOSSIER_SUPERVISION_ENABLED!=='true'&&enrolledAssistanceRefs(noticeEnv).length>0;
    if(assistancePath&&!assistanceOpen())return json({code:'unavailable'},404);
    if(!assistancePath&&noticeEnv?.AFW_ASSISTANCE_SUPERVISION_ENABLED==='true')return json({code:'unavailable'},404);
    const dossierPath=['/dossiers','/dossiers/claim','/dossiers/finish'].includes(url.pathname);
    const finiteMode=noticeEnv?.AFW_DOSSIER_FINITE_REVIEW_ENABLED==='true';
    const isolatedReview=noticeEnv?.AFW_DOSSIER_FINITE_REVIEW_ISOLATED==='true';
    if(isolatedReview&&!finiteMode||finiteMode&&!dossierPath)return json({code:'unavailable'},404);
    const policy=noticeEnv?.AFW_DOSSIER_FINITE_REVIEW_POLICY;
    let preparedMode;
    try{preparedMode=finiteMode&&usesPreparedFiniteDossierReview(noticeEnv);}catch{return json({code:'unavailable'},404);}
    if(preparedMode&&(!dossierPath||!isolatedReview||config.origin!==FINITE_DOSSIER_QA_ORIGIN||url.origin!==FINITE_DOSSIER_QA_ORIGIN))return json({code:'unavailable'},404);
    let scope=finiteMode&&!preparedMode?await finiteDossierReviewWorkScope(noticeEnv,config,now):null;
    const dossierOpen=()=>{
      const at=now(),enrolled=enrolledDossierRefs(noticeEnv);
      return operationsWindowOpen(noticeEnv,at)&&noticeEnv?.AFW_DOSSIER_SUPERVISION_ENABLED==='true'&&
       enrolled.length>0&&finiteMode===(noticeEnv?.AFW_DOSSIER_FINITE_REVIEW_ENABLED==='true')&&
       isolatedReview===(noticeEnv?.AFW_DOSSIER_FINITE_REVIEW_ISOLATED==='true')&&
       (!finiteMode||scope&&enrolled.includes(scope.projectRef)&&noticeEnv.AFW_DOSSIER_FINITE_REVIEW_POLICY===policy&&
        scope.startAt<=at&&at<scope.reviewBefore);
    };
    if(dossierPath&&!preparedMode&&!dossierOpen())return json({code:'unavailable'},404);
    // Pilot modes are exclusive: do not silently multiply active work budgets.
    if(!dossierPath&&noticeEnv?.AFW_DOSSIER_SUPERVISION_ENABLED==='true')return json({code:'unavailable'},404);
    const noticePath=['/notices','/notices/claim','/notices/ack','/notices/receipts'].includes(url.pathname);
    if(noticePath&&(!operationsWindowOpen(noticeEnv,now())||noticeEnv?.AFW_OPERATIONS_NOTICES_ENABLED!=='true'||noticeEnv.AFW_OPERATIONS_WATCHDOG_ENABLED!=='true'||noticeEnv.AFW_OPERATIONS_PRODUCER_ENABLED!=='true'))return json({code:'unavailable'},404);
    const read = ['/incidents','/notices','/notices/receipts','/dossiers','/assistance'].includes(url.pathname) && request.method === 'GET';
    const write = ['/claim', '/finish','/notices/claim','/notices/ack','/dossiers/claim','/dossiers/finish','/assistance/claim','/assistance/finish'].includes(url.pathname) && request.method === 'POST';
    const acceptedOrigin=isolatedReview&&finiteMode&&config.origin===FINITE_DOSSIER_QA_ORIGIN?FINITE_DOSSIER_QA_ORIGIN:OPERATIONS_MANAGER_ORIGIN;
    if (url.origin !== acceptedOrigin || url.search || (!read && !write)) return json({ code: 'unavailable' }, 404);
    if (request.headers.has('Origin') || request.headers.has('Sec-Fetch-Site')) return json({ code: 'service_request_required' }, 403);
    if (!await identity(request, config, keySet)) return json({ code: 'service_identity_required' }, 401);
    try {
      if(preparedMode){
        scope=await finiteDossierReviewWorkScope(noticeEnv,config,now);
        if(!dossierOpen())return json({code:'unavailable'},404);
      }
      if (typeof limiter?.limit !== 'function' || !Number.isSafeInteger(bodyTimeoutMs) || bodyTimeoutMs < 10 || bodyTimeoutMs > 3000) return json({ code: 'service_unavailable' }, 503);
      if (!(await limiter.limit({ key: 'afw-operations-consumer' })).success) return json({ code: 'try_later' }, 429);
      const primary = db.withSession ? db.withSession('first-primary') : db;
      const notices={...noticeEnv,OPERATIONS_STATE_DB:primary};
      if(assistancePath){
        if(!assistanceOpen())return json({code:'unavailable'},404);
        const allowed=enrolledAssistanceRefs(noticeEnv);
        if(read){const signals=await listAssistanceSignals(primary,allowed);return assistanceOpen()?json({signals}):json({code:'unavailable'},404);}
        let body;try{body=await payload(request,bodyTimeoutMs);}catch(error){return json({code:'invalid_request'},error.status??400);}
        if(!assistanceOpen())return json({code:'unavailable'},404);
        if(url.pathname==='/assistance/claim'){
          if(!exact(body,['eventId','requestId'])||!/^[0-9a-f]{64}$/.test(body.eventId)||!UUID.test(body.requestId))return json({code:'invalid_request'},400);
          const row=await primary.prepare('SELECT project_ref FROM assistance_supervision_events WHERE event_id=?').bind(body.eventId).first();
          if(!row||!allowed.includes(row.project_ref)||!assistanceOpen())return json({code:'not_claimed'},409);
          const time=now();const reservation=await claimAssistanceSignal(primary,body.eventId,body.requestId,time,{expiresAt:Math.min(time+300000,Date.parse(noticeEnv.AFW_OPERATIONS_WINDOW_EXPIRES_AT))});
          if(!assistanceOpen())return json({code:'unavailable'},404);
          return reservation?json({reservation}):json({code:'not_claimed'},409);
        }
        if(!exact(body,['runId','outcome'])||!UUID.test(body.runId)||!['reviewed','intervention_required'].includes(body.outcome))return json({code:'invalid_request'},400);
        const row=await primary.prepare('SELECT e.project_ref FROM assistance_supervision_runs r JOIN assistance_supervision_events e ON e.event_id=r.event_id WHERE r.run_id=?').bind(body.runId).first();
        if(!row||!allowed.includes(row.project_ref)||!assistanceOpen())return json({code:'not_completed'},409);
        const outcome=await finishAssistanceSignal(primary,body.runId,body.outcome,now());
        if(!assistanceOpen())return json({code:'unavailable'},404);
        return outcome?json({outcome}):json({code:'not_completed'},409);
      }
      if(dossierPath){
        if(!dossierOpen())return json({code:'unavailable'},404);
        const allowed=enrolledDossierRefs(noticeEnv);
        if(read){
          const signals=await listDossierSignals(primary,allowed,scope);
          if(!dossierOpen())return json({code:'unavailable'},404);
          if(preparedMode&&signals.length){
            if(signals.length!==1||signals[0].eventId!==scope.eventId)return json({code:'unavailable'},404);
            return json({signals,review:{eventId:scope.eventId,executionHash:scope.executionHash}});
          }
          return json({signals});
        }
        let body;try{body=await payload(request,bodyTimeoutMs);}catch(error){return json({code:'invalid_request'},error.status??400);}
        if(!dossierOpen())return json({code:'unavailable'},404);
        if(url.pathname==='/dossiers/claim'){
          if(!exact(body,['eventId','requestId'])||!/^[0-9a-f]{64}$/.test(body.eventId)||!UUID.test(body.requestId))return json({code:'invalid_request'},400);
          if(scope&&body.eventId!==scope.eventId)return json({code:'not_claimed'},409);
          const row=await primary.prepare('SELECT project_ref FROM dossier_supervision_events WHERE event_id=?').bind(body.eventId).first();
          if(!row||!allowed.includes(row.project_ref)||!dossierOpen())return json({code:'not_claimed'},409);
          // The dedicated D1 uses its own dossier reservation fence.
          // Deploy this profile only on the isolated finite review receiver.
          const reservation=await claimDossierSignal(primary,body.eventId,body.requestId,now(),{
            sharedBudget:!isolatedReview,sharedAssistanceBudget:!isolatedReview&&sharedAssistanceBudget,scope,
          });
          if(scope&&!dossierOpen())return json({code:'unavailable'},404);
          return reservation?json({reservation}):json({code:'not_claimed'},409);
        }
        if(Object.hasOwn(body,'review')){
          const receipt=await finishFiniteDossierReview({db:primary,env:noticeEnv,config,body,now,dossierOpen,allowed});
          return receipt?json({outcome:'reviewed',receipt}):json({code:'not_completed'},409);
        }
        if(!exact(body,['runId','outcome'])||!UUID.test(body.runId)||!['reviewed','intervention_required'].includes(body.outcome))return json({code:'invalid_request'},400);
        if(scope)return json({code:'not_completed'},409);
        const row=await primary.prepare('SELECT e.project_ref FROM dossier_supervision_runs r JOIN dossier_supervision_events e ON e.event_id=r.event_id WHERE r.run_id=?').bind(body.runId).first();
        if(!row||!allowed.includes(row.project_ref)||!dossierOpen())return json({code:'not_completed'},409);
        const outcome=await finishDossierSignal(primary,body.runId,body.outcome,now());return outcome?json({outcome}):json({code:'not_completed'},409);
      }
      if(url.pathname==='/notices/receipts')return json({receipts:await listNoticeReceipts(notices,{now:now()})});
      if(url.pathname==='/notices')return json({notices:await listCurrentNotices(notices,{now:now()})});
      if (read) return json({ incidents: await listPendingIncidents(primary, now()) });
      let body;
      try { body = await payload(request, bodyTimeoutMs); }
      catch (error) { return json({ code: 'invalid_request' }, error.status ?? 400); }
      if(url.pathname==='/notices/claim'){
        if(Object.keys(body).length!==3||!['afw_delegated_canary','afw_delegated_real_pilot'].includes(body.resource)||!Number.isSafeInteger(body.revision)||body.revision<1||typeof body.requestId!=='string'||!UUID.test(body.requestId))return json({code:'invalid_request'},400);
        const reservation=await reserveNotice(notices,{...body,now:now()});return reservation?json({reservation}):json({code:'not_claimed'},409);
      }
      if(url.pathname==='/notices/ack'){
        if(!exact(body,['runId'])||!UUID.test(body.runId))return json({code:'invalid_request'},400);
        const outcome=await acknowledgeNotice(notices,body.runId,{now:now()});return outcome?json({outcome}):json({code:'not_completed'},409);
      }
      if (url.pathname === '/claim') {
        if (!exact(body, ['fingerprint', 'requestId']) || !/^[0-9a-f]{64}$/.test(body.fingerprint) || !UUID.test(body.requestId)) return json({ code: 'invalid_request' }, 400);
        const reservation = await reserveInvestigation(primary, body.fingerprint, now(), body.requestId,{sharedNoticeBudget:noticeEnv?.AFW_OPERATIONS_NOTICES_ENABLED==='true'||noticeEnv?.AFW_OPERATIONS_SHARED_BUDGET_ENABLED==='true',sharedAssistanceBudget});
        return reservation ? json({ reservation }) : json({ code: 'not_claimed' }, 409);
      }
      if (!exact(body, ['runId', 'outcome']) || !UUID.test(body.runId) || !['diagnosed', 'blocked'].includes(body.outcome)) return json({ code: 'invalid_request' }, 400);
      const outcome = await completeInvestigation(primary, body.runId, body.outcome, now());
      return outcome ? json({ outcome }) : json({ code: 'not_completed' }, 409);
    } catch { return json({ code: 'temporarily_unavailable' }, 503); }
  };
}
