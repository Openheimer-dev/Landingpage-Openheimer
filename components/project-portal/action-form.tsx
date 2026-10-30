'use client';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import s from './portal.module.css';
import w from './workspace.module.css';
function PendingFields({children}:{children:React.ReactNode}){const{pending}=useFormStatus();return <fieldset disabled={pending} style={{border:0,padding:0,margin:0,minWidth:0,display:'grid',gap:16}}>{children}{pending&&<p role="status">Salvando…</p>}</fieldset>;}
export function ActionForm({action,children,className}:{action:(data:FormData)=>Promise<void>;children:React.ReactNode;className?:string}) {
 const[notice,setNotice]=useState('');
 return <form className={className??s.form} action={async data=>{setNotice('');try{await action(data);setNotice('Alteração salva.');}catch(error){if(error && typeof error==='object' && 'digest' in error && String(error.digest).startsWith('NEXT_REDIRECT'))throw error;setNotice('Não foi possível salvar. Confira os campos e sua permissão de acesso.');}}}><PendingFields>{children}</PendingFields>{notice&&<p role="status" className={w.feedback}>{notice}</p>}</form>;
}
