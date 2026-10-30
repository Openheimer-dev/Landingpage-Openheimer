import { NextRequest, NextResponse } from 'next/server';
const sessionCookie = 'openpage_session';
function sameOrigin(request:NextRequest) {
  // Next can normalize request.url to localhost behind a proxy. Compare the
  // browser Origin to the actual request Host and platform-forwarded protocol.
  const host = request.headers.get('host');
  const protocol = request.headers.get('x-forwarded-proto')?.split(',')[0].trim()
    || request.nextUrl.protocol.replace(':','');
  if (!host || !['http','https'].includes(protocol)) return false;
  try { return request.headers.get('origin') === new URL(`${protocol}://${host}`).origin; }
  catch { return false; }
}
export async function POST(request:NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({error:'Origem não permitida.'},{status:403});
  return NextResponse.json({error:'Login em migração para o Neon Auth.'},{status:503});
}
export async function DELETE(request:NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({error:'Origem não permitida.'},{status:403});
  const response = NextResponse.json({ok:true});
  response.cookies.set(sessionCookie,'',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',maxAge:0,path:'/'});
  response.headers.set('Cache-Control','no-store');
  return response;
}
