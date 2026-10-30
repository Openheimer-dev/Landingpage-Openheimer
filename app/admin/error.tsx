'use client';
export default function Error({reset}:{reset:()=>void}) {return <section className="container portal-content"><h1>Não foi possível concluir.</h1><p>Confira os dados e suas permissões. Sua sessão pode ter expirado.</p><button className="button" onClick={reset}>Tentar novamente</button></section>;}
