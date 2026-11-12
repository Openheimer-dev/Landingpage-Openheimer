import { AuthExperience } from '@/components/project-portal/auth-experience';
import { getRequestLocale } from '@/lib/i18n/request-locale';
export default async function Page() { return <AuthExperience mode="recover" locale={await getRequestLocale()}/>; }
