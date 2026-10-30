'use client';
import {useRef} from 'react';
import {usePathname,useRouter} from 'next/navigation';
import {useGSAP} from '@gsap/react';
import {gsap} from 'gsap';
import w from './workspace.module.css';
gsap.registerPlugin(useGSAP);
export function PageMotion({children}:{children:React.ReactNode}){
 const root=useRef<HTMLDivElement>(null);const path=usePathname();const router=useRouter();
 useGSAP(()=>{if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)gsap.fromTo(root.current,{opacity:.4,y:7},{opacity:1,y:0,duration:.26,ease:'power2.out'});},{scope:root,dependencies:[path],revertOnUpdate:true});
 return <section data-portal-content className={w.main} ref={root} onClickCapture={event=>{const anchor=(event.target as HTMLElement).closest('a');if(!anchor||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0||anchor.target||anchor.hasAttribute('download'))return;const url=new URL(anchor.href);if(url.origin!==window.location.origin||url.pathname===path||!/^\/(cliente|admin)(\/|$)/.test(url.pathname)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;event.preventDefault();gsap.to(root.current,{opacity:.5,y:-4,duration:.18,overwrite:true,onComplete:()=>router.push(url.pathname+url.search+url.hash)});}}>{children}</section>;
}
