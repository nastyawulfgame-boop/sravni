const SUPABASE_URL = 'https://jojzirypnbwuyuwevgat.supabase.co';
const SUPABASE_KEY = 'sb_publishable_tVxPrQvs0MPU28XGqpRYAA_FsV6pv8w';

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
