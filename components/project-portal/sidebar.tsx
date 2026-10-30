'use client';
import Link from 'next/link';
import { usePathname,useRouter } from 'next/navigation';
import {gsap} from 'gsap';
import {useEffect,useRef} from 'react';
import { LayoutDashboard, FolderOpen, Bell, FileText, LifeBuoy, UserRound, Users, Wallet, ArrowUpRight } from 'lucide-react';
import { LogoutButton } from './logout';
import {Logo} from '@/components/ui';
import {motion,useReducedMotion} from 'motion/react';
import s from './workspace.module.css';
export function Sidebar({admin=false}:{admin?:boolean}) {
  const path=usePathname(); const root=admin?'/admin':'/cliente';const reduced=useReducedMotion();const router=useRouter();const exitTween=useRef<gsap.core.Tween|null>(null);
  useEffect(()=>()=>{exitTween.current?.kill();},[]);
  const items=admin?[[root,'Visão geral',LayoutDashboard],[root+'/clientes','Clientes',Users],[root+'/projetos','Projetos',FolderOpen],[root+'/atualizacoes','Atualizações',Bell],[root+'/documentos','Documentos',FileText],[root+'/suporte','Suporte',LifeBuoy],[root+'/pagamentos','Pagamentos',Wallet]] as const:[[root,'Visão geral',LayoutDashboard],[root+'/projetos','Meus projetos',FolderOpen],[root+'/atualizacoes','Atualizações',Bell],[root+'/documentos','Documentos',FileText],[root+'/suporte','Suporte',LifeBuoy],[root+'/pagamentos','Pagamentos',Wallet],[root+'/conta','Minha conta',UserRound]] as const;
  return <aside className={s.sidebar}><Link href="/" className={s.portalLogo}><Logo/></Link><p className={s.sideTitle}><span>{admin?'MEU ESTÚDIO':'ÁREA DO CLIENTE'}</span></p><nav onClickCapture={event=>{if(reduced||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;const link=(event.target as HTMLElement).closest('a');if(!link)return;const url=new URL(link.href);if(url.pathname===path)return;const content=document.querySelector('[data-portal-content]');if(!content)return;event.preventDefault();exitTween.current?.kill();exitTween.current=gsap.to(content,{opacity:.5,y:-4,duration:.18,overwrite:true,onComplete:()=>router.push(url.pathname+url.search+url.hash)});}} aria-label={admin?'Administração':'Portal do cliente'}>{items.map(([href,label,Icon])=><Link key={href} href={href} aria-current={path===href?'page':undefined}>{path===href&&<motion.div aria-hidden="true" className={s.activeIndicator} layoutId="portal-active" transition={{duration:reduced?0:.24}}/>}<Icon size={17}/><span>{label}</span></Link>)}</nav><div className={s.sideFoot}><Link href="/contato">Conversar comigo <ArrowUpRight size={14}/></Link><LogoutButton/><Link href="/">Voltar ao site</Link></div></aside>;
}
