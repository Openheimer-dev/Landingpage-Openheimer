'use client';
export default function ErrorPage({reset}:{reset:()=>void}){return <section className="container" style={{paddingTop:150,paddingBottom:100}}><h1>Não consegui carregar seu espaço.</h1><p>Tente novamente em alguns instantes. Seus dados continuam protegidos.</p><button className="button" onClick={reset}>Tentar novamente</button></section>;}
