# R2 QA publication prerequisite implementation plan

Goal: bind the exact candidate ZIP and independent evidence to QA-only publication comparison without effect authority.

Architecture: extend candidate inspection with an optional exact QA descriptor comparison; add a read-only composition that validates evidence, snapshots compiler staging and invokes the existing QA publication reader. Final/nominal/closure code stays intact.

Spec: ../specs/2026-12-03-r2-qa-publication-prerequisite-design.md

- [ ] Add failing tests for exact ZIP plus independent receipt and divergent revision, ZIP, receipt and QA descriptor.
- [ ] Implement descriptor comparison and read-only composition; preserve existing return contracts by default.
- [ ] Run focused tests, full suite, lint and build; report failures by name.
- [ ] Record trust-boundary limitation and next control; commit, push AFW branch and open draft PR if checks pass.
