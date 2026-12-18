import { getSupabaseClient } from './supabase-client.js';

export async function getCurrentSession() {
  const supabase = await getSupabaseClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session || null;
}

export async function getCurrentUser() {
  const session = await getCurrentSession();
  return session?.user || null;
}

export async function signUpCustomer({ fullName, email, phone, countryOfResidence, nationality, password }) {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured yet. Add your Project URL and anon key in config.js.');
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        phone,
        country_of_residence: countryOfResidence,
        nationality
      }
    }
  });
  if (error) throw error;

  if (data.user && data.session) {
    const { error: profileError } = await supabase.from('profiles').upsert({
      id: data.user.id,
      full_name: fullName,
      email,
      phone: phone || null,
      country_of_residence: countryOfResidence,
      nationality
    });
    if (profileError) throw profileError;
  }
  return data;
}

export async function signInCustomer(email, password) {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured yet. Add your Project URL and anon key in config.js.');
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOutUser() {
  const supabase = await getSupabaseClient();
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function sendPasswordReset(email) {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured yet.');
  }
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: new URL('./account.html', window.location.href).href
  });
  if (error) throw error;
}

export async function fetchMyProfile(userId) {
  const supabase = await getSupabaseClient();
  if (!supabase || !userId) return null;
  const { data } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone, preferred_language')
    .eq('id', userId)
    .single();
  return data || null;
}

export async function updateMyProfile(userId, updates) {
  const supabase = await getSupabaseClient();
  if (!supabase || !userId) throw new Error('Not authenticated.');
  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId);
  if (error) throw error;
}

export async function fetchMyTravelRequests(userId) {
  const supabase = await getSupabaseClient();
  if (!supabase || !userId) return [];
  const { data, error } = await supabase
    .from('travel_requests')
    .select('reference_code, request_type, destination_text, departure_date, return_date, status, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Verifies admin privilege from the authoritative user_roles table (never localStorage).
 */
export async function checkIsAdmin(userId) {
  const supabase = await getSupabaseClient();
  if (!supabase || !userId) return false;
  const { data } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .in('role', ['admin', 'super_admin']);
  return Array.isArray(data) && data.length > 0;
}