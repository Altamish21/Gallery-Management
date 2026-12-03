-- ============================================================================
-- Art Gallery Management System (AGMS) — Supabase Database Setup
-- ============================================================================
-- Run this script in your Supabase project's SQL Editor.
-- It creates the required tables, disables Row Level Security (RLS) for
-- instant no-login live demo access, and seeds realistic artworks & exhibitions.

-- 1. Artworks Table
CREATE TABLE IF NOT EXISTS artworks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  artist_name TEXT NOT NULL,
  artist_email TEXT NOT NULL,
  artist_phone TEXT NOT NULL,
  category TEXT NOT NULL,
  medium TEXT NOT NULL DEFAULT 'Mixed Media',
  dimensions TEXT NOT NULL DEFAULT '24 x 36 in',
  year_created INTEGER NOT NULL DEFAULT 2025,
  price_inr NUMERIC(12, 2) NOT NULL CHECK (price_inr >= 0),
  status TEXT NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Sold')),
  image_url TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Exhibitions Table
CREATE TABLE IF NOT EXISTS exhibitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  venue TEXT NOT NULL,
  description TEXT NOT NULL,
  total_seats INTEGER NOT NULL CHECK (total_seats > 0),
  available_seats INTEGER NOT NULL CHECK (available_seats >= 0),
  cover_image_url TEXT,
  curator_name TEXT NOT NULL DEFAULT 'Atelier Aurelia Curatorial Team',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exhibition_id UUID NOT NULL REFERENCES exhibitions(id) ON DELETE CASCADE,
  booking_reference TEXT NOT NULL UNIQUE,
  visitor_name TEXT NOT NULL,
  visitor_email TEXT NOT NULL,
  visitor_phone TEXT NOT NULL,
  tickets_count INTEGER NOT NULL CHECK (tickets_count > 0),
  status TEXT NOT NULL DEFAULT 'Confirmed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Useful indexes for fast filtering and chronological sorting
CREATE INDEX IF NOT EXISTS idx_artworks_category ON artworks (category);
CREATE INDEX IF NOT EXISTS idx_artworks_status ON artworks (status);
CREATE INDEX IF NOT EXISTS idx_exhibitions_dates ON exhibitions (start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_bookings_exhibition ON bookings (exhibition_id);

-- Disable Row Level Security so public read/write queries work immediately
-- without requiring authentication tokens.
ALTER TABLE artworks DISABLE ROW LEVEL SECURITY;
ALTER TABLE exhibitions DISABLE ROW LEVEL SECURITY;
ALTER TABLE bookings DISABLE ROW LEVEL SECURITY;

-- ============================================================================
-- Seed Data: 8 Realistic Artworks
-- ============================================================================
INSERT INTO artworks (
  id, title, artist_name, artist_email, artist_phone, category, medium,
  dimensions, year_created, price_inr, status, image_url, description
) VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'Monsoon Over Malabar',
    'Aarav Sen',
    'aarav.sen@atelier-aurelia.in',
    '+91 98204 11234',
    'Oil Painting',
    'Oil on Belgian Linen',
    '40 x 54 in',
    2025,
    185000,
    'Available',
    'https://images.unsplash.com/photo-1583119912267-cc97c911e416?auto=format&fit=crop&w=1000&q=80',
    'Layered impasto brushstrokes capture the dramatic cobalt twilight and warm coastal reflections just before the southwest monsoon breaks over Malabar Hill.'
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Chromatic Resonance IV',
    'Meera Deshmukh',
    'meera.d@atelier-aurelia.in',
    '+91 98112 45678',
    'Abstract',
    'Acrylic, Raw Pigment & Gesso on Canvas',
    '48 x 48 in',
    2025,
    240000,
    'Available',
    'https://images.unsplash.com/photo-1567746135551-999fa08b4756?auto=format&fit=crop&w=1000&q=80',
    'An expressive study of rhythm and tension where mineral ochre collides with ultramarine planes, creating subtle tactile ridges across a square gallery canvas.'
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'The Gilded Courtyard',
    'Rohan Kulkarni',
    'rohan.kulkarni@atelier-aurelia.in',
    '+91 97654 88901',
    'Oil Painting',
    'Oil & Gold Leaf on Wood Panel',
    '30 x 42 in',
    2024,
    310000,
    'Sold',
    'https://images.unsplash.com/photo-1577083300575-b42d4598b25b?auto=format&fit=crop&w=1000&q=80',
    'Inspired by heritage Rajasthani havelis, this luminous panel balances classical chiaroscuro lighting with delicate 24-karat gold-leaf architectural accents.'
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'Entropy in Vermilion',
    'Naina Kapur',
    'naina.kapur@atelier-aurelia.in',
    '+91 98450 33219',
    'Abstract',
    'Mixed Media & Cold Wax on Canvas',
    '36 x 48 in',
    2026,
    145000,
    'Available',
    'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=1000&q=80',
    'Vibrant vermilion and burnt sienna sweeps dissect quiet neutral fields, meditating on urban velocity and fleeting moments of stillness.'
  ),
  (
    '11111111-1111-4111-8111-111111111105',
    'Mist at Valley of Flowers',
    'Devika Menon',
    'devika.menon@atelier-aurelia.in',
    '+91 99001 77432',
    'Watercolor',
    'Archival Watercolor on 300gsm Arches Paper',
    '22 x 30 in',
    2025,
    68000,
    'Available',
    'https://images.unsplash.com/photo-1549887534-1541e9326642?auto=format&fit=crop&w=1000&q=80',
    'Translucent wet-on-wet washes evoke morning alpine fog drifting across terraced Himalayan meadows at dawn.'
  ),
  (
    '11111111-1111-4111-8111-111111111106',
    'Nocturne Still Life with Peonies',
    'Vikramaditya Rao',
    'vikram.rao@atelier-aurelia.in',
    '+91 98330 61209',
    'Oil Painting',
    'Oil on Stretched Canvas',
    '28 x 36 in',
    2024,
    125000,
    'Sold',
    'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1000&q=80',
    'Velvety botanical petals emerge from a deep umber backdrop in a contemporary homage to seventeenth-century Dutch floral still lifes.'
  ),
  (
    '11111111-1111-4111-8111-111111111107',
    'Solstice Torso in Makrana',
    'Kabir Chatterjee',
    'kabir.c@atelier-aurelia.in',
    '+91 98221 90455',
    'Sculpture',
    'Hand-Carved Makrana Marble on Basalt Plinth',
    '26 x 14 x 12 in',
    2025,
    375000,
    'Available',
    'https://images.unsplash.com/photo-1561214115-f2f134cc4912?auto=format&fit=crop&w=1000&q=80',
    'Carved from a single block of translucent Rajasthani Makrana marble, exploring negative space and the interplay of gallery spotlights on honed stone.'
  ),
  (
    '11111111-1111-4111-8111-111111111108',
    'Algorithmic Horizon 09',
    'Tara Subramanian',
    'tara.subramanian@atelier-aurelia.in',
    '+91 98802 55140',
    'Digital Art',
    'Generative Archival Pigment Print on Dibond (Ed. 1/5)',
    '32 x 44 in',
    2026,
    45000,
    'Available',
    'https://images.unsplash.com/photo-1579783901586-d88db74b4fe4?auto=format&fit=crop&w=1000&q=80',
    'Custom procedural shaders translated onto museum-grade Hahnemuhle rag paper and mounted on brushed aluminum, signed and numbered by the artist.'
  )
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- Seed Data: 3 Ongoing & Upcoming Exhibitions
-- ============================================================================
INSERT INTO exhibitions (
  id, title, start_date, end_date, venue, description, total_seats,
  available_seats, cover_image_url, curator_name
) VALUES
  (
    '22222222-2222-4222-8222-222222222201',
    'Luminous Modernism: South Asian Perspectives',
    '2026-11-15',
    '2026-12-28',
    'Main Rotunda — North Wing, Mumbai',
    'A landmark winter retrospective bringing together 28 monumental oil canvases and mixed-media works examining light, monsoon memory, and postcolonial urban architecture.',
    120,
    42,
    'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1200&q=80',
    'Dr. Ananya Bose'
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    'Form & Permanence: Contemporary Stone and Bronze',
    '2027-01-12',
    '2027-02-24',
    'Sculpture Atrium — Courtyard Pavilion',
    'An intimate spatial dialogue featuring Makrana marble, cast bronze, and basalt monoliths curated to respond to natural daylight shifting across the glass atrium.',
    80,
    64,
    'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&w=1200&q=80',
    'Siddharth Varma'
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    'Synthetic Horizons: Generative & Post-Digital Print',
    '2027-03-08',
    '2027-04-18',
    'Gallery Hall C — Media & Light Wing',
    'Exploring where code meets archival craft: large-scale plotter drawings, algorithmic pigment prints, and responsive light sculptures by emerging Indian new-media artists.',
    95,
    95,
    'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=1200&q=80',
    'Elena Rostova'
  )
ON CONFLICT (id) DO NOTHING;
