import {createHash} from 'node:crypto';

// Cloudflare support case 02447797 scoped this update to Workers events delivered through Queues.
const components=Object.freeze({'57srcl8zcn7c':'Workers','3z7cmdfch5kb':'Queues'});

export function isKnownQueueIncident(incident){
 const names=incident.components;
 return incident.id==='0ocqieaifg7h'&&incident.status==='identified'&&
  incident.updated_at==='2026-11-11T05:05:06.331Z'&&
  incident.name==='Changes to Cloudflare Workers are not producing Event Subscription events'&&
  Array.isArray(names)&&names.length===2&&
  Object.entries(components).every(([id,name])=>names.some(c=>c?.id===id&&c.name===name));
}


export function isDirectQaQueueIncident(incident){
 if(!isKnownQueueIncident(incident)||!Array.isArray(incident.incident_updates)||
    incident.incident_updates.length!==2||
    incident.components.some(({id,code})=>code!==undefined&&id!==code))return false;
 const updates=incident.incident_updates.map(update=>{
  const {id,status,body,incident_id,created_at,updated_at,display_at,affected_components}=update;
  if(affected_components!==null&&(!Array.isArray(affected_components)||affected_components.length!==2))return null;
  const components=affected_components?.map(({code,name,old_status,new_status,id})=>
   id===undefined||id===code?{code,name,old_status,new_status}:null)??null;
  return {id,status,body,incident_id,created_at,updated_at,display_at,affected_components:components};
 });
 // Include the original update text, times and component changes in the pin.
 // A changed incident requires new evidence before this narrow preflight passes.
 return createHash('sha256').update(JSON.stringify(updates)).digest('hex')===
  '9509ecaacfa0dd77b360a49d13dc35fce2f1bdcdb0755eb8ab270f7624b0c12e';
}

