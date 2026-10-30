import { currentUser } from '@/lib/auth/server';
export async function GET() {
  const user = await currentUser();
  return Response.json({ allowed: !!user, admin:user?.admin===true }, { status: user ? 200 : 403, headers: {'Cache-Control':'no-store'} });
}
