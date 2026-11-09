import { normalizeSaasLocale } from "@/lib/saas/i18n";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { clientWorkspace, paymentWorkspace } from "@/lib/projects/portal";
import { getClientSaaSTenants } from "@/lib/saas/service";
import { ClientChoiceHub } from "@/components/project-portal/client-choice-hub";
import { dateLabel } from "@/lib/projects/model";

export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireUser();
  if (user.admin) {
    redirect("/admin");
  }

  const workspace = await clientWorkspace();
  const saasTenants = await getClientSaaSTenants();
  const payments = await paymentWorkspace(false);

  const upcomingProject = workspace.projects
    .filter((p) => p.delivery_date && p.status !== "completed")
    .map((p) => p.delivery_date!)
    .sort()[0];

  const upcomingDateStr = upcomingProject ? dateLabel(upcomingProject) : null;

  // Busca o projeto prioritário para o website do cliente
  // Se houver um com status 'published' e website_url válido, prioriza ele
  const publishedProject = workspace.projects.find(
    (p) =>
      p.website_status === "published" &&
      p.website_url &&
      p.website_url.startsWith("https://"),
  );
  const primaryProject = publishedProject || workspace.projects[0];

  const clientWebsite = primaryProject
    ? {
        url: primaryProject.website_url || null,
        status: primaryProject.website_status || "building",
        projectName: primaryProject.name,
      }
    : null;

  const pendingPayments = payments
    .filter((p) => p.status === "pending" || p.status === "awaiting_review")
    .map((p) => ({
      id: p.id,
      description: p.description,
      amountCents: p.amount_cents,
      dueDate: p.due_date,
      status: p.status,
    }));

  return (
    <ClientChoiceHub
      locale={normalizeSaasLocale(workspace.client.preferred_locale)}
      clientName={workspace.client.name}
      activeProjectsCount={workspace.projects.length}
      upcomingDeliveryDate={upcomingDateStr}
      saasTenants={saasTenants}
      clientWebsite={clientWebsite}
      pendingPayments={pendingPayments}
    />
  );
}
