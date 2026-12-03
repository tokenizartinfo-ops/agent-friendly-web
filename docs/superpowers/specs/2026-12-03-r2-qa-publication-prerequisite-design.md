# Exact R2 candidate prerequisite for QA publication review

Base: b4991634f551ea20c06dac6fedc7b86c02eb9e95 (PR 771).

The requested block binds independent pre-entry evidence and the exact signed R2 candidate to the compiler-owned QA staging module, then reuses the existing QA-only deployed publication comparison. All results remain factual and non-authorizing. No final-package qualification, nominal seed, native initial-entry or armed-closure check changes.

Approaches: do not relax qualifyFiniteSourcePackage (it deliberately fails pending native qualification). Do not treat a serializable receipt as effect authority. Implement a separate read-only prerequisite that performs verification itself, compares the QA descriptor from the inspected ZIP with compiler staging, and checks the already published QA role. This is the implementation choice delegated by the request.

Trust limit: archived evidence must be retrieved independently from primary APIs by the trusted controller. The bootstrap reads an already deployed QA; it is not an initial publisher. This block will not mount a new mutating command or manufacture a publication capability. A trusted, one-shot initial QA publisher with current baseline/rollback and closure lifetime remains a separate prerequisite.

Tests use synthetic historical pins and a real ZIP parser, signed-URL validation, export inspection and pre-entry evidence validation. They do not contact R2, Cloudflare, a receiver or secrets.
