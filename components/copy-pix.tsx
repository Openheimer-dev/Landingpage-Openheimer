'use client';
import { useState } from 'react';
export function CopyPix({value}:{value:string}) {
 const [notice,setNotice]=useState('');
 return <><button type="button" className="button" onClick={async()=>{try{await navigator.clipboard.writeText(value);setNotice('Chave copiada.');}catch{setNotice('Selecione e copie a chave exibida acima.');}}}>Copiar chave Pix</button><p role="status">{notice}</p></>;
}
