-- Dev and demo sample carousel; the photos live in seed-images/hero/ and are uploaded under the same key.
-- Only fills an empty carousel, so changes made from /admin survive when this script runs again.
INSERT INTO hero_slides (small_path, large_path, position)
SELECT 'seed-images/hero/hero-' || n || '-1200.webp', 'seed-images/hero/hero-' || n || '-2000.webp', n - 1
FROM generate_series(1, 3) AS n
WHERE NOT EXISTS (SELECT 1 FROM hero_slides);
