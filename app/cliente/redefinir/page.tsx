import { AuthExperience } from '@/components/project-portal/auth-experience';
import { getRequestLocale } from '@/lib/i18n/request-locale';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    token?: string;
    otp?: string;
    code?: string;
    error?: string;
  }>;
}) {
  const params = await searchParams;
  const rawToken = params.token || params.otp || params.code || '';
  const token = typeof rawToken === 'string' ? rawToken.trim() : '';
  const error = typeof params.error === 'string' ? params.error.trim() : '';

  return (
    <AuthExperience
      mode="reset"
      locale={await getRequestLocale()}
      resetToken={token}
      resetError={error}
      resetLinkPresent={Boolean(token && !error)}
    />
  );
}
