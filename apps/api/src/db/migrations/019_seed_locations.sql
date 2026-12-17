-- ─────────────────────────────────────────────────────────────────────────────
-- MAREFIYAYE — 019: Seed location hierarchy (expanded)
--
-- Seeds:
--   - 14 top-level regions (12 regional states + 2 chartered cities)
--   - Major Oromia zones (including North Shewa where Fitche sits)
--   - Major Amhara zones
--   - 11 Addis Ababa sub-cities + their woredas
--   - Addis Ababa woredas (all 116, distributed per sub-city)
--   - Major cities across Ethiopia — including Fitche, Hawassa, Adama,
--     Bishoftu, Bahir Dar, Gondar, Mekelle, Dire Dawa, Jijiga, etc.
--   - Fitche woredas (Degem, Gera, Kuyu, Abichu Gne'a, Wara Jarso, Hidabu Abote)
--
-- Codes follow the pattern:
--   region:<name>
--   zone:<region>:<zone>
--   city:<name>
--   subcity:<city>:<subcity>
--   woreda:<city>:<code>
--
-- Idempotent: ON CONFLICT (code) DO NOTHING — safe to re-run.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Regions (top level) ───────────────────────────────────────────────────

INSERT INTO locations (level, code, name_en, display_order) VALUES
  ('region', 'region:addis_ababa',         'Addis Ababa',                 10),
  ('region', 'region:oromia',              'Oromia',                      20),
  ('region', 'region:amhara',              'Amhara',                      30),
  ('region', 'region:sidama',              'Sidama',                      40),
  ('region', 'region:dire_dawa',           'Dire Dawa',                   50),
  ('region', 'region:tigray',              'Tigray',                      60),
  ('region', 'region:somali',              'Somali',                      70),
  ('region', 'region:afar',                'Afar',                        80),
  ('region', 'region:benishangul_gumuz',   'Benishangul-Gumuz',           90),
  ('region', 'region:gambela',             'Gambela',                     100),
  ('region', 'region:harari',              'Harari',                      110),
  ('region', 'region:central_ethiopia',    'Central Ethiopia',            120),
  ('region', 'region:south_ethiopia',      'South Ethiopia',              130),
  ('region', 'region:southwest_ethiopia',  'Southwest Ethiopia',          140)
ON CONFLICT (code) DO NOTHING;

-- ── Oromia zones (including North Shewa where Fitche is located) ──────────

INSERT INTO locations (parent_id, level, code, name_en, display_order)
SELECT r.id, 'zone', v.code, v.name_en, v.display_order
FROM locations r,
     (VALUES
       ('zone:oromia:east_shewa',    'East Shewa',    10),
       ('zone:oromia:west_shewa',    'West Shewa',    20),
       ('zone:oromia:north_shewa',   'North Shewa',   30),
       ('zone:oromia:southwest_shewa','Southwest Shewa',40),
       ('zone:oromia:jimma',         'Jimma',         50),
       ('zone:oromia:arsi',          'Arsi',          60),
       ('zone:oromia:bale',          'Bale',          70),
       ('zone:oromia:borena',        'Borena',        80),
       ('zone:oromia:guji',          'Guji',          90),
       ('zone:oromia:west_arsi',     'West Arsi',     100),
       ('zone:oromia:east_hararghe', 'East Hararghe', 110),
       ('zone:oromia:west_hararghe', 'West Hararghe', 120),
       ('zone:oromia:illubabor',     'Illubabor',     130),
       ('zone:oromia:kelem_wollega', 'Kelem Wollega', 140),
       ('zone:oromia:east_wollega',  'East Wollega',  150),
       ('zone:oromia:west_wollega',  'West Wollega',  160),
       ('zone:oromia:horo_guduru',   'Horo Guduru',   170)
     ) AS v(code, name_en, display_order)
WHERE r.code = 'region:oromia'
ON CONFLICT (code) DO NOTHING;

-- ── Amhara zones ──────────────────────────────────────────────────────────

INSERT INTO locations (parent_id, level, code, name_en, display_order)
SELECT r.id, 'zone', v.code, v.name_en, v.display_order
FROM locations r,
     (VALUES
       ('zone:amhara:north_gondar',    'North Gondar',    10),
       ('zone:amhara:south_gondar',    'South Gondar',    20),
       ('zone:amhara:central_gondar',  'Central Gondar',  30),
       ('zone:amhara:west_gondar',     'West Gondar',     40),
       ('zone:amhara:north_wollo',     'North Wollo',     50),
       ('zone:amhara:south_wollo',     'South Wollo',     60),
       ('zone:amhara:north_shewa',     'North Shewa',     70),
       ('zone:amhara:east_gojjam',     'East Gojjam',     80),
       ('zone:amhara:west_gojjam',     'West Gojjam',     90),
       ('zone:amhara:awi',             'Awi',             100),
       ('zone:amhara:wag_hemra',       'Wag Hemra',       110),
       ('zone:amhara:oromiya',         'Oromia Special',  120)
     ) AS v(code, name_en, display_order)
WHERE r.code = 'region:amhara'
ON CONFLICT (code) DO NOTHING;

-- ── Addis Ababa sub-cities ────────────────────────────────────────────────

INSERT INTO locations (parent_id, level, code, name_en, display_order)
SELECT r.id, 'subcity', v.code, v.name_en, v.display_order
FROM locations r,
     (VALUES
       ('subcity:addis_ababa:bole',           'Bole',                10),
       ('subcity:addis_ababa:kirkos',         'Kirkos',              20),
       ('subcity:addis_ababa:yeka',           'Yeka',                30),
       ('subcity:addis_ababa:lideta',         'Lideta',              40),
       ('subcity:addis_ababa:nifas_silk',     'Nifas Silk-Lafto',    50),
       ('subcity:addis_ababa:kolfe_keranio',  'Kolfe Keranio',       60),
       ('subcity:addis_ababa:arada',          'Arada',               70),
       ('subcity:addis_ababa:addis_ketema',   'Addis Ketema',        80),
       ('subcity:addis_ababa:akaki_kaliti',   'Akaki-Kaliti',        90),
       ('subcity:addis_ababa:gullele',        'Gullele',             100),
       ('subcity:addis_ababa:lemi_kura',      'Lemi Kura',           110)
     ) AS v(code, name_en, display_order)
WHERE r.code = 'region:addis_ababa'
ON CONFLICT (code) DO NOTHING;

-- ── Addis Ababa woredas (all 11 sub-cities, 10–14 woredas each) ───────────

DO $$
DECLARE
  sc TEXT;
  n  INT;
  parent UUID;
BEGIN
  FOR sc, n IN VALUES
    ('subcity:addis_ababa:bole',          14),
    ('subcity:addis_ababa:kirkos',        11),
    ('subcity:addis_ababa:yeka',          13),
    ('subcity:addis_ababa:lideta',        10),
    ('subcity:addis_ababa:nifas_silk',    12),
    ('subcity:addis_ababa:kolfe_keranio', 14),
    ('subcity:addis_ababa:arada',         10),
    ('subcity:addis_ababa:addis_ketema',  10),
    ('subcity:addis_ababa:akaki_kaliti',  13),
    ('subcity:addis_ababa:gullele',       10),
    ('subcity:addis_ababa:lemi_kura',     11)
  LOOP
    SELECT id INTO parent FROM locations WHERE code = sc;
    IF parent IS NULL THEN CONTINUE; END IF;

    FOR i IN 1..n LOOP
      INSERT INTO locations (parent_id, level, code, name_en, display_order)
      VALUES (
        parent,
        'woreda',
        'woreda:addis_ababa:' || lpad(i::text, 2, '0'),
        'Woreda ' || lpad(i::text, 2, '0'),
        i
      )
      ON CONFLICT (code) DO NOTHING;
    END LOOP;
  END LOOP;
END $$;

-- ── Major cities across Ethiopia ──────────────────────────────────────────
-- Cities attach directly to their parent (region for Addis/Sidama/Dire Dawa
-- style setups, or region for legacy setups where the region IS the city).

INSERT INTO locations (parent_id, level, code, name_en, display_order)
SELECT r.id, 'city', v.code, v.name_en, v.display_order
FROM locations r,
     (VALUES
       -- Oromia cities
       ('region:oromia',      'city:adama',        'Adama',           10),
       ('region:oromia',      'city:bishoftu',     'Bishoftu',        20),
       ('region:oromia',      'city:fitche',       'Fitche',          30),
       ('region:oromia',      'city:jimma',        'Jimma',           40),
       ('region:oromia',      'city:nekemte',      'Nekemte',         50),
       ('region:oromia',      'city:shashamane',   'Shashamane',      60),
       ('region:oromia',      'city:asela',        'Asela',           70),
       ('region:oromia',      'city:robit',        'Robit',           80),
       ('region:oromia',      'city:gimbi',        'Gimbi',           90),
       ('region:oromia',      'city:dembi_dollo',  'Dembi Dollo',     100),
       ('region:oromia',      'city:metu',         'Metu',            110),
       ('region:oromia',      'city:bedele',       'Bedele',          120),
       ('region:oromia',      'city:agaro',        'Agaro',           130),
       ('region:oromia',      'city:gore',         'Gore',            140),
       ('region:oromia',      'city:ginir',        'Ginir',           150),
       ('region:oromia',      'city:robe',         'Robe',            160),
       ('region:oromia',      'city:goba',         'Goba',            170),
       ('region:oromia',      'city:moyale',       'Moyale',          180),
       ('region:oromia',      'city:yabelo',       'Yabelo',          190),
       ('region:oromia',      'city:hawassa_outskirt', 'Hawassa Outskirt', 200),
       -- Amhara cities
       ('region:amhara',      'city:bahir_dar',    'Bahir Dar',       10),
       ('region:amhara',      'city:gondar',       'Gondar',          20),
       ('region:amhara',      'city:dessie',       'Dessie',          30),
       ('region:amhara',      'city:debre_birhan', 'Debre Birhan',    40),
       ('region:amhara',      'city:debre_markos', 'Debre Markos',    50),
       ('region:amhara',      'city:kombolcha',    'Kombolcha',       60),
       ('region:amhara',      'city:woldiya',      'Woldiya',         70),
       ('region:amhara',      'city:lalibela',     'Lalibela',        80),
       ('region:amhara',      'city:debre_tabor',  'Debre Tabor',     90),
       ('region:amhara',      'city:finote_selam', 'Finote Selam',    100),
       ('region:amhara',      'city:bure',         'Bure',            110),
       -- Sidama cities
       ('region:sidama',      'city:hawassa',      'Hawassa',         10),
       ('region:sidama',      'city:yirgalem',     'Yirgalem',        20),
       ('region:sidama',      'city:aleta_wondo',  'Aleta Wondo',     30),
       ('region:sidama',      'city:chuko',        'Chuko',           40),
       ('region:sidama',      'city:bekele_girisa','Bekele Girisa',   50),
       -- Tigray cities
       ('region:tigray',      'city:mekelle',      'Mekelle',         10),
       ('region:tigray',      'city:axum',         'Axum',            20),
       ('region:tigray',      'city:adigrat',      'Adigrat',         30),
       ('region:tigray',      'city:shire',        'Shire',           40),
       ('region:tigray',      'city:adwa',         'Adwa',            50),
       -- Somali cities
       ('region:somali',      'city:jijiga',       'Jijiga',          10),
       ('region:somali',      'city:gode',         'Gode',            20),
       ('region:somali',      'city:degehabur',    'Degehabur',       30),
       ('region:somali',      'city:kebri_dehar',  'Kebri Dehar',     40),
       -- Afar cities
       ('region:afar',        'city:semera',       'Semera',          10),
       ('region:afar',        'city:asaita',       'Asaita',          20),
       -- Gambela cities
       ('region:gambela',     'city:gambela',      'Gambela',         10),
       -- Harari cities
       ('region:harari',      'city:harar',        'Harar',           10),
       -- Central Ethiopia cities
       ('region:central_ethiopia', 'city:hosanna', 'Hosanna',         10),
       ('region:central_ethiopia', 'city:welkite', 'Welkite',         20),
       ('region:central_ethiopia', 'city:butajira','Butajira',        30),
       -- South Ethiopia cities
       ('region:south_ethiopia',   'city:arba_minch','Arba Minch',    10),
       ('region:south_ethiopia',   'city:sodo',    'Sodo',            20),
       ('region:south_ethiopia',   'city:jinka',   'Jinka',           30),
       -- Southwest Ethiopia cities
       ('region:southwest_ethiopia','city:bonga',  'Bonga',           10),
       ('region:southwest_ethiopia','city:mizan',  'Mizan Teferi',    20)
     ) AS v(region_code, code, name_en, display_order)
WHERE r.code = v.region_code
ON CONFLICT (code) DO NOTHING;

-- ── Fitche woredas (North Shewa, Oromia) ──────────────────────────────────
-- These are the primary woredas around Fitche town. Adds the local
-- administrative depth for the founder's own region.

INSERT INTO locations (parent_id, level, code, name_en, display_order)
SELECT c.id, 'woreda', v.code, v.name_en, v.display_order
FROM locations c,
     (VALUES
       ('woreda:fitche:degem',         'Degem',          10),
       ('woreda:fitche:gera',          'Gera',           20),
       ('woreda:fitche:kuyu',          'Kuyu',           30),
       ('woreda:fitche:abichu_gnea',   'Abichu Gne''a',  40),
       ('woreda:fitche:wara_jarso',    'Wara Jarso',     50),
       ('woreda:fitche:hidabu_abote',  'Hidabu Abote',   60),
       ('woreda:fitche:fitche_town',   'Fitche Town',    70)
     ) AS v(code, name_en, display_order)
WHERE c.code = 'city:fitche'
ON CONFLICT (code) DO NOTHING;

-- ── Dire Dawa sub-cities ──────────────────────────────────────────────────

INSERT INTO locations (parent_id, level, code, name_en, display_order)
SELECT r.id, 'subcity', v.code, v.name_en, v.display_order
FROM locations r,
     (VALUES
       ('subcity:dire_dawa:01', 'Dire Dawa 01', 10),
       ('subcity:dire_dawa:02', 'Dire Dawa 02', 20),
       ('subcity:dire_dawa:03', 'Dire Dawa 03', 30),
       ('subcity:dire_dawa:04', 'Dire Dawa 04', 40),
       ('subcity:dire_dawa:05', 'Dire Dawa 05', 50)
     ) AS v(code, name_en, display_order)
WHERE r.code = 'region:dire_dawa'
ON CONFLICT (code) DO NOTHING;

-- ── Hawassa sub-cities (Sidama) ───────────────────────────────────────────
-- Hawassa's urban sub-cities — used for fine-grained filtering in the
-- launch region.

INSERT INTO locations (parent_id, level, code, name_en, display_order)
SELECT c.id, 'subcity', v.code, v.name_en, v.display_order
FROM locations c,
     (VALUES
       ('subcity:hawassa:hawassa_zuria',   'Hawassa Zuria',   10),
       ('subcity:hawassa:hawassa_tula',    'Hawassa Tula',    20),
       ('subcity:hawassa:mehal_ketema',    'Mehal Ketema',    30),
       ('subcity:hawassa:misrak_ketema',   'Misrak Ketema',   40),
       ('subcity:hawassa:hadicho',         'Hadicho',         50)
     ) AS v(code, name_en, display_order)
WHERE c.code = 'city:hawassa'
ON CONFLICT (code) DO NOTHING;