'use client';
import {useRef} from 'react';
import {useGSAP} from '@gsap/react';
import {gsap} from 'gsap';
import type {Step} from '@/lib/projects/model';
import {progress} from '@/lib/projects/model';
import s from './progress.module.css';
gsap.registerPlugin(useGSAP);
export function ProjectProgress({steps}:{steps:Step[]}){
 const root=useRef<HTMLDivElement>(null);const fill=useRef<HTMLDivElement>(null);const value=progress(steps);const initialized=useRef(false);
 const current=steps.find(step=>['in_progress','awaiting_approval'].includes(step.status))??steps.find(step=>step.status==='pending');
 useGSAP(()=>{const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!initialized.current)gsap.set(fill.current,{scaleX:0});gsap.to(fill.current,{scaleX:value/100,duration:reduced?0:.65,ease:'power2.out',overwrite:true});initialized.current=true;},{scope:root,dependencies:[value]});
 if(!steps.length)return <div className={s.empty}><span className={s.neutral}/><p>Etapas ainda não configuradas</p></div>;
 return <div ref={root} className={s.progress} data-complete={value===100}><div className={s.caption}><span>{value===100?'Todas as etapas concluídas':'Seu projeto, em movimento'}</span><strong>{value}%</strong></div><div className={s.track} role="progressbar" aria-label="Etapas concluídas" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><div className={s.fill} ref={fill}/></div><div className={s.detail}><span>{steps.filter(step=>step.status==='completed').length} de {steps.length} etapas concluídas</span><span>Etapa atual: <b>{current?.name??'Concluído'}</b></span></div></div>;
}
