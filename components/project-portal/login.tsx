'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { getAuth, inMemoryPersistence, setPersistence, signInWithEmailAndPassword, sendPasswordResetEmail, sendEmailVerification, signOut } from 'firebase/auth';
import { getFirebaseApp } from '@/lib/firebase/client';
import s from './portal.module.css';

export function LoginForm() {
  const router = useRouter();
  const [notice,setNotice] = useState('');
  const [busy,setBusy] = useState(false);
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setNotice('');
    const auth = getAuth(getFirebaseApp());
    try {
      await setPersistence(auth,inMemoryPersistence);
      const {user} = await signInWithEmailAndPassword(auth,email.trim(),password);
      if (!user.emailVerified) {
        await sendEmailVerification(user);
        setNotice('Enviamos um link de verificação. Confirme seu e-mail e entre novamente.');
        return;
      }
      const response = await fetch('/api/auth/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:await user.getIdToken(true)})});
      const result = await response.json();
      if (!response.ok) { setNotice(result.error || 'Não foi possível concluir o login.'); return; }
      setPassword(''); router.replace('/cliente'); router.refresh();
    } catch (error) {
      const code = (error as {code?:string}).code;
      setNotice(code==='auth/too-many-requests'?'Muitas tentativas. Aguarde antes de tentar novamente.':'Não foi possível entrar. Confira e-mail e senha ou tente novamente mais tarde.');
    } finally {
      // Only the server-verified HttpOnly session persists, never the browser ID token.
      await signOut(auth).catch(()=>undefined);
      setBusy(false);
    }
  }
  async function resetPassword() {
    if (!email.trim() || busy) return;
    setBusy(true);
    try { await sendPasswordResetEmail(getAuth(getFirebaseApp()),email.trim()); } catch { /* Do not disclose whether an account exists. */ }
    setNotice('Se houver uma conta habilitada para esse e-mail, você receberá as instruções de recuperação.');
    setBusy(false);
  }
  return <form className={s.form} onSubmit={submit} aria-busy={busy}>
    <label>E-mail<input type="email" name="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required disabled={busy}/></label>
    <label>Senha<input type="password" name="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required disabled={busy}/></label>
    <button className="button" disabled={busy}>{busy?'Aguarde…':'Entrar'}</button>
    <button className="button" type="button" disabled={busy||!email.trim()} onClick={resetPassword}>Esqueci minha senha</button>
    <p role="status" aria-live="polite">{notice}</p>
  </form>;
}
