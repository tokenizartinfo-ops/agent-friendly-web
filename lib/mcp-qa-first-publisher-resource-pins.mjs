/** Own receiver 7 observed closed on 2026-12-27 after the Worker restoration in 52036429080.
 * Its Access policy required separate removal. This pin attests only to the Worker.
 * A pin is a prerequisite for fresh primary reads, never a resource allocation. */
export const QA_PUBLISHER_RECEIVER_PIN=Object.freeze({
 name:'agent-friendly-web-finite-review-qa',environment:'production',entrypoint:'FiniteDossierReviews',
 versionId:'bb5fc6cc-db92-411f-b95f-28928c068169',deploymentId:'c9a9724c-4118-43b9-97d1-d872e4c74c62',
 module:Object.freeze({name:'index.mjs',bytes:105010,sha256:'9feca9c1979e1be218832ed8b7c12a35c2b0f2c216df88abf26d1d0a738103f7'})
});
