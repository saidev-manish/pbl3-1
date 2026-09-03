import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://wppwfqinmsetcyvmezxw.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_c-dJYIt7vexXRdCRVqZBKA_ifH3MdgV';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
