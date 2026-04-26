/**
 * WorkerHub Supabase Service
 * Replaces the old REST API service (api.js).
 * All data operations go directly to Supabase.
 */

import { supabase } from '../lib/supabase.js';
export { supabase };

// ═══════════════════════════════════════════════
// AUTH
// ═══════════════════════════════════════════════

export async function signUp({ name, email, password, phone }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name, phone },
    },
  });
  if (error) throw error;

  return data;
}

export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange(callback);
}

// ═══════════════════════════════════════════════
// PROFILES
// ═══════════════════════════════════════════════

let profileFetchPromise = null;
let profileFetchUserId = null;

export async function getProfile(userId) {
  if (profileFetchPromise && profileFetchUserId === userId) {
    return profileFetchPromise;
  }
  
  profileFetchUserId = userId;
  profileFetchPromise = (async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      if (error) throw error;
      return data;
    } finally {
      profileFetchPromise = null;
    }
  })();
  
  return profileFetchPromise;
}

export async function updateProfile(userId, updates) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateActiveRole(userId, role) {
  return updateProfile(userId, { active_role: role });
}

export async function deleteAccount(userId) {
  // Delete profile (cascade will handle related data)
  // Note: actual auth user deletion requires admin/service role.
  // For now we deactivate the profile.
  const { error } = await supabase
    .from('profiles')
    .update({ is_active: false })
    .eq('id', userId);
  if (error) throw error;
  await signOut();
}

// ═══════════════════════════════════════════════
// WORKERS
// ═══════════════════════════════════════════════

export async function searchWorkers({ q, category, city, country, minRating, sort, available, limit = 50 } = {}) {
  let query = supabase
    .from('workers')
    .select(`
      *,
      profile:profiles!workers_user_id_fkey (id, name, email, avatar, city, country, is_verified)
    `);

  // Only available by default
  if (available !== 'false') {
    query = query.eq('is_available', true);
  }

  // Text search across multiple fields
  if (q) {
    const searchTerm = q.trim().toLowerCase();
    query = query.or(
      `title.ilike.%${searchTerm}%,title_ar.ilike.%${searchTerm}%,category.ilike.%${searchTerm}%,city.ilike.%${searchTerm}%,search_tags.cs.{${searchTerm}}`
    );
  }

  if (category) query = query.eq('category', category);
  if (city) query = query.ilike('city', `%${city}%`);
  if (country) query = query.ilike('country', `%${country}%`);
  if (minRating) query = query.gte('rating_average', Number(minRating));

  // Sorting
  switch (sort) {
    case 'topRated': query = query.order('rating_average', { ascending: false }); break;
    default: query = query.order('is_featured', { ascending: false }).order('rating_average', { ascending: false });
  }

  query = query.limit(limit);

  const { data, error, count } = await query;
  if (error) throw error;

  // Low results warning
  const total = data?.length || 0;
  let lowResultsMessage = null;
  if (total > 0 && total < 2) {
    lowResultsMessage = `Only ${total} result(s) found. We recommend broadening your search for more options.`;
  }

  return { workers: data || [], total, lowResultsMessage };
}

export async function getWorker(workerId) {
  const { data, error } = await supabase
    .from('workers')
    .select(`
      *,
      profile:profiles!workers_user_id_fkey (id, name, email, phone, avatar, city, country, is_verified)
    `)
    .eq('id', workerId)
    .single();
  if (error) throw error;
  return data;
}

export async function getWorkerByUserId(userId) {
  const { data, error } = await supabase
    .from('workers')
    .select(`
      *,
      profile:profiles!workers_user_id_fkey (id, name, email, phone, avatar, city, country, is_verified)
    `)
    .eq('user_id', userId)
    .single();
  if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows
  return data;
}

export async function getFeaturedWorkers() {
  const { data, error } = await supabase
    .from('workers')
    .select(`
      *,
      profile:profiles!workers_user_id_fkey (id, name, avatar, city, country, is_verified)
    `)
    .eq('is_featured', true)
    .eq('is_available', true)
    .order('rating_average', { ascending: false })
    .limit(8);
  if (error) throw error;
  return data || [];
}

export async function getTopRatedWorkers() {
  const { data, error } = await supabase
    .from('workers')
    .select(`
      *,
      profile:profiles!workers_user_id_fkey (id, name, avatar, city, country, is_verified)
    `)
    .gte('rating_count', 5)
    .eq('is_available', true)
    .order('rating_average', { ascending: false })
    .limit(10);
  if (error) throw error;
  return data || [];
}

export async function createWorkerProfile(profileData) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('workers')
    .insert({ ...profileData, user_id: user.id })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateWorkerProfile(updates) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('workers')
    .update(updates)
    .eq('user_id', user.id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function toggleWorkerAvailability(isAvailable) {
  return updateWorkerProfile({ is_available: isAvailable });
}

// ═══════════════════════════════════════════════
// BOOKINGS
// ═══════════════════════════════════════════════

export async function createBooking(bookingData) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('bookings')
    .insert({
      client_id: user.id,
      worker_id: bookingData.worker_id,
      worker_profile_id: bookingData.worker_profile_id,
      service_title: bookingData.service_title,
      service_description: bookingData.service_description || '',
      service_category: bookingData.service_category || '',
      scheduled_date: bookingData.scheduled_date,
      scheduled_time: bookingData.scheduled_time,
      address: bookingData.address || '',
      city: bookingData.city || '',
      client_phone: bookingData.client_phone,
      client_message: bookingData.client_message || '',
      status: 'pending',
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getBookings({ role, status, limit = 50 } = {}) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  let query = supabase
    .from('bookings')
    .select(`
      *,
      client:profiles!bookings_client_id_fkey (id, name, email, avatar, phone),
      worker:profiles!bookings_worker_id_fkey (id, name, email, avatar),
      worker_detail:workers!bookings_worker_profile_id_fkey (id, title, category, rating_average)
    `);

  if (role === 'client') {
    query = query.eq('client_id', user.id);
  } else if (role === 'worker') {
    query = query.eq('worker_id', user.id);
  } else {
    // Show all bookings where user is either client or worker
    query = query.or(`client_id.eq.${user.id},worker_id.eq.${user.id}`);
  }

  if (status) {
    if (status.includes(',')) {
      query = query.in('status', status.split(','));
    } else {
      query = query.eq('status', status);
    }
  }

  query = query.order('created_at', { ascending: false }).limit(limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getBooking(bookingId) {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      client:profiles!bookings_client_id_fkey (id, name, email, avatar, phone),
      worker:profiles!bookings_worker_id_fkey (id, name, email, avatar, phone),
      worker_detail:workers!bookings_worker_profile_id_fkey (id, title, hourly_rate, currency, category)
    `)
    .eq('id', bookingId)
    .single();
  if (error) throw error;
  return data;
}

export async function acceptBooking(bookingId, message = '') {
  const { data, error } = await supabase
    .from('bookings')
    .update({
      status: 'accepted',
      worker_response: message || 'Request accepted',
    })
    .eq('id', bookingId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function rejectBooking(bookingId, reason = '') {
  const { data, error } = await supabase
    .from('bookings')
    .update({
      status: 'cancelled',
      worker_response: reason || 'Request declined',
    })
    .eq('id', bookingId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function cancelBooking(bookingId, reason = '') {
  const { data, error } = await supabase
    .from('bookings')
    .update({
      status: 'cancelled',
      notes: reason || 'Cancelled by user',
    })
    .eq('id', bookingId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateBookingStatus(bookingId, status, note = '') {
  const updates = { status, notes: note };
  const { data, error } = await supabase
    .from('bookings')
    .update(updates)
    .eq('id', bookingId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getBookingStats(role) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const field = role === 'worker' ? 'worker_id' : 'client_id';
  const { data, error } = await supabase
    .from('bookings')
    .select('status')
    .eq(field, user.id);
  if (error) throw error;

  const result = { total: 0, pending: 0, accepted: 0, in_progress: 0, completed: 0, cancelled: 0 };
  (data || []).forEach(b => {
    result[b.status] = (result[b.status] || 0) + 1;
    result.total += 1;
  });
  return result;
}

// ═══════════════════════════════════════════════
// CATEGORIES
// ═══════════════════════════════════════════════

export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  if (error) throw error;
  return data || [];
}

export async function getLocations() {
  // Get distinct country + city combos from workers table
  const { data, error } = await supabase
    .from('workers')
    .select('country, city');
  if (error) throw error;

  // Group by country
  const countryMap = {};
  (data || []).forEach(w => {
    if (!w.country) return;
    if (!countryMap[w.country]) countryMap[w.country] = {};
    if (w.city) {
      countryMap[w.country][w.city] = (countryMap[w.country][w.city] || 0) + 1;
    }
  });

  return Object.entries(countryMap).map(([country, cities]) => ({
    country,
    cities: Object.entries(cities).map(([city, workerCount]) => ({ city, workerCount })),
  }));
}

// ═══════════════════════════════════════════════
// NOTIFICATIONS
// ═══════════════════════════════════════════════

export async function getNotifications({ limit = 20 } = {}) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

export async function markNotificationAsRead(notificationId) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId);
  if (error) throw error;
}

export async function getUnreadNotificationCount() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 0;

  const { count, error } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('is_read', false);
  if (error) return 0;
  return count || 0;
}

export async function markNotificationRead(notificationId) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId);
  if (error) throw error;
}

export async function markAllNotificationsRead() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', user.id)
    .eq('is_read', false);
  if (error) throw error;
}

// ═══════════════════════════════════════════════
// REVIEWS
// ═══════════════════════════════════════════════

export async function createReview(reviewData) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('reviews')
    .insert({
      ...reviewData,
      reviewer_id: user.id,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getWorkerReviews(workerId) {
  const { data, error } = await supabase
    .from('reviews')
    .select(`
      *,
      reviewer:profiles!reviews_reviewer_id_fkey (id, name, avatar)
    `)
    .eq('worker_id', workerId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

// ═══════════════════════════════════════════════
// REALTIME SUBSCRIPTIONS
// ═══════════════════════════════════════════════

/**
 * Subscribe to new bookings for a worker (real-time)
 * @param {string} workerId - The worker's user ID
 * @param {function} callback - Called with the new/updated booking
 * @returns {object} subscription - Call .unsubscribe() to stop
 */
export function subscribeToWorkerBookings(workerId, callback) {
  return supabase
    .channel(`worker-bookings-${workerId}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'bookings',
      filter: `worker_id=eq.${workerId}`,
    }, (payload) => {
      callback(payload);
    })
    .subscribe();
}

/**
 * Subscribe to booking updates for a client (real-time)
 * @param {string} clientId - The client's user ID
 * @param {function} callback - Called with the updated booking
 * @returns {object} subscription - Call .unsubscribe() to stop
 */
export function subscribeToClientBookings(clientId, callback) {
  return supabase
    .channel(`client-bookings-${clientId}`)
    .on('postgres_changes', {
      event: 'UPDATE',
      schema: 'public',
      table: 'bookings',
      filter: `client_id=eq.${clientId}`,
    }, (payload) => {
      callback(payload);
    })
    .subscribe();
}

/**
 * Subscribe to notifications for a user (real-time)
 * @param {string} userId
 * @param {function} callback
 * @returns {object} subscription
 */
export function subscribeToNotifications(userId, callback) {
  return supabase
    .channel(`notifications-${userId}`)
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'notifications',
      filter: `user_id=eq.${userId}`,
    }, (payload) => {
      callback(payload);
    })
    .subscribe();
}

// ═══════════════════════════════════════════════
// CHAT & MESSAGES
// ═══════════════════════════════════════════════

export async function getMessages(bookingId) {
  const { data, error } = await supabase
    .from('messages')
    .select(`
      *,
      sender:profiles!messages_sender_id_fkey (id, name, avatar)
    `)
    .eq('booking_id', bookingId)
    .order('created_at', { ascending: true });
  
  if (error) throw error;
  return data || [];
}

export async function sendMessage(bookingId, content) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('messages')
    .insert({
      booking_id: bookingId,
      sender_id: user.id,
      content,
    })
    .select(`
      *,
      sender:profiles!messages_sender_id_fkey (id, name, avatar)
    `)
    .single();

  if (error) throw error;
  return data;
}

export async function markMessagesAsRead(bookingId) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from('messages')
    .update({ is_read: true })
    .eq('booking_id', bookingId)
    .neq('sender_id', user.id)
    .eq('is_read', false);

  if (error) throw error;
}

export async function getUnreadMessageCounts() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return {};

  const { data, error } = await supabase
    .from('messages')
    .select('booking_id')
    .neq('sender_id', user.id)
    .eq('is_read', false);

  if (error) throw error;

  const counts = {};
  if (data) {
    data.forEach((msg) => {
      counts[msg.booking_id] = (counts[msg.booking_id] || 0) + 1;
    });
  }
  return counts;
}

export function subscribeToMessages(bookingId, callback) {
  return supabase
    .channel(`messages-${bookingId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `booking_id=eq.${bookingId}`,
      },
      (payload) => callback(payload.new)
    )
    .subscribe();
}

// ═══════════════════════════════════════════════
// REVIEWS
// ═══════════════════════════════════════════════

export async function submitReview({ bookingId, workerId, rating, comment }) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('reviews')
    .insert({
      booking_id: bookingId,
      worker_id: workerId,
      reviewer_id: user.id,
      rating,
      comment: comment || '',
    })
    .select()
    .single();
    
  if (error) throw error;
  return data;
}
