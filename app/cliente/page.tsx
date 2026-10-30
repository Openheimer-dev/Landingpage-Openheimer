import {ClientDashboard} from '@/components/project-portal/client-dashboard';
import {requireUser} from '@/lib/auth/server';
import {redirect} from 'next/navigation';
export default async function Page(){const user=await requireUser();if(user.admin)redirect('/admin');return <ClientDashboard/>;}
