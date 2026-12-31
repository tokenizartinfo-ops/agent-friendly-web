/** Own receiver 7 observed closed on 2026-12-31 after a verified safety restore.
 * The earlier wait job stopped at preflight. This return was independently checked.
 * Temporary Access removal was observed separately. Recheck it on each admission.
 * A pin is a prerequisite for fresh primary reads, never a resource allocation. */
export const QA_PUBLISHER_RECEIVER_PIN=Object.freeze({
 name:'agent-friendly-web-finite-review-qa',environment:'production',entrypoint:'FiniteDossierReviews',
 versionId:'bb5fc6cc-db92-411f-b95f-28928c068169',deploymentId:'bd2b3214-e5ea-467b-abab-8544dd3171b9',
 module:Object.freeze({name:'index.mjs',bytes:105010,sha256:'9feca9c1979e1be218832ed8b7c12a35c2b0f2c216df88abf26d1d0a738103f7'})
});
