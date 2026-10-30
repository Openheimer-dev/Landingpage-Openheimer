'use client';
export default function Error({reset}:{reset:()=>void}){return <section className="container" style={{paddingBlock:160}}><h1>Não foi possível concluir.</h1><p>Confira os dados e sua sessão. Para concluir um projeto, marque todas as etapas como concluídas.</p><button className="button" onClick={reset}>Tentar novamente</button></section>;}
