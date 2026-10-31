'use client';

import React from 'react';
import { AlertCircle, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import s from './notice.module.css';

export type NoticeVariant = 'error' | 'success' | 'warning' | 'info';

export interface NoticeProps {
  variant?: NoticeVariant;
  title?: string;
  children: React.ReactNode;
  className?: string;
  role?: string;
}

export function Notice({
  variant = 'info',
  title,
  children,
  className = '',
  role = 'status',
}: NoticeProps) {
  const icons = {
    error: <AlertCircle size={18} strokeWidth={2.2} />,
    success: <CheckCircle2 size={18} strokeWidth={2.2} />,
    warning: <AlertTriangle size={18} strokeWidth={2.2} />,
    info: <Info size={18} strokeWidth={2.2} />,
  };

  return (
    <aside className={`${s.notice} ${s[variant]} ${className}`} role={role}>
      <div className={s.iconWrapper}>{icons[variant]}</div>
      <div className={s.body}>
        {title && <div className={s.title}>{title}</div>}
        <div className={s.message}>{children}</div>
      </div>
    </aside>
  );
}
