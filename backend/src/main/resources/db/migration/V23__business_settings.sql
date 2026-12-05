CREATE TABLE business_settings (
    id               SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    about            VARCHAR(500),
    legal_name       VARCHAR(150),
    ruc              VARCHAR(11),
    address          VARCHAR(200),
    phone            VARCHAR(30),
    hours            VARCHAR(200),
    complaints_email VARCHAR(254),
    updated_at       TIMESTAMPTZ,
    updated_by       BIGINT REFERENCES users (id)
);

INSERT INTO business_settings (id, about)
VALUES (1, 'Cevichería Salazar prepara ceviches, chicharrones y bebidas para disfrutar en casa. Haz tu pedido en línea y recíbelo en tu puerta o pasa a recogerlo a nuestro local.');
