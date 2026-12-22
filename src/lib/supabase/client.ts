import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

// Instância única do cliente no navegador. Criar vários clientes
// Supabase na mesma página faz as instâncias disputarem o lock de
// sessão (navigator.locks) e o signInWithPassword pode ficar
// bloqueado indefinidamente em "A autenticar...".
let browserClient: SupabaseClient | undefined;

export function createClient(): SupabaseClient {
  if (!browserClient) {
    browserClient = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  return browserClient;
}
