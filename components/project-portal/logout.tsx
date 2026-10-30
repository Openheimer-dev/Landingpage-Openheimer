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
      await authClient.signOut();
    } catch {
      // Mesmo com erro de rede ou timeout, prossegue para desautenticar localmente
    } finally {
      router.replace('/cliente/entrar');
      router.refresh();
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
