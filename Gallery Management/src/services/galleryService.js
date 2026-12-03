import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { generateBookingReference } from '../utils/formatters';

function assertSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase environment variables are not configured.');
  }
}

export async function fetchArtworks() {
  assertSupabase();
  const { data, error } = await supabase
    .from('artworks')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createArtwork(payload) {
  assertSupabase();
  const { data, error } = await supabase
    .from('artworks')
    .insert([
      {
        title: payload.title.trim(),
        artist_name: payload.artist_name.trim(),
        artist_email: payload.artist_email.trim(),
        artist_phone: payload.artist_phone.trim(),
        category: payload.category.trim(),
        medium: payload.medium?.trim() || 'Mixed Media',
        dimensions: payload.dimensions?.trim() || '24 x 36 in',
        year_created: Number(payload.year_created) || new Date().getFullYear(),
        price_inr: Number(payload.price_inr),
        status: payload.status || 'Available',
        image_url: payload.image_url.trim(),
        description: payload.description.trim(),
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateArtworkStatus(id, nextStatus) {
  assertSupabase();
  const { data, error } = await supabase
    .from('artworks')
    .update({ status: nextStatus })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteArtwork(id) {
  assertSupabase();
  const { error } = await supabase.from('artworks').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchExhibitions() {
  assertSupabase();
  const { data, error } = await supabase
    .from('exhibitions')
    .select('*')
    .order('start_date', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function createExhibition(payload) {
  assertSupabase();
  const seats = Number(payload.total_seats);
  const { data, error } = await supabase
    .from('exhibitions')
    .insert([
      {
        title: payload.title.trim(),
        start_date: payload.start_date,
        end_date: payload.end_date,
        venue: payload.venue.trim(),
        description: payload.description.trim(),
        total_seats: seats,
        available_seats: seats,
        cover_image_url:
          payload.cover_image_url?.trim() ||
          'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=1200&q=80',
        curator_name:
          payload.curator_name?.trim() || 'Atelier Aurelia Curatorial Team',
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function fetchBookings() {
  assertSupabase();
  const { data, error } = await supabase
    .from('bookings')
    .select(
      `
      *,
      exhibitions (
        id,
        title,
        start_date,
        end_date,
        venue
      )
    `
    )
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function bookExhibitionTickets({
  exhibition,
  visitorName,
  visitorEmail,
  visitorPhone,
  ticketsCount,
}) {
  assertSupabase();
  const count = Number(ticketsCount);

  // 1. Read the freshest seat count to minimize race conditions
  const { data: latestExh, error: fetchError } = await supabase
    .from('exhibitions')
    .select('id, available_seats, title, start_date, end_date, venue')
    .eq('id', exhibition.id)
    .single();

  if (fetchError) throw fetchError;
  if (!latestExh || latestExh.available_seats < count) {
    throw new Error(
      `Only ${latestExh?.available_seats ?? 0} seat(s) remaining for this exhibition.`
    );
  }

  const nextAvailable = latestExh.available_seats - count;

  // 2. Atomically decrement available_seats only if sufficient seats remain
  const { data: updatedExh, error: updateError } = await supabase
    .from('exhibitions')
    .update({ available_seats: nextAvailable })
    .eq('id', exhibition.id)
    .gte('available_seats', count)
    .select()
    .single();

  if (updateError || !updatedExh) {
    throw new Error(
      updateError?.message ||
        'Seats changed while submitting. Please verify availability and retry.'
    );
  }

  // 3. Insert confirmed booking record
  const bookingReference = generateBookingReference();
  const { data: booking, error: insertError } = await supabase
    .from('bookings')
    .insert([
      {
        exhibition_id: exhibition.id,
        booking_reference: bookingReference,
        visitor_name: visitorName.trim(),
        visitor_email: visitorEmail.trim(),
        visitor_phone: visitorPhone.trim(),
        tickets_count: count,
        status: 'Confirmed',
      },
    ])
    .select(
      `
      *,
      exhibitions (
        id,
        title,
        start_date,
        end_date,
        venue
      )
    `
    )
    .single();

  if (insertError) {
    // Roll back seat decrement if inserting the booking fails
    await supabase
      .from('exhibitions')
      .update({ available_seats: latestExh.available_seats })
      .eq('id', exhibition.id);
    throw insertError;
  }

  return { booking, updatedExhibition: updatedExh };
}
