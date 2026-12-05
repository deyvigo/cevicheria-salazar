ALTER TABLE complaints
    ADD COLUMN status       VARCHAR(10) NOT NULL DEFAULT 'PENDIENTE' CHECK (status IN ('PENDIENTE', 'RESPONDIDA')),
    ADD COLUMN response     VARCHAR(3000),
    ADD COLUMN responded_at TIMESTAMPTZ,
    ADD COLUMN responded_by BIGINT REFERENCES users (id),
    ADD CONSTRAINT complaints_response_complete CHECK (
        status = 'PENDIENTE' OR (response IS NOT NULL AND responded_at IS NOT NULL AND responded_by IS NOT NULL));

CREATE INDEX idx_complaints_status_created_at ON complaints (status, created_at DESC);
