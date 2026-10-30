import {redirect} from 'next/navigation';
import {currentUser} from '@/lib/auth/server';
import {AuthExperience} from '@/components/project-portal/auth-experience';
export default async function Page(){
 const user=await currentUser();if(user)redirect(user.admin?'/admin':'/cliente');
 return <AuthExperience mode="login"/>;
}
