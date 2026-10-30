import w from '@/components/project-portal/workspace.module.css';
export default function Loading(){return <div className={w.workspace}><div/><div aria-busy="true" aria-label="Carregando seu espaço"><div className={w.stats}>{[1,2,3,4].map(i=><div className={w.skeleton} key={i}/>)}</div><div className={w.skeleton}/></div></div>;}
