import {PortalSection} from '@/components/project-portal/sections';
export default async function Page({params}:{params:Promise<{section:string}>}){return <PortalSection section={(await params).section} admin/>;}
