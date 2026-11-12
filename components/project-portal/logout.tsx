'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth/client';

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function logout() {
    setBusy(true);
    setError('');
    try {
      const { error } = await authClient.signOut();
      if (error) throw new Error('Não foi possível encerrar a sessão. Tente novamente.');
      router.replace('/cliente/entrar');
      router.refresh();
    } catch {
      setError('Não foi possível encerrar a sessão. Tente novamente.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button className="button" disabled={busy} onClick={logout}>
        {busy ? 'Saindo…' : 'Sair da conta'}
      </button>
      {error && <p role="status">{error}</p>}
    </>
  );
}
