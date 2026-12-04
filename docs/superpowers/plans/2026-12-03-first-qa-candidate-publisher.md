# First QA candidate publisher

Base: 15f10e0cc3bf0f5c9c0c277b20fb05e3a5751813, same PR 772. Source-only implementation; the primary chat alone authorizes live execution. PR title/body must not be changed.

- [x] Add a dedicated exact owner command and durable claim domain, retaining the original lifecycle nominal/cleanup clocks.
- [x] Add an opaque preparation that uses actual compiler staging, independently retrieved pre-entry evidence and exact R2 ZIP verification. Validate signer with the existing custody predicate. No serialized receipt becomes authority.
- [x] Project only QA upload data from the approved QA profile and verified closed baselines. Reuse existing resource identities; inherit QA secrets by version. Missing resource backing blocks before claim/upload.
- [x] Reuse the closed lifecycle controller's one-shot upload, activation and owned rollback, with an independent published-QA readback that never claims closed QA or relaxes the closed reader.
- [x] Wire a normal fixed CLI/workflow with a read-only preparation mode. No real commands or deployment are executed here.
- [x] Test source/QA mismatch, signer, duplicate/unknown claim, source drift, successful publication, owned rollback and foreign pointer refusal. Run Node 22.23.4 directed checks and GitHub full CI in parallel. Record the exact head, invocability and remaining gates.

Receipt: docs/AFW-FIRST-QA-CANDIDATE-PUBLISHER-2026-12-03.es.md. Verification results are recorded there and in the final chat receipt; no live execution.
