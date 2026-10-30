import { AuthExperience } from '@/components/project-portal/auth-experience';
import {redirect} from 'next/navigation';
import {currentUser} from '@/lib/auth/server';
export default async function Page() {
 const user=await currentUser();
 if(user)redirect(user.admin?'/admin':'/cliente');
 return <AuthExperience mode="verify"/>;
}
