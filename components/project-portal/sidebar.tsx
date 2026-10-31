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
        [root + '/atualizacoes', 'Atualizações', Bell],
        [root + '/documentos', 'Documentos', FileText],
        [root + '/suporte', 'Suporte', LifeBuoy],
        [root + '/pagamentos', 'Pagamentos', Wallet],
      ] as const)
    : ([
        [root, 'Visão geral', LayoutDashboard],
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
          const isActive = path === href || (href !== root && path.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? 'page' : undefined}
            >
              {isActive && (
                <motion.div
                  aria-hidden="true"
                  className={s.activeIndicator}
                  layoutId={admin ? 'admin-active-tab' : 'cliente-active-tab'}
                  transition={{
                    type: 'spring',
                    stiffness: 380,
                    damping: 32,
                    duration: reduced ? 0 : 0.22,
                  }}
                />
              )}
              <Icon size={17} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className={s.sideFoot}>
        <Link href="/contato">
          Conversar comigo <ArrowUpRight size={14} />
        </Link>
        <LogoutButton />
        <Link href="/">Voltar ao site</Link>
      </div>
    </aside>
  );
}
