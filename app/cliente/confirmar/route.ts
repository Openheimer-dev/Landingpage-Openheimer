import {NextRequest,NextResponse} from 'next/server';
import {portalClient,portalConfigured} from '@/lib/projects/server';
export async function GET(request:NextRequest){
 if(portalConfigured()){
 const db=await portalClient();const code=request.nextUrl.searchParams.get('code'),hash=request.nextUrl.searchParams.get('token_hash'),type=request.nextUrl.searchParams.get('type');
 const result=code?await db.auth.exchangeCodeForSession(code):hash&&(type==='invite'||type==='magiclink')?await db.auth.verifyOtp({token_hash:hash,type}):null;
 if(result&&!result.error)return NextResponse.redirect(new URL('/cliente',request.url));
 }
 return NextResponse.redirect(new URL('/cliente/entrar?notice=Link%20inválido%20ou%20expirado.',request.url));
}
