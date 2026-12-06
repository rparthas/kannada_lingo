-- Spoken answer evaluation results for speaking attempts.
-- transcript and confidence already exist; add the evaluation status
-- and the serialized evaluation result (JSON).

ALTER TABLE speaking_attempts ADD COLUMN status TEXT;
ALTER TABLE speaking_attempts ADD COLUMN evaluation_json TEXT;
