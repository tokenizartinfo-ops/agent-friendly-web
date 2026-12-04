-- Dedicated finite receiver only. No dossier contents or signing material.
CREATE TABLE IF NOT EXISTS dossier_supervision_finite_preparations (
 intent_id TEXT PRIMARY KEY NOT NULL,
 event_id TEXT UNIQUE NOT NULL,
 execution_hash TEXT UNIQUE NOT NULL,
 context TEXT NOT NULL,
 prepared_at INTEGER NOT NULL CHECK(prepared_at>=start_at AND prepared_at<read_before),
 start_at INTEGER NOT NULL CHECK(start_at>=0),
 read_before INTEGER NOT NULL CHECK(read_before>start_at)
);
CREATE TRIGGER IF NOT EXISTS dossier_supervision_finite_preparation_no_update
 BEFORE UPDATE ON dossier_supervision_finite_preparations
 BEGIN SELECT RAISE(ABORT,'immutable_finite_preparation'); END;
CREATE TRIGGER IF NOT EXISTS dossier_supervision_finite_preparation_no_delete
 BEFORE DELETE ON dossier_supervision_finite_preparations
 BEGIN SELECT RAISE(ABORT,'immutable_finite_preparation'); END;
