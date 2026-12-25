-- Gives every rabbit and pair whose address no longer fits its name a new one,
-- by the same rules as src/lib/slug.ts. Addresses that fit stay as they are.
DO $$
DECLARE
  item record;
  wanted text;
  number integer;
BEGIN
  CREATE TEMP TABLE renamed ON COMMIT DROP AS
  SELECT kind, id, created_at, slug,
    coalesce(
      nullif(
        trim(both '-' from regexp_replace(
          regexp_replace(normalize(lower(name), NFKD), '[\u0300-\u036f]', '', 'g'),
          '[^a-z0-9]+', '-', 'g'
        )),
        ''
      ),
      'rabbit'
    ) AS base
  FROM (
    SELECT 'rabbit' AS kind, id, created_at, slug, name FROM rabbits
    UNION ALL
    SELECT 'pair', pairs.id, pairs.created_at, pairs.slug,
      male.name || ' and ' || female.name
    FROM pairs
    JOIN rabbits male ON male.id = pairs.male_id
    JOIN rabbits female ON female.id = pairs.female_id
  ) named;
  DELETE FROM renamed WHERE slug ~ ('^' || base || '(-[0-9]+)?$');

  -- Out of the way first: one may need the address another is leaving.
  UPDATE rabbits SET slug = id::text
  WHERE id IN (SELECT id FROM renamed WHERE kind = 'rabbit');
  UPDATE pairs SET slug = id::text
  WHERE id IN (SELECT id FROM renamed WHERE kind = 'pair');

  FOR item IN SELECT * FROM renamed ORDER BY created_at, id LOOP
    wanted := item.base;
    number := 1;
    IF item.kind = 'rabbit' THEN
      WHILE EXISTS (SELECT 1 FROM rabbits WHERE slug = wanted) LOOP
        number := number + 1;
        wanted := item.base || '-' || number;
      END LOOP;
      UPDATE rabbits SET slug = wanted WHERE id = item.id;
    ELSE
      WHILE EXISTS (SELECT 1 FROM pairs WHERE slug = wanted) LOOP
        number := number + 1;
        wanted := item.base || '-' || number;
      END LOOP;
      UPDATE pairs SET slug = wanted WHERE id = item.id;
    END IF;
  END LOOP;
END $$;
--> statement-breakpoint
UPDATE settings SET city_ur = 'اسلام آباد'
WHERE city_ur = '' AND lower(trim(city)) = 'islamabad';
