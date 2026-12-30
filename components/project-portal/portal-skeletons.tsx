'use client';

import React from 'react';
import w from './workspace.module.css';
import s from './portal.module.css';
import hub from './choice-hub.module.css';
import auth from './auth.module.css';

/**
 * Skeletons fiéis ao conteúdo que vem depois: mesmas classes de layout
 * (header .top, .stats/.stat, .grid, .card, hub, cena de login), mesmos
 * espaçamentos e alturas aproximadas de cada bloco, para não haver pulo
 * de layout quando a página real assume.
 */

function Line({
  width,
  height = 16,
  radius,
  style,
}: {
  width: React.CSSProperties['width'];
  height?: number;
  radius?: number;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={w.skeletonLine}
      style={{ width, height, borderRadius: radius, ...style }}
      aria-hidden="true"
    />
  );
}

/** Header igual ao <Frame> (eyebrow + título à esquerda, badge à direita). */
function FrameHeaderSkeleton({ titleWidth = 280 }: { titleWidth?: number }) {
  return (
    <header className={w.top} aria-hidden="true">
      <div>
        <Line width={192} height={16} style={{ marginBottom: 8 }} />
        <Line width={titleWidth} height={40} />
      </div>
      <Line width={176} height={32} radius={999} />
    </header>
  );
}

/** Card de estatística igual ao .stat (rótulo + número grande). */
function StatSkeleton() {
  return (
    <div className={w.stat} aria-hidden="true">
      <Line width="64%" height={16} />
      <Line width="40%" height={32} style={{ marginTop: 8 }} />
    </div>
  );
}

/**
 * Card de projeto igual ao <ProjectCard>: título, status, progresso
 * (legenda + barra + detalhe), previsão de entrega e link.
 */
function ProjectCardSkeleton() {
  return (
    <article className={s.card} aria-hidden="true">
      <Line width="56%" height={24} style={{ marginBottom: 8 }} />
      <Line width="32%" height={16} style={{ margin: '8px 0 12px' }} />
      <div style={{ padding: '16px 0' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <Line width={160} height={16} />
          <Line width={56} height={32} />
        </div>
        <Line width="100%" height={8} radius={20} />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 16,
            marginTop: 16,
          }}
        >
          <Line width={152} height={16} />
          <Line width={168} height={16} />
        </div>
      </div>
      <Line width={208} height={16} style={{ margin: '8px 0 12px' }} />
      <Line width={160} height={16} />
    </article>
  );
}

/**
 * Dashboard do cliente (/cliente/dashboard): link de voltar, header,
 * texto de apoio, 4 estatísticas, grade de projetos e última novidade.
 * No admin (/admin) são 6 estatísticas e a lista de novidades, sem voltar.
 */
export function DashboardSkeleton({ admin = false }: { admin?: boolean }) {
  return (
    <div
      className={w.skeletonContainer}
      role="status"
      aria-busy="true"
      aria-label="Carregando visão geral"
    >
      {!admin && (
        <div style={{ marginBottom: 24 }} aria-hidden="true">
          <Line width={224} height={32} radius={8} />
        </div>
      )}
      <FrameHeaderSkeleton titleWidth={admin ? 320 : 256} />
      {!admin && <Line width="72%" height={24} />}
      <div className={w.stats} aria-hidden="true">
        {Array.from({ length: admin ? 6 : 4 }).map((_, i) => (
          <StatSkeleton key={i} />
        ))}
      </div>
      {admin ? (
        <article className={s.card} aria-hidden="true">
          <Line width={192} height={24} style={{ marginBottom: 16 }} />
          <div style={{ display: 'grid', gap: 16 }}>
            {[88, 72, 80, 64].map((pct, i) => (
              <Line key={i} width={`${pct}%`} height={16} />
            ))}
          </div>
        </article>
      ) : (
        <>
          <div className={s.grid} aria-hidden="true">
            <ProjectCardSkeleton />
            <ProjectCardSkeleton />
          </div>
          <article className={s.card} aria-hidden="true">
            <Line width={128} height={24} radius={8} />
            <Line width="88%" height={16} style={{ margin: '16px 0 8px' }} />
            <Line width="64%" height={16} style={{ marginBottom: 16 }} />
            <Line width={208} height={16} />
          </article>
        </>
      )}
    </div>
  );
}

export function ClientsSkeleton() {
  return (
    <div
      className={w.skeletonContainer}
      role="status"
      aria-busy="true"
      aria-label="Carregando clientes"
    >
      <FrameHeaderSkeleton titleWidth={224} />
      <article className={s.card} aria-hidden="true">
        <Line width={192} height={24} style={{ marginBottom: 16 }} />
        <Line width="100%" height={48} radius={12} />
      </article>
      {[1, 2, 3].map((i) => (
        <article
          key={i}
          className={s.card}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 24,
          }}
          aria-hidden="true"
        >
          <div style={{ display: 'grid', gap: 8 }}>
            <Line width={176} height={24} />
            <Line width={240} height={16} />
          </div>
          <Line width={112} height={32} radius={999} />
        </article>
      ))}
    </div>
  );
}

/**
 * Meus projetos (/cliente/projetos): header, texto de apoio e grade de
 * cards de projeto — sem estatísticas (listOnly).
 */
export function ProjectsSkeleton() {
  return (
    <div
      className={w.skeletonContainer}
      role="status"
      aria-busy="true"
      aria-label="Carregando projetos"
    >
      <FrameHeaderSkeleton titleWidth={240} />
      <Line width="72%" height={24} />
      <div className={s.grid} aria-hidden="true">
        <ProjectCardSkeleton />
        <ProjectCardSkeleton />
      </div>
    </div>
  );
}

/**
 * Detalhe do projeto (/cliente/projetos/[id]): header, 4 estatísticas
 * (plano, status, início, entrega), card com descrição + progresso e
 * card da linha do tempo das etapas.
 */
export function ProjectDetailSkeleton() {
  return (
    <div
      className={w.skeletonContainer}
      role="status"
      aria-busy="true"
      aria-label="Carregando projeto"
    >
      <FrameHeaderSkeleton titleWidth={288} />
      <div className={w.stats} aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <StatSkeleton key={i} />
        ))}
      </div>
      <article className={s.card} aria-hidden="true">
        <Line width={272} height={24} style={{ marginBottom: 16 }} />
        <Line width="88%" height={16} style={{ marginBottom: 8 }} />
        <Line width="64%" height={16} />
        <div style={{ padding: '16px 0 0' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            <Line width={160} height={16} />
            <Line width={56} height={32} />
          </div>
          <Line width="100%" height={8} radius={20} />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 16,
              marginTop: 16,
            }}
          >
            <Line width={152} height={16} />
            <Line width={168} height={16} />
          </div>
        </div>
      </article>
      <article className={s.card} aria-hidden="true">
        <Line width={160} height={24} style={{ marginBottom: 24 }} />
        <div style={{ display: 'grid', gap: 24 }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <Line width={24} height={24} radius={999} style={{ flex: 'none' }} />
              <div style={{ display: 'grid', gap: 8, flex: 1 }}>
                <Line width={192} height={16} />
                <Line width="72%" height={16} />
              </div>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
}

/**
 * Seções do portal (/cliente/[section], solicitações, suporte): header
 * do Frame seguido de cards empilhados com pill, título e texto.
 */
export function SectionSkeleton({ title = 'Carregando' }: { title?: string }) {
  return (
    <div
      className={w.skeletonContainer}
      role="status"
      aria-busy="true"
      aria-label={title}
    >
      <FrameHeaderSkeleton titleWidth={256} />
      {[1, 2, 3].map((i) => (
        <article key={i} className={s.card} aria-hidden="true">
          <Line width={112} height={24} radius={8} />
          <Line width="48%" height={24} style={{ margin: '16px 0 8px' }} />
          <Line width="88%" height={16} style={{ marginBottom: 8 }} />
          <Line width="64%" height={16} />
        </article>
      ))}
    </div>
  );
}

export function GenericContentSkeleton({ title = 'Carregando' }: { title?: string }) {
  return <SectionSkeleton title={title} />;
}

function HubLine({
  width,
  height = 16,
  radius,
  style,
}: {
  width: React.CSSProperties['width'];
  height?: number;
  radius?: number;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={hub.hubSkLine}
      style={{ width, height, borderRadius: radius, ...style }}
      aria-hidden="true"
    />
  );
}

/**
 * Central do cliente (/cliente): cabeçalho centrado, grade de 3 cards
 * de destino (ícone + pill, categoria, título, descrição, rodapé com
 * ação) e barra de sessão — mesmo layout do ClientChoiceHub.
 */
export function ChoiceHubSkeleton() {
  return (
    <section
      className={hub.hubScene}
      role="status"
      aria-busy="true"
      aria-label="Carregando sua central"
    >
      <header
        className={hub.hubHeader}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        aria-hidden="true"
      >
        <HubLine width={176} height={32} radius={999} style={{ marginBottom: 16 }} />
        <HubLine width={384} height={48} style={{ maxWidth: '100%', marginBottom: 16 }} />
        <HubLine width={320} height={24} style={{ maxWidth: '100%' }} />
      </header>
      <div className={hub.cardsGrid} aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <div key={i} className={hub.choiceCard}>
            <div>
              <div className={hub.cardTop}>
                <HubLine width={52} height={52} radius={16} />
                <HubLine width={112} height={24} radius={999} />
              </div>
              <div className={hub.cardBody}>
                <HubLine width={128} height={16} style={{ marginBottom: 8 }} />
                <HubLine width="72%" height={24} style={{ marginBottom: 16 }} />
                <HubLine width="100%" height={16} style={{ marginBottom: 8 }} />
                <HubLine width="88%" height={16} style={{ marginBottom: 8 }} />
                <HubLine width="56%" height={16} />
              </div>
            </div>
            <div className={hub.cardFooter}>
              <HubLine width={128} height={16} />
              <HubLine width={144} height={40} radius={8} />
            </div>
          </div>
        ))}
      </div>
      <footer className={hub.returnBar} aria-hidden="true">
        <HubLine width={192} height={16} />
        <HubLine width={80} height={16} />
      </footer>
    </section>
  );
}

function AuthLine({
  width,
  height = 16,
  radius,
  style,
}: {
  width: React.CSSProperties['width'];
  height?: number;
  radius?: number;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={auth.skLine}
      style={{ width, height, borderRadius: radius, ...style }}
      aria-hidden="true"
    />
  );
}

/**
 * Tela de acesso (/cliente/entrar e afins): mesma cena do
 * AuthExperience — marca com a chama, formulário à esquerda e painel
 * visual à direita — para a transição do site público não piscar
 * layout diferente enquanto a sessão é verificada.
 */
export function AuthSkeleton() {
  return (
    <section
      className={`${auth.scene} ${auth.sceneStatic}`}
      role="status"
      aria-busy="true"
      aria-label="Carregando área do cliente"
    >
      <div className={auth.shell}>
        <div className={auth.formArea}>
          <div className={auth.brand} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/openheimer-horizontal-marinho.svg"
              alt=""
              width={190}
              height={55}
              className={`${auth.skFlame} brand-logo`}
            />
          </div>
          <div className={auth.content} style={{ animation: 'none' }} aria-hidden="true">
            <AuthLine width={192} height={16} />
            <AuthLine width={320} height={40} style={{ maxWidth: '100%', margin: '24px 0 16px' }} />
            <AuthLine width={288} height={16} style={{ maxWidth: '100%', marginBottom: 8 }} />
            <AuthLine width={224} height={16} style={{ maxWidth: '100%' }} />
            <div className={auth.form}>
              <div style={{ display: 'grid', gap: 8 }}>
                <AuthLine width={56} height={16} />
                <div className={auth.skInput} />
              </div>
              <div style={{ display: 'grid', gap: 8 }}>
                <AuthLine width={56} height={16} />
                <div className={auth.skInput} />
              </div>
              <AuthLine
                width={128}
                height={16}
                style={{ justifySelf: 'end', marginTop: -8 }}
              />
              <div className={auth.skButton} />
            </div>
            <div className={auth.support}>
              <AuthLine width={224} height={16} />
              <AuthLine width={128} height={16} />
            </div>
            <div className={auth.nonClientCard}>
              <AuthLine width="72%" height={16} />
              <AuthLine width="100%" height={16} />
              <AuthLine width="64%" height={16} />
              <AuthLine width={192} height={40} radius={8} />
            </div>
          </div>
          <div className={auth.footnote} aria-hidden="true">
            <AuthLine width={256} height={16} />
            <AuthLine width={112} height={16} style={{ marginLeft: 'auto' }} />
          </div>
        </div>
        <aside className={auth.visual} aria-hidden="true">
          <div className={auth.visualTop}>
            <AuthLine width={144} height={16} />
            <AuthLine width={24} height={24} radius={8} />
          </div>
          <div className={auth.sculpture}>
            <div className={auth.orbit} />
            <div className={auth.sheetBack} />
            <div className={auth.sheetMid} />
            <div className={auth.sheetFront}>
              <span className={auth.miniLabel} />
              <div className={auth.arch} />
              <span className={auth.cardLine} />
              <span className={auth.cardLineShort} />
            </div>
            <span className={auth.sphere} />
            <span className={auth.star}>✧</span>
          </div>
          <div className={auth.visualCopy}>
            <AuthLine width={208} height={16} />
            <AuthLine width="72%" height={40} style={{ margin: '16px 0 8px' }} />
            <AuthLine width="56%" height={40} style={{ marginBottom: 16 }} />
            <AuthLine width="64%" height={16} style={{ marginBottom: 8 }} />
            <AuthLine width="48%" height={16} />
          </div>
          <div className={auth.visualBottom}>
            <AuthLine width={144} height={16} />
            <AuthLine width={56} height={16} />
          </div>
        </aside>
      </div>
    </section>
  );
}
