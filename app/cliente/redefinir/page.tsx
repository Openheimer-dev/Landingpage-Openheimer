import { AuthExperience } from '@/components/project-portal/auth-experience';
export default async function Page({searchParams}:{searchParams:Promise<{token?:string;error?:string}>}) {
  const params = await searchParams;
  return <AuthExperience mode="reset" resetLinkPresent={!!params.token && !params.error}/>;
}
