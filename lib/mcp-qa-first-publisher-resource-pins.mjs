/** Own receiver 7 observed closed on 2027-01-02 after automatic return in 53326422001.
 * Worker and policy writes were acknowledged. The job failed during policy readback.
 * The closed version and policy removal were independently confirmed. Recheck both.
 * A pin is a prerequisite for fresh primary reads, never a resource allocation. */
export const QA_PUBLISHER_RECEIVER_PIN=Object.freeze({
 name:'agent-friendly-web-finite-review-qa',environment:'production',entrypoint:'FiniteDossierReviews',
 versionId:'bb5fc6cc-db92-411f-b95f-28928c068169',deploymentId:'cd736adb-45e4-4545-bb32-09ba1ae6603e',
 module:Object.freeze({name:'index.mjs',bytes:105010,sha256:'9feca9c1979e1be218832ed8b7c12a35c2b0f2c216df88abf26d1d0a738103f7'})
});
