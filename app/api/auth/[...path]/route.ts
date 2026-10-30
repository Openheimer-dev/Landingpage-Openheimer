import { getAuth } from '@/lib/auth/server';
import type { NextRequest } from 'next/server';

type Context = { params: Promise<{ path: string[] }> };
async function handle(request: NextRequest, context: Context) {
  const { path } = await context.params;
  if (path[0] === 'sign-up') return Response.json({message:'Cadastro disponível somente por convite.'},{status:403});
  if (!process.env.NEON_AUTH_BASE_URL || !process.env.NEON_AUTH_COOKIE_SECRET) {
    return Response.json({ message: 'O acesso está temporariamente indisponível.' }, { status: 503 });
  }
  const handlers = getAuth().handler();
  const method = request.method as keyof typeof handlers;
  return handlers[method](request, context);
}
export { handle as GET, handle as POST, handle as PUT, handle as DELETE, handle as PATCH };
