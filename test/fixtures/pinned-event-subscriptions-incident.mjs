export function pinnedEventSubscriptionsIncident(){
 const workers={id:'57srcl8zcn7c',name:'Workers'},queues={id:'3z7cmdfch5kb',name:'Queues'};
 return {id:'0ocqieaifg7h',name:'Changes to Cloudflare Workers are not producing Event Subscription events',
  status:'identified',updated_at:'2026-11-11T05:05:06.331Z',components:[workers,queues],
  incident_updates:[
  {
    "id": "tsd2wb2nx1mq",
    "status": "identified",
    "body": "The issue has been identified and a fix is being implemented.",
    "incident_id": "0ocqieaifg7h",
    "created_at": "2026-11-11T05:05:06.331Z",
    "updated_at": "2026-11-11T05:05:06.331Z",
    "display_at": "2026-11-11T05:05:06.331Z",
    "affected_components": null
  },
  {
    "id": "rxfxlvk6bnk3",
    "status": "investigating",
    "body": "Changes to Cloudflare Workers are temporarily not producing Event Subscription events. We have intentionally disabled this feature due to an on-going issue. We are actively working to restore it, but this, regrettably, may take a while. Changes to Workers themselves are working normally. Already deployed Workers are entirely unaffected.",
    "incident_id": "0ocqieaifg7h",
    "created_at": "2026-11-10T01:53:58.905Z",
    "updated_at": "2026-11-10T01:53:58.905Z",
    "display_at": "2026-11-10T01:53:58.905Z",
    "affected_components": [
      {
        "code": "3z7cmdfch5kb",
        "name": "Developer Services - Queues",
        "old_status": "operational",
        "new_status": "degraded_performance"
      },
      {
        "code": "57srcl8zcn7c",
        "name": "Developer Services - Workers",
        "old_status": "operational",
        "new_status": "degraded_performance"
      }
    ]
  }
]};
}
