import {encodeFiniteInitialCapsule,sealFiniteInitialCapsule} from './mcp-qa-finite-initial-capsule-records.mjs';
import {encodeFiniteInitialEntry} from './mcp-qa-finite-initial-entry-records.mjs';
import {encodeFiniteInitialMaterialRecord} from './mcp-qa-finite-initial-material-records.mjs';
import {FINITE_INITIAL_CLEANUP_KINDS,encodeFiniteInitialCleanupRecord} from './mcp-qa-finite-initial-cleanup-records.mjs';
import {finitePublicProfileTemplate} from './mcp-qa-finite-profile.mjs';
import {finiteActivationConfigurationHash} from './mcp-activation-observer.mjs';
import {encodeFinitePreparationCleanupRecord as encodeEnrollment,decodeFinitePreparationCleanupRecord as decodeEnrollment} from './mcp-qa-finite-preparation-cleanup-records.mjs';
import {encodeFinitePreparationRecord as encode,decodeFinitePreparationRecord as decode,hashFinitePreparationRecord as hash,hashFiniteOwnerEvidence as evidence,hashFiniteOwnerPreparationProject as projectHash} from './mcp-qa-finite-preparation-records.mjs';
import {initialOwn as own,initialCanonical as canonical,initialFields as fields} from './mcp-qa-finite-initial-material-records.mjs';
const fail=()=>{throw Error('Finite preparation enrollment facts unavailable');};
const record=(kind,v)=>decode(kind,encode(kind,v));
/** Original enrollment linkage DATA only; no cleanup/phase option or permission. */
export function qualifyFinitePreparationEnrollmentFacts(input){
 if(arguments.length!==1)fail();fields(input,['anchors','enrollment','ack','preconnection','sourceSnapshot','stageApproval','approval','ticket','ticketUse','projectRef']);
 const a=own(input.anchors);fields(a,['capsule','entry','claim','selector','materialAck','material','plan','state','zero','records','actorId','alarm','anchors']);
 encodeFiniteInitialEntry(a.entry);
 for(const [name,kind]of [['claim','InitialClaim'],['selector','InitialSelector'],['materialAck','InitialAck'],['material','InitialMaterial']])encodeFiniteInitialMaterialRecord(kind,a[name]);
 for(const [name,value]of Object.entries(a.records)){if(!Object.hasOwn(FINITE_INITIAL_CLEANUP_KINDS,name))fail();encodeFiniteInitialCleanupRecord(FINITE_INITIAL_CLEANUP_KINDS[name],value);}
 encodeFiniteInitialCleanupRecord('Plan',a.plan);encodeFiniteInitialCleanupRecord('State',a.state);encodeFiniteInitialCleanupRecord('State',a.zero);
 if(canonical(a.plan)!==canonical(a.records.plan)||canonical(a.state)!==canonical(a.records.state)||encodeFiniteInitialCapsule(a.capsule)!==encodeFiniteInitialCapsule(sealFiniteInitialCapsule({entry:a.entry,claim:a.claim,selector:a.selector,materialAck:a.materialAck,material:a.material,plan:a.plan,state:a.zero,arm:a.records['arm-ack'],send:a.records['activation-send'],activationAck:a.records['activation-ack'],completion:a.records['activation-completion'],recordedAt:a.capsule.recordedAt})))fail();
 const enrollment=decodeEnrollment('Enrollment',encodeEnrollment('Enrollment',input.enrollment)),ack=input.ack===null?null:decodeEnrollment('Ack',encodeEnrollment('Ack',input.ack));
 validateLinks(a,input,enrollment,ack);
 return Object.freeze({enrollment,ack});
}

// Pure consistency check for the archive. It cannot return active facts,
// substitute for the live plan validation above or issue a permission.
export function validateHistoricalChoice({capsule,material,plan,actorId,arm,completion},input){
 if(!input.enrollment&&input.ack)fail();
 validateLinks({capsule,material,plan,actorId,zero:{recordHash:arm.stateHash},
  records:{'arm-ack':arm,'activation-completion':completion}},input,input.enrollment,input.ack);
}
function validateLinks(a,input,enrollment,ack){
 const pre=record('Preconnection',input.preconnection),snapshot=record('OwnerSourceSnapshot',input.sourceSnapshot),stage=record('StageApproval',input.stageApproval),approval=record('ConfigurationApproval',input.approval),ticket=record('Ticket',input.ticket),use=record('TicketUse',input.ticketUse),map=record('ProjectRef',input.projectRef),source=snapshot.source,selection=a.material.ownerSelection;
 const {capsule:c,plan:p,zero,records:r}=a;
 const expected={capsuleHash:c.capsuleHash,planHash:p.recordHash,armAckHash:r['arm-ack'].recordHash,activationCompletionHash:r['activation-completion'].recordHash,entryHash:c.entryHash,materialHash:c.materialHash,actorId:a.actorId};
 for(const k of ['sourceRevision','sourceTree','qaVersionId','initialInstanceId','preconnectionId','I0','C0','C1'])expected[k]=c[k];
 for(const k of ['readerId','publisherId','readerExpiresAt','publisherExpiresAt','manifestHash','baselineVersionId','baselineDeploymentId'])expected[k]=p[k];
 if(enrollment)for(const [k,v]of Object.entries(expected))if(enrollment[k]!==v)fail();
 if(ack&&(ack.enrollmentHash!==enrollment.recordHash||ack.stateHash!==zero.recordHash||ack.alarmAt!==c.C0||ack.acknowledgedAt<enrollment.issuedAt||ack.acknowledgedAt>=enrollment.deadline))fail();
 const realm=evidence('realm',{...source.access,origin:source.origin}),subject=evidence('subject',{accessRealmHash:realm,subject:pre.owner.subject});
 if(ticket.preconnectionId!==c.preconnectionId||ticket.action!=='connection'||ticket.connectionRef!==null||ticket.ticketHash!==snapshot.initialTicketHash||ticket.sourceRevision!==c.sourceRevision||map.preconnectionId!==c.preconnectionId||map.sourceRevision!==c.sourceRevision||map.projectId!==source.project.projectId||map.revision!==source.project.revision||map.subjectHash!==subject||ticket.subjectHash!==subject||ticket.expiresAt>map.expiresAt||approval.expiresAt>ticket.expiresAt||use.ticketHash!==ticket.ticketHash||use.recordHash!==approval.csrfReceiptHash||approval.csrfReceiptHash!==evidence('decision',{ticket,decision:'approve',projectHash:projectHash(pre.project),goal:source.goal,clientId:pre.clientId,approvedAt:approval.approvedAt,expiresAt:approval.expiresAt})||use.consumedAt<approval.approvedAt||enrollment&&(enrollment.issuedAt<use.consumedAt||
 enrollment.ownerSourceHash!==snapshot.sourceHash||enrollment.preconnectionHash!==pre.recordHash||enrollment.stageApprovalHash!==hash('StageApproval',stage)||enrollment.configurationApprovalHash!==hash('ConfigurationApproval',approval))||pre.approvalHash!==stage.approvalHash||pre.preconnectionId!==c.preconnectionId||snapshot.preconnectionId!==c.preconnectionId||stage.preconnectionId!==c.preconnectionId||stage.stage!=='connection'||stage.ticketHash!==snapshot.initialTicketHash||
 source.qaNamespaceId!==finitePublicProfileTemplate('qaLive').bindings.find(b=>b.name==='AFW_INDEPENDENT_CLOSURE').namespace_id||source.phase!=='closed_ui'||source.actorId!==a.actorId||source.sourceRevision!==c.sourceRevision||source.qaVersionId!==c.qaVersionId||source.window.startedAt!==c.I0||source.window.expiresAt!==c.C0||source.currentPublication.stage!==null||source.currentPublication.versionId!==c.activatedVersionId||source.currentPublication.deploymentId!==c.activatedDeploymentId||
 pre.sourceRevision!==source.sourceRevision||stage.sourceRevision!==source.sourceRevision||approval.sourceRevision!==source.sourceRevision||pre.actorId!==a.actorId||pre.owner.subject!==selection.subject||pre.owner.accessRealmHash!==realm||approval.subjectHash!==subject||projectHash(pre.project)!==projectHash(source.project)||projectHash(source.project)!==projectHash(selection.project)||approval.projectHash!==projectHash(pre.project)||pre.clientId!==source.clientId||approval.clientId!==pre.clientId||source.clientId!==selection.clientId||pre.resource!==source.resource||source.resource!==selection.resource||canonical(source.access)!==canonical(selection.access)||source.goal!==selection.goal||pre.baselineHash!==evidence('baseline',source.initialBaseline)||
 source.initialBaseline.versionId!==c.activatedVersionId||source.initialBaseline.deploymentId!==c.activatedDeploymentId||source.initialBaseline.moduleHash!==c.moduleHash||source.initialBaseline.bindingsHash!==c.bindingsHash||source.initialBaseline.configurationHash!==finiteActivationConfigurationHash(p.configuration)||enrollment&&(enrollment.issuedAt<pre.startedAt||enrollment.deadline>Math.min(pre.expiresAt,pre.owner.accessExpiresAt,approval.expiresAt)))fail();

 if(stage.approvalHash!==hash('ConfigurationApproval',approval)||approval.approvedAt<ticket.createdAt||approval.approvedAt<pre.startedAt||pre.startedAt<c.I0||pre.expiresAt>c.C0||use.consumedAt>=approval.expiresAt)fail();
}
