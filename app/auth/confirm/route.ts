import { NextRequest,NextResponse } from 'next/server';
import { portalClient } from '@/lib/portal/server';
export async function GET(request:NextRequest) {
  const code=request.nextUrl.searchParams.get('code');
  if (code) {
    const db=await portalClient();
    const {error}=await db.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL('/portal',request.url));
  }
  return NextResponse.redirect(new URL('/entrar?notice=Link%20inválido%20ou%20expirado.',request.url));
}
