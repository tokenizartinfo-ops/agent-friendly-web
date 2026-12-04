import { pathToFileURL } from 'node:url';
import { createOperationsClient } from '../lib/operations-client.mjs';
import {runNoticeCycle} from '../lib/operations-notice-cycle.mjs';

export async function runOperationsClient(args, env = process.env, {fetchImpl,onDiagnostic} = {}) {
  const client = createOperationsClient({ env, onDiagnostic, ...(fetchImpl?{fetchImpl}:{}) });
  if(args.length===1&&args[0]==='dossier-list')return {signals:await client.listDossiers()};
  if(args.length===1&&args[0]==='dossier-review-list')return {signals:await client.listDossierReviews()};
  if(args.length===3&&args[0]==='dossier-review-claim')return {reservation:await client.claimDossierReview(args[1],args[2])};
  if(args.length===3&&args[0]==='dossier-claim')return {reservation:await client.claimDossier(args[1],args[2])};
  if(args.length===5&&['dossier-review-finish','dossier-prepared-review-finish'].includes(args[0])){
    const [command,runId,eventId,executionHash,resultHash]=args;
    const review={eventId,executionHash,resultHash};
    const receipt=command==='dossier-prepared-review-finish'
      ?await client.finishPreparedDossierReview(runId,review):await client.finishDossierReview(runId,review);
    return {receipt};
  }
  if(args.length===3&&args[0]==='dossier-finish')return {outcome:await client.finishDossier(args[1],args[2])};
  if(args.length===1&&args[0]==='assistance-list')return {signals:await client.listAssistance()};
  if(args.length===3&&args[0]==='assistance-claim')return {reservation:await client.claimAssistance(args[1],args[2])};
  if(args.length===3&&args[0]==='assistance-finish')return {outcome:await client.finishAssistance(args[1],args[2])};
  if(args.length===1&&args[0]==='notice-cycle')return runNoticeCycle(client);
  if(args.length===1&&args[0]==='notice-receipts')return {receipts:await client.listNoticeReceipts()};
  if(args.length===1&&args[0]==='notice-list')return {notices:await client.listNotices()};
  if(args.length===4&&args[0]==='notice-claim'&&['afw_delegated_canary','afw_delegated_real_pilot'].includes(args[1])&&/^[1-9][0-9]*$/.test(args[2])&&Number.isSafeInteger(Number(args[2]))&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(args[3]))return {reservation:await client.claimNotice(args[1],Number(args[2]),args[3])};
  if(args.length===2&&args[0]==='notice-ack'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(args[1]))return {outcome:await client.ackNotice(args[1])};
  if (args.length === 1 && args[0] === 'list') return { incidents: await client.list() };
  if (args.length === 3 && args[0] === 'claim') return { reservation: await client.claim(args[1], args[2]) };
  if (args.length === 3 && args[0] === 'finish') return { outcome: await client.finish(args[1], args[2]) };
  throw new Error('Invalid operational command');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), diagnostics = args[0] === '--diagnostics';
  if (diagnostics) args.shift();
  const onDiagnostic = diagnostics ? value => process.stderr.write(JSON.stringify({ diagnostic: value }) + '\n') : undefined;
  try { process.stdout.write(JSON.stringify(await runOperationsClient(args, process.env, { onDiagnostic })) + '\n'); }
  catch { process.stderr.write('Operational request unavailable\n'); process.exitCode = 1; }
}
