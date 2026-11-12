import {redirect} from 'next/navigation';
import {currentUser} from '@/lib/auth/server';
import {AuthExperience} from '@/components/project-portal/auth-experience';
import {getRequestLocale} from '@/lib/i18n/request-locale';
export default async function Page({searchParams}:{searchParams:Promise<{activated?:string}>}){
 const user=await currentUser();if(user)redirect(user.admin?'/admin':'/cliente');
 const params=await searchParams;
 return <AuthExperience mode="login" locale={await getRequestLocale()} activated={params.activated==='1'}/>;
}
