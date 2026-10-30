import { NextRequest, NextResponse } from 'next/server';

// Previous provider callbacks cannot create sessions after its removal.
export function GET(request: NextRequest) {
  return NextResponse.redirect(new URL('/cliente/entrar', request.url));
}
