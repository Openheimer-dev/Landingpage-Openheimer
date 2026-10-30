import { currentUser } from '@/lib/auth/server';

export async function GET() {
  try {
    const user = await currentUser();
    if (!user) {
      return Response.json(
        { allowed: false, message: 'Seu acesso ainda não está habilitado ou seu e-mail não foi verificado.' },
        { status: 403, headers: { 'Cache-Control': 'no-store' } }
      );
    }
    return Response.json(
      { allowed: true, admin: user.admin === true },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[portal/access] Erro:', err instanceof Error ? err.message : err);
    return Response.json(
      { allowed: false, message: 'Não foi possível validar as permissões de acesso.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
