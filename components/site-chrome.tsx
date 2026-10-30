'use client';
import {usePathname} from 'next/navigation';
import {Navbar,MotionSystem} from './experience';
import {Footer} from './footer';
import {LayoutGroup} from 'motion/react';
export function SiteChrome({children}:{children:React.ReactNode}){
 const path=usePathname();const auth=['/cliente/entrar','/cliente/confirmar','/cliente/recuperar','/cliente/redefinir'];const portal=(path.startsWith('/cliente')&&!auth.includes(path))||path.startsWith('/admin');
 return <>{!portal&&<><Navbar/><MotionSystem/></>}<main id="conteudo"><LayoutGroup id="portal">{children}</LayoutGroup></main>{!portal&&<Footer/>}</>;
}
