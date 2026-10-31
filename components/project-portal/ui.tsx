import Link from 'next/link';
import w from './workspace.module.css';
import { LogoutButton } from './logout';
import { type Project, type Step, labels, dateLabel } from '@/lib/projects/model';
import { ProjectProgress } from './project-progress';
import { PageMotion } from './page-motion';
import s from './portal.module.css';

export { s };

export function Frame({
  title,
  admin = false,
  children,
}: {
  title: string;
  admin?: boolean;
  children: React.ReactNode;
}) {
  return (
    <PageMotion>
      <header className={w.top}>
        <div>
          <p>{admin ? 'MEU ESTÚDIO / VISÃO DO PROJETO' : 'CRIAR. ACOMPANHAR. CONQUISTAR.'}</p>
          <h1>{title}</h1>
        </div>
        <span className={w.badge}>{admin ? 'GESTÃO PRIVADA' : 'SEU ESPAÇO EXCLUSIVO'}</span>
      </header>
      <div className={w.pageBody}>{children}</div>
    </PageMotion>
  );
}

export function Unconfigured() {
  return (
    <Frame title="Seu projeto, mais perto.">
      <article className={s.card}>
        <h2>Estou preparando este espaço.</h2>
        <p>
          O portal de acompanhamento ainda não está disponível. Fale comigo pelo WhatsApp para
          acompanhar seu projeto.
        </p>
        <Link className="button" href="/contato">
          Conversar comigo
        </Link>
      </article>
    </Frame>
  );
}

export function SignOut() {
  return <LogoutButton />;
}

export function Progress({ steps }: { steps: Step[] }) {
  return <ProjectProgress steps={steps} />;
}

export function ProjectCard({ project, steps }: { project: Project; steps: Step[] }) {
  return (
    <article className={s.card}>
      <h2>
        <Link href={`/cliente/projetos/${project.id}`}>{project.name}</Link>
      </h2>
      <p>{labels[project.status]}</p>
      <Progress steps={steps} />
      {project.delivery_date && <p>Previsão de entrega: {dateLabel(project.delivery_date)}</p>}
      <Link href={`/cliente/projetos/${project.id}`}>Acompanhar projeto →</Link>
    </article>
  );
}
