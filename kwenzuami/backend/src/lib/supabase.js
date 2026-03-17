import { createClient } from '@supabase/supabase-js';
import { logger } from './logger.js';

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  logger.error('Missing Supabase env vars. Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: { autoRefreshToken: false, persistSession: false },
  }
);

export async function testConnection() {
  try {
    const { error } = await supabase.from('users').select('id').limit(1);
    if (error) throw error;
    logger.info('Supabase connection OK');
  } catch (err) {
    logger.error('Supabase connection failed', { error: err.message });
    throw err;
  }
}
