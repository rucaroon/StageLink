
import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  console.log('[STAGELINK SUPABASE CHECK]', {
    hasUrl: Boolean(supabaseUrl),
    hasKey: Boolean(supabaseKey),
    urlFormat: supabaseUrl?.startsWith('https://') ?? false,
    keyPrefix: supabaseKey?.slice(0, 15) ?? 'MISSING',
  });

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Supabase environment variables are missing. Check Vercel configuration.'
    );
  }

  return createBrowserClient(supabaseUrl, supabaseKey);
}
