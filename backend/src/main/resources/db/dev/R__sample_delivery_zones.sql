-- Dev-only sample delivery zones so checkout can price deliveries on a fresh database; idempotent by name,
-- so zones edited from /admin are kept as they are.
INSERT INTO delivery_zones (name, price, color, area)
VALUES
    ('San Juan de Miraflores', 5.00, 'aji', ST_GeomFromText(
        'POLYGON((-76.961632 -12.181482, -76.987411 -12.170932, -76.993723 -12.158355, -76.987168 -12.134621,'
        ' -76.956822 -12.132723, -76.941771 -12.149336, -76.944441 -12.163101, -76.961632 -12.181482))', 4326)),
    ('Villa El Salvador', 8.00, 'celeste', ST_GeomFromText(
        'POLYGON((-76.949658 -12.18978, -76.930877 -12.179603, -76.920874 -12.18978, -76.916587 -12.197961,'
        ' -76.922712 -12.204944, -76.907197 -12.206341, -76.908218 -12.212925, -76.909238 -12.234472,'
        ' -76.919649 -12.244248, -76.94333 -12.23527, -76.969256 -12.226492, -76.977217 -12.218312,'
        ' -76.971297 -12.19377, -76.949658 -12.18978))', 4326))
ON CONFLICT ((lower(name))) DO NOTHING;
