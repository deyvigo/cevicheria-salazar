CREATE TABLE hero_slides (
    id BIGSERIAL PRIMARY KEY,
    small_path VARCHAR(255) NOT NULL,
    large_path VARCHAR(255) NOT NULL,
    position INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_hero_slides_position ON hero_slides (position);
