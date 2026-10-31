'use client';

import React from 'react';
import w from './workspace.module.css';
import s from './portal.module.css';

export function DashboardSkeleton({ admin = false }: { admin?: boolean }) {
  return (
    <div className={w.skeletonContainer} aria-busy="true" aria-label="Carregando visão geral">
      <header className={w.top}>
        <div style={{ display: 'grid', gap: 10 }}>
          <div className={w.skeletonLine} style={{ width: 140, height: 12 }} />
          <div className={w.skeletonLine} style={{ width: 280, height: 28 }} />
        </div>
        <div className={w.skeletonLine} style={{ width: 110, height: 26, borderRadius: 20 }} />
      </header>

      <div className={w.stats}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className={w.stat} style={{ minHeight: 96 }}>
            <div className={w.skeletonLine} style={{ width: '65%', height: 12, marginBottom: 12 }} />
            <div className={w.skeletonLine} style={{ width: '40%', height: 28 }} />
          </div>
        ))}
      </div>

      <div className={s.card} style={{ minHeight: 200 }}>
        <div className={w.skeletonLine} style={{ width: 180, height: 18, marginBottom: 16 }} />
        <div style={{ display: 'grid', gap: 12 }}>
          <div className={w.skeletonLine} style={{ width: '90%', height: 14 }} />
          <div className={w.skeletonLine} style={{ width: '75%', height: 14 }} />
          <div className={w.skeletonLine} style={{ width: '50%', height: 14 }} />
        </div>
      </div>
    </div>
  );
}

export function ClientsSkeleton() {
  return (
    <div className={w.skeletonContainer} aria-busy="true" aria-label="Carregando clientes">
      <header className={w.top}>
        <div style={{ display: 'grid', gap: 10 }}>
          <div className={w.skeletonLine} style={{ width: 120, height: 12 }} />
          <div className={w.skeletonLine} style={{ width: 220, height: 28 }} />
        </div>
      </header>

      <div className={s.card} style={{ minHeight: 140, marginBottom: 20 }}>
        <div className={w.skeletonLine} style={{ width: 180, height: 18, marginBottom: 12 }} />
        <div className={w.skeletonLine} style={{ width: '100%', height: 44, borderRadius: 12 }} />
      </div>

      <div style={{ display: 'grid', gap: 14 }}>
        {[1, 2, 3].map((i) => (
          <div key={i} className={s.card} style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'grid', gap: 8 }}>
              <div className={w.skeletonLine} style={{ width: 160, height: 16 }} />
              <div className={w.skeletonLine} style={{ width: 220, height: 12 }} />
            </div>
            <div className={w.skeletonLine} style={{ width: 100, height: 28, borderRadius: 16 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProjectsSkeleton() {
  return (
    <div className={w.skeletonContainer} aria-busy="true" aria-label="Carregando projetos">
      <header className={w.top}>
        <div style={{ display: 'grid', gap: 10 }}>
          <div className={w.skeletonLine} style={{ width: 110, height: 12 }} />
          <div className={w.skeletonLine} style={{ width: 240, height: 28 }} />
        </div>
      </header>

      <div className={w.stats}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={w.stat} style={{ minHeight: 85 }}>
            <div className={w.skeletonLine} style={{ width: '60%', height: 11, marginBottom: 10 }} />
            <div className={w.skeletonLine} style={{ width: '35%', height: 24 }} />
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gap: 18 }}>
        {[1, 2].map((i) => (
          <div key={i} className={s.card} style={{ padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <div className={w.skeletonLine} style={{ width: 200, height: 20 }} />
              <div className={w.skeletonLine} style={{ width: 90, height: 24, borderRadius: 14 }} />
            </div>
            <div className={w.skeletonLine} style={{ width: '85%', height: 14, marginBottom: 20 }} />
            <div className={w.skeletonLine} style={{ width: '100%', height: 10, borderRadius: 6, marginBottom: 14 }} />
            <div className={w.skeletonLine} style={{ width: 140, height: 12 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function GenericContentSkeleton({ title = 'Carregando' }: { title?: string }) {
  return (
    <div className={w.skeletonContainer} aria-busy="true" aria-label={title}>
      <header className={w.top}>
        <div style={{ display: 'grid', gap: 10 }}>
          <div className={w.skeletonLine} style={{ width: 100, height: 12 }} />
          <div className={w.skeletonLine} style={{ width: 220, height: 28 }} />
        </div>
      </header>

      <div style={{ display: 'grid', gap: 18 }}>
        {[1, 2, 3].map((i) => (
          <div key={i} className={s.card} style={{ minHeight: 120 }}>
            <div className={w.skeletonLine} style={{ width: '50%', height: 18, marginBottom: 14 }} />
            <div className={w.skeletonLine} style={{ width: '90%', height: 14, marginBottom: 8 }} />
            <div className={w.skeletonLine} style={{ width: '70%', height: 14 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
