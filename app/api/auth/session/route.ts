import { NextRequest, NextResponse } from 'next/server';
import { getServerAuth, serverAuthConfigured, sessionCookie, sessionDuration } from '@/lib/firebase/server';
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
  if (!serverAuthConfigured()) return NextResponse.json({error:'Login em preparação. Fale comigo pelo WhatsApp por enquanto.'},{status:503});
  try {
    const {idToken} = await request.json();
    if (typeof idToken !== 'string' || idToken.length > 20000) return NextResponse.json({error:'Token inválido.'},{status:400});
    const auth = getServerAuth();
    const user = await auth.verifyIdToken(idToken,true);
    const age = Date.now()/1000 - user.auth_time;
    if (!Number.isFinite(age) || age < -60 || age > 300 || user.email_verified !== true) return NextResponse.json({error:'Verifique seu e-mail e entre novamente.'},{status:401});
    const cookie = await auth.createSessionCookie(idToken,{expiresIn:sessionDuration});
    const response = NextResponse.json({ok:true});
    response.headers.set('Cache-Control','no-store');
    response.cookies.set(sessionCookie,cookie,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',maxAge:sessionDuration/1000,path:'/'});
    return response;
  } catch { return NextResponse.json({error:'Não foi possível validar o acesso. Entre novamente.'},{status:401}); }
}
export async function DELETE(request:NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({error:'Origem não permitida.'},{status:403});
  const response = NextResponse.json({ok:true});
  response.cookies.set(sessionCookie,'',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',maxAge:0,path:'/'});
  response.headers.set('Cache-Control','no-store');
  return response;
}
