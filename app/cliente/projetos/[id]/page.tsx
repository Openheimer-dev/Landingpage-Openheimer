import Link from 'next/link';
import { Frame, s, Progress } from '@/components/project-portal/ui';
import { projectDetails } from '@/lib/projects/queries';
import { currentUser } from '@/lib/auth/server';
import { StepForm, UpdateForm } from '@/components/project-portal/forms';
import { labels, dateLabel } from '@/lib/projects/model';
import w from '@/components/project-portal/workspace.module.css';
import { ProjectRefresh } from '@/components/project-portal/project-refresh';
import { ActionForm } from '@/components/project-portal/action-form';
import { addDefaultSteps } from '@/lib/projects/actions';
import { SpecialDeliveryCard } from '@/components/project-portal/special-delivery';

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await projectDetails(id);
  const user = await currentUser();
  const project = data.project;

  const current =
    data.steps.find((step) => step.status === 'in_progress' || step.status === 'awaiting_approval') ??
    data.steps.find((step) => step.status === 'pending');

  const showSpecialDelivery =
    project.special_delivery_included || project.status === 'completed';

  return (
    <Frame title={project.name} admin={user?.admin}>
      <ProjectRefresh />

      <div className={w.stats}>
        <div className={w.stat}>
          <span>Plano contratado</span>
          <strong>{project.plan || 'Sob medida'}</strong>
        </div>
        <div className={w.stat}>
          <span>Status</span>
          <strong>{labels[project.status] || project.status}</strong>
        </div>
        <div className={w.stat}>
          <span>Início</span>
          <strong>{project.start_date ? dateLabel(project.start_date) : 'A combinar'}</strong>
        </div>
        <div className={w.stat}>
          <span>Entrega prevista</span>
          <strong>{project.delivery_date ? dateLabel(project.delivery_date) : 'A combinar'}</strong>
        </div>
      </div>

      <article className={s.card}>
        <h2>Uma ideia ganhando forma.</h2>
        <p className={s.update}>{project.description}</p>
        <Progress steps={data.steps} />
        <p>
          Etapa atual:{' '}
          {current?.name ?? (data.steps.length ? 'Etapas concluídas' : 'Ainda não definida')}
        </p>
        {project.preview_url && (
          <a
            className="button"
            href={project.preview_url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ marginTop: 12, display: 'inline-flex' }}
          >
            Visualizar prévia do meu site ↗
          </a>
        )}
      </article>

      {/* Entrega Especial OpenPage — Experiência Física */}
      {showSpecialDelivery && (
        <SpecialDeliveryCard
          status={(project.special_delivery_status as any) || 'preparing'}
          notes={project.special_delivery_notes || undefined}
          isProjectCompleted={project.status === 'completed'}
        />
      )}

      <article className={s.card}>
        <h2>Do esboço à entrega</h2>
        {!data.steps.length && user?.admin && (
          <ActionForm action={addDefaultSteps}>
            <input type="hidden" name="id" value={id} />
            <button className="button">Adicionar etapas padrão</button>
          </ActionForm>
        )}
        {user?.admin && (
          <Link href="/admin/documentos#enviar" className="button" style={{ marginBottom: 16 }}>
            Enviar documento
          </Link>
        )}
        <ol className={w.timeline}>
          {data.steps.map((step) => (
            <li key={step.id} data-complete={step.status === 'completed'}>
              <h3>{step.name}</h3>
              <p>{labels[step.status] || step.status}</p>
              {user?.admin && (
                <details>
                  <summary>Gerenciar etapa</summary>
                  <StepForm step={step} />
                </details>
              )}
            </li>
          ))}
        </ol>
      </article>

      {user?.admin && (
        <article className={s.card}>
          <h2>Publicar atualização</h2>
          <UpdateForm id={id} steps={data.steps} />
        </article>
      )}

      <h2>Últimas atualizações</h2>
      {!data.updates.length && (
        <p className={w.muted}>As novidades deste projeto aparecerão aqui.</p>
      )}
      {data.updates.map((update) => (
        <article className={s.card} key={update.id}>
          <time>{dateLabel(update.created_at)}</time>
          {update.step_id && (
            <span className={w.pill}>
              {data.steps.find((step) => step.id === update.step_id)?.name}
            </span>
          )}
          <p className={s.update}>{update.body}</p>
          {update.link_url && (
            <a href={update.link_url} target="_blank" rel="noopener noreferrer">
              Abrir link relacionado ↗
            </a>
          )}
        </article>
      ))}
    </Frame>
  );
}
