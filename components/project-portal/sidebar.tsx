'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderOpen,
  Bell,
  FileText,
  LifeBuoy,
  UserRound,
  Users,
  Wallet,
  ArrowUpRight,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import { LogoutButton } from './logout';
import { Logo } from '@/components/ui';
import { motion, useReducedMotion } from 'motion/react';
import s from './workspace.module.css';

export function Sidebar({ admin = false }: { admin?: boolean }) {
  const path = usePathname();
  const root = admin ? '/admin' : '/cliente';
  const reduced = useReducedMotion();

  const items = admin
    ? ([
        [root, 'Visão geral', LayoutDashboard],
        [root + '/clientes', 'Clientes', Users],
        [root + '/projetos', 'Projetos', FolderOpen],
        [root + '/saas', 'SaaS', Sparkles],
        [root + '/atualizacoes', 'Atualizações', Bell],
        [root + '/documentos', 'Documentos', FileText],
        [root + '/suporte', 'Suporte', LifeBuoy],
        [root + '/pagamentos', 'Pagamentos', Wallet],
      ] as const)
    : ([
        ['/cliente', 'Central OpenPage', ArrowLeft],
        [root + '/dashboard', 'Meu projeto', LayoutDashboard],
        [root + '/projetos', 'Meus projetos', FolderOpen],
        [root + '/atualizacoes', 'Atualizações', Bell],
        [root + '/documentos', 'Documentos', FileText],
        [root + '/suporte', 'Suporte', LifeBuoy],
        [root + '/pagamentos', 'Pagamentos', Wallet],
        [root + '/conta', 'Minha conta', UserRound],
      ] as const);

  return (
    <aside className={s.sidebar} aria-label={admin ? 'Administração do estúdio' : 'Portal do cliente'}>
      <Link href="/" className={s.portalLogo} aria-label="Openheimer, voltar à página inicial">
        <Logo />
      </Link>
      <p className={s.sideTitle}>
        <span>{admin ? 'MEU ESTÚDIO' : 'ÁREA DO CLIENTE'}</span>
      </p>

      <nav aria-label={admin ? 'Navegação administrativa' : 'Navegação do cliente'}>
        {items.map(([href, label, Icon]) => {
          const isActive = path === href || (href !== root && href !== '/cliente' && path.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`${s.navLink} ${isActive ? s.navLinkActive : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={18} className={s.navIcon} aria-hidden="true" />
              <span>{label}</span>
              {isActive && !reduced && (
                <motion.span
                  layoutId={admin ? 'admin-nav-indicator' : 'client-nav-indicator'}
                  className={s.activeIndicator}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  aria-hidden="true"
                />
              )}
            </Link>
          );
        })}
      </nav>

      <div className={s.sideFooter}>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className={s.discreteSiteLink}
          title="Abrir site institucional da OpenPage"
        >
          <span>Site da OpenPage</span>
          <ArrowUpRight size={13} aria-hidden="true" />
        </a>
        <LogoutButton />
      </div>
    </aside>
  );
}
