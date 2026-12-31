import { createClient } from '@supabase/supabase-js';
let client;
export const db = () => (client ||= createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } }));
export const userId = (request) => request.headers.get('cookie')?.match(/uid=([0-9a-f-]{36})/)?.[1];
