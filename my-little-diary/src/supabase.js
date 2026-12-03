import {createClient} from '@supabase/supabase-js';
export const sb=createClient(import.meta.env.VITE_SUPABASE_URL||'http://x',import.meta.env.VITE_SUPABASE_ANON_KEY||'x');
export const idr=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
