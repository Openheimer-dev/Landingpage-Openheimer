'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth/client';
import s from './portal.module.css';

export function LoginForm() {
  const router = useRouter();
  const [notice,setNotice] = useState('');
  const [busy,setBusy] = useState(false);
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [code,setCode] = useState('');
  async function verifyEmail(send: boolean) {
    if (busy || !email.trim()) return;
    setBusy(true);
    try {
      const result = send
        ? await authClient.emailOtp.sendVerificationOtp({email: email.trim(), type: 'email-verification'})
        : await authClient.emailOtp.verifyEmail({email: email.trim(), otp: code.trim()});
      if (result.error) throw new Error('Não foi possível confirmar o e-mail. Confira os dados ou solicite outro código.');
      setNotice(send ? 'Se a conta estiver habilitada, confira o código no seu e-mail.' : 'E-mail confirmado. Entre com sua senha.');
      setCode('');
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Tente novamente.'); }
    finally { setBusy(false); }
  }
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setNotice('');
    try {
      const { data, error } = await authClient.signIn.email({ email: email.trim(), password });
      if (error) throw new Error('Não foi possível entrar. Confira seus dados e tente novamente.');
      if (!data?.user.emailVerified) {
        await authClient.signOut();
        setNotice('Confirme seu e-mail antes de entrar. Fale comigo para habilitar seu acesso.');
        return;
      }
      setPassword('');
      router.replace('/cliente');
      router.refresh();
    } catch (error) {
      setNotice((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function resetPassword() {
    if (!email.trim() || busy) return;
    setBusy(true);
    try {
      const { error } = await authClient.requestPasswordReset({ email: email.trim(), redirectTo: `${window.location.origin}/cliente/redefinir` });
      if (error) throw new Error('Recuperação indisponível.');
      setNotice('Se houver uma conta habilitada, você receberá as instruções por e-mail.');
    } catch { setNotice('Não foi possível solicitar a recuperação. Tente novamente.'); }
    setBusy(false);
  }
  return <form className={s.form} onSubmit={submit} aria-busy={busy}>
    <label>E-mail<input type="email" name="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required disabled={busy}/></label>
    <label>Senha<input type="password" name="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required disabled={busy}/></label>
    <button className="button" disabled={busy}>{busy?'Aguarde…':'Entrar'}</button>
    <button className="button" type="button" disabled={busy||!email.trim()} onClick={resetPassword}>Esqueci minha senha</button>
    <button className="button" type="button" disabled={busy||!email.trim()} onClick={()=>verifyEmail(true)}>Receber código de verificação</button>
    <label>Código de verificação<input name="verificationCode" inputMode="numeric" autoComplete="one-time-code" value={code} maxLength={12} onChange={event=>setCode(event.target.value)} disabled={busy}/></label>
    <button className="button" type="button" disabled={busy||!code.trim()||!email.trim()} onClick={()=>verifyEmail(false)}>Confirmar meu e-mail</button>
    <p role="status" aria-live="polite">{notice}</p>
  </form>;
}
