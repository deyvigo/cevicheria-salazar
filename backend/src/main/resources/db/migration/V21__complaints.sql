CREATE TABLE complaint_counters (
    year        INTEGER PRIMARY KEY,
    last_number INTEGER NOT NULL CHECK (last_number > 0)
);

CREATE TABLE complaints (
    id                       BIGSERIAL PRIMARY KEY,
    code                     VARCHAR(20)   NOT NULL UNIQUE,
    submission_id            UUID          NOT NULL UNIQUE,
    user_id                  BIGINT REFERENCES users (id),
    type                     VARCHAR(10)   NOT NULL CHECK (type IN ('RECLAMO', 'QUEJA')),
    first_name               VARCHAR(80)   NOT NULL,
    last_name                VARCHAR(80)   NOT NULL,
    document_type            VARCHAR(12)   NOT NULL CHECK (document_type IN ('DNI', 'CE', 'PASAPORTE')),
    document_number          VARCHAR(12)   NOT NULL,
    phone                    VARCHAR(20)   NOT NULL,
    email                    VARCHAR(254)  NOT NULL,
    is_minor                 BOOLEAN       NOT NULL DEFAULT FALSE,
    guardian_name            VARCHAR(160),
    guardian_document_number VARCHAR(12),
    order_code               VARCHAR(30),
    good_description         VARCHAR(300)  NOT NULL,
    claimed_amount           NUMERIC(10,2) CHECK (claimed_amount >= 0),
    detail                   VARCHAR(2000) NOT NULL,
    request                  VARCHAR(1000) NOT NULL,
    created_at               TIMESTAMPTZ   NOT NULL DEFAULT now(),
    CHECK (NOT is_minor OR (guardian_name IS NOT NULL AND guardian_document_number IS NOT NULL))
);

CREATE INDEX idx_complaints_created_at ON complaints (created_at DESC);
