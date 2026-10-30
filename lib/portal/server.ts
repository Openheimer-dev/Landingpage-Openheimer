import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const portalConfigured = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
export async function portalClient() {
  if (!portalConfigured()) throw new Error('Portal ainda não configurado.');
  const jar = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => jar.getAll(), setAll: values => {
      try { values.forEach(({name,value,options}) => jar.set(name,value,options)); } catch { /* Server components cannot write cookies; actions refresh them. */ }
    } },
  });
}
export async function session(admin = false) {
  const db = await portalClient();
  const {data:{user},error} = await db.auth.getUser();
  if (error || !user) redirect('/entrar');
  if (admin) {
    const {data: allowed} = await db.rpc('portal_admin');
    if (!allowed) redirect('/portal?notice=Sem%20permissão%20administrativa.');
  }
  return {db,user};
}
export function check(error: {message:string} | null) {
  if (error) throw new Error('Não foi possível concluir. Atualize a página e confira os dados e permissões.');
}
