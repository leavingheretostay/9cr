import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';

const supabaseUrl = (
	PUBLIC_SUPABASE_URL
).trim();
const supabaseAnonKey = (
	PUBLIC_SUPABASE_ANON_KEY
).trim();
const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = hasSupabaseConfig
	? createClient(supabaseUrl as string, supabaseAnonKey as string)
	: null;
