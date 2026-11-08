'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from './sidebar';
import w from './workspace.module.css';

const AUTH_PATHS = new Set([
  '/cliente/entrar',
  '/cliente/ativar',
  '/cliente/confirmar',
  '/cliente/recuperar',
  '/cliente/redefinir',
]);

export function ClientePortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = AUTH_PATHS.has(pathname);
  const isChoiceHub = pathname === '/cliente';
  const isSaaSPage = pathname.startsWith('/cliente/saas');

  if (isAuthPage || isChoiceHub || isSaaSPage) {
    return <div style={{ minHeight: '100vh', background: '#0B1522', color: '#F8FAFC' }}>{children}</div>;
  }

  return (
    <div className={w.workspace}>
      <Sidebar admin={false} />
      <div className={w.mainArea} id="portal-content-area">
        {children}
      </div>
    </div>
  );
}

export function AdminPortalShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={w.workspace}>
      <Sidebar admin={true} />
      <div className={w.mainArea} id="admin-content-area">
        {children}
      </div>
    </div>
  );
}
