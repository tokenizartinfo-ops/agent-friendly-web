// The grant used by the prior run lives in its committed canary version.
// Its enabled switches must never flow into the closed rollback material.
export function historicalCanaryArchive(configuration){
 const archived=structuredClone(configuration);
 archived.bindings.find(b=>b.name==='AFW_DOSSIER_EVENTS_ENABLED').text='true';
 return {...archived,id:'bfab580f-4467-4a88-9710-603d66eafeac',urls:[]};
}
