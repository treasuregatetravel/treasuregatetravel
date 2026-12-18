import { getSupabaseClient, isSupabaseConfigured } from './supabase-client.js';
import { getCurrentUser } from './auth.js';

export function generateReferenceCode() {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  const yearSuffix = new Date().getFullYear().toString().slice(-2);
  return `WGT-${yearSuffix}${randomDigits}`;
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function isValidPhone(phone) {
  const cleaned = String(phone || '').replace(/[^\d+]/g, '');
  return cleaned.length >= 7;
}

export function calculateTripDuration(departureDate, returnDate) {
  if (!departureDate || !returnDate) return null;
  const start = new Date(`${departureDate}T00:00:00`);
  const end = new Date(`${returnDate}T00:00:00`);
  const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24));
  if (Number.isNaN(diffDays) || diffDays <= 0) return null;
  return { nights: diffDays, days: diffDays + 1 };
}

/**
 * Validates and persists a travel request or custom holiday enquiry to Supabase.
 * Note: A submitted travel request starts with status "New Request" (not a confirmed reservation).
 */
export async function submitTravelRequest(payload) {
  const customerName = String(payload.customerName || '').trim();
  const customerEmail = String(payload.customerEmail || '').trim();
  const customerPhone = String(payload.customerPhone || '').trim();

  if (!customerName || customerName.length < 2) {
    throw new Error('Please enter your full name.');
  }
  if (!isValidEmail(customerEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!isValidPhone(customerPhone)) {
    throw new Error('Please enter a valid phone or WhatsApp number.');
  }
  if (payload.departureDate && payload.returnDate) {
    const duration = calculateTripDuration(payload.departureDate, payload.returnDate);
    if (!duration) {
      throw new Error('Return date must be after the departure date.');
    }
  }

  const referenceCode = generateReferenceCode();
  const user = await getCurrentUser().catch(() => null);

  const record = {
    reference_code: referenceCode,
    user_id: user ? user.id : null,
    request_type: payload.requestType || 'standard',
    customer_name: customerName,
    customer_email: customerEmail,
    customer_phone: customerPhone,
    destination_text: String(payload.destinationText || '').trim() || null,
    departure_date: payload.departureDate || null,
    return_date: payload.returnDate || null,
    adults_count: Math.max(1, Number(payload.adultsCount) || 1),
    children_count: Math.max(0, Number(payload.childrenCount) || 0),
    preferred_hotel_stars: payload.preferredHotelStars || null,
    budget_label: String(payload.budgetLabel || '').trim() || null,
    notes: String(payload.notes || '').trim() || null,
    status: 'New Request'
  };

  if (!isSupabaseConfigured()) {
    return {
      ...record,
      persisted: false,
      message: 'Supabase not configured yet — generated local reference for preview.'
    };
  }

  const supabase = await getSupabaseClient();
  const { data, error } = await supabase
    .from('travel_requests')
    .insert(record)
    .select('id, reference_code, status, created_at')
    .single();

  if (error) {
    throw new Error(`Could not save request: ${error.message}`);
  }

  return {
    ...record,
    id: data.id,
    status: data.status,
    createdAt: data.created_at,
    persisted: true
  };
}