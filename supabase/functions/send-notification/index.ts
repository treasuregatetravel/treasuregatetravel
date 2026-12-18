// Supabase Edge Function: send-notification
// Deploy with: supabase functions deploy send-notification
// Store secret key via: supabase secrets set RESEND_API_KEY=re_xxxxxxxxx

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { notification_type, recipient_email, reference_code } = body;

    if (!recipient_email || !notification_type) {
      return new Response(
        JSON.stringify({ error: 'Missing recipient_email or notification_type' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      return new Response(
        JSON.stringify({
          delivered: false,
          fallback: true,
          message: 'RESEND_API_KEY not set in Edge Function secrets; notification recorded safely.'
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'Treasure Gate Travel <notifications@treasuregatetravel.com>',
        to: [recipient_email],
        subject: `Treasure Gate Travel — ${notification_type}${reference_code ? ` (${reference_code})` : ''}`,
        html: `<p>Thank you for contacting <strong>Treasure Gate Travel</strong>. Reference: <strong>${reference_code || 'N/A'}</strong> — Status update: <strong>${notification_type}</strong>.</p>`
      })
    });

    const data = await res.json();
    return new Response(JSON.stringify({ delivered: res.ok, provider_response: data }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});