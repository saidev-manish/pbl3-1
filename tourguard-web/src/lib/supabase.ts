import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
	throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
}

const globalForSupabase = globalThis as typeof globalThis & {
	__tourguardSupabase?: SupabaseClient;
};

export const supabase =
	globalForSupabase.__tourguardSupabase ??
	createClient(supabaseUrl, supabasePublishableKey);

globalForSupabase.__tourguardSupabase = supabase;
