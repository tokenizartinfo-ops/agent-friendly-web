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
 if(!isKnownQueueIncident(incident)||!Array.isArray(incident.incident_updates))return false;
 const seen=new Set();
 for(const update of incident.incident_updates){
  if(!update||typeof update!=='object'||Array.isArray(update))return false;
  const affected=update.affected_components;
  if(affected==null)continue;
  if(!Array.isArray(affected))return false;
  for(const component of affected){
   if(!component||!Object.hasOwn(components,component.code)||component.name!=='Developer Services - '+components[component.code]||
     component.id!==undefined&&component.id!==component.code)return false;
   seen.add(component.code);
  }
 }
 return seen.size===Object.keys(components).length;
}
