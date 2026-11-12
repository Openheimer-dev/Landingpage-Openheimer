import { notFound, redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth/server';
import {
  getClientSaaSTenants,
  getTenantOperationalData,
} from '@/lib/saas/service';
import { SaasShell } from '@/components/saas/saas-shell';
import { getNotificationCenterData } from '@/lib/saas/notifications';
import { SaasLockedView } from '@/components/saas/saas-locked-view';
import { getStoredLocale } from '@/lib/i18n/request-locale';

export const dynamic = 'force-dynamic';

interface SaasPageProps {
  searchParams: Promise<{
    tenant?: string;
  }>;
}

export default async function SaasPage({ searchParams }: SaasPageProps) {
  const user = await requireUser();
  const requestedLocale = await getStoredLocale();
  const params = await searchParams;
  const requestedTenantId = params?.tenant;

  // Se for admin e especificou tenantId, permite inspecionar diretamente
  if (user.admin && requestedTenantId) {
    let adminOperationalData;
    try {
      adminOperationalData = await getTenantOperationalData(requestedTenantId);
    } catch {
      redirect('/admin/saas');
    }

    return (
      <SaasShell
        data={adminOperationalData}
        notifications={await getNotificationCenterData(requestedTenantId)}
        localeOverride={requestedLocale || undefined}
        userTenants={[
          {
            id: adminOperationalData.tenant.id,
            trade_name: adminOperationalData.tenant.trade_name,
            business_type: adminOperationalData.tenant.businessType,
          },
        ]}
      />
    );
  }

  // Clientes autenticados
  const userTenants = await getClientSaaSTenants();

  if (userTenants.length === 0) {
    return <SaasLockedView reason="building" businessName="Seu Negócio" />;
  }

  // Localiza o tenant selecionado pelo query param ou usa o primeiro disponível
  const selectedTenant = requestedTenantId
    ? userTenants.find(t => t.id === requestedTenantId)
    : userTenants[0];
  if (!selectedTenant) notFound();

  // Se o tenant estiver em produção (draft / building / testing / paused), bloqueia server-side
  if (selectedTenant.status !== 'active') {
    return (
      <SaasLockedView
        reason="building"
        businessName={selectedTenant.tradeName}
      />
    );
  }

  // Tenant ativo: carrega dados operacionais completos
  const operationalData = await getTenantOperationalData(selectedTenant.id);
  const notifications = await getNotificationCenterData(selectedTenant.id);

  return (
    <SaasShell
      data={operationalData}
      notifications={notifications}
      localeOverride={requestedLocale || undefined}
      userTenants={userTenants.map(t => ({
        id: t.id,
        trade_name: t.tradeName,
        business_type: t.businessType,
      }))}
    />
  );
}
