'use client';

import { useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Layers3, CheckCircle2 } from 'lucide-react';
import { Logo } from '@/components/ui';
import { Notice } from '@/components/ui/notice';
import { PasswordChecklist } from '@/components/ui/password-checklist';
import { evaluatePassword } from '@/lib/auth/password';
import { activateClientAccount } from '@/lib/projects/invitations';
import s from './auth.module.css';

interface ActivateExperienceProps {
  token: string;
  client?: {
    id: string;
    name: string;
    email: string;
  };
  error?: string;
  expired?: boolean;
  alreadyAccepted?: boolean;
}

export function ActivateExperience({
  token,
  client,
  error,
  expired,
  alreadyAccepted,
}: ActivateExperienceProps) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  const isInvalidToken = !token || !client || Boolean(error) || expired || alreadyAccepted;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    if (password !== confirmPassword) {
      setFormError('As senhas digitadas não coincidem.');
      return;
    }

    const { isValid } = evaluatePassword(password);
    if (!isValid) {
      setFormError('A senha precisa atender a todos os critérios de segurança abaixo.');
      return;
    }

    const formData = new FormData();
    formData.set('token', token);
    formData.set('password', password);
    formData.set('confirmPassword', confirmPassword);

    startTransition(async () => {
      try {
        const res = await activateClientAccount(formData);
        if (!res.success) {
          setFormError(res.error || 'Não foi possível ativar sua conta agora.');
          return;
        }

        setIsSuccess(true);
        // After 2.5s redirect to login with activated flag
        setTimeout(() => {
          router.replace('/cliente/entrar?activated=1');
        }, 2200);
      } catch (err) {
        setFormError('Ocorreu um erro inesperado. Tente novamente ou fale comigo.');
      }
    });
  }

  return (
    <section className={s.scene} aria-label="Ativação do acesso ao portal">
      <div className={s.shell}>
        <div className={s.formArea}>
          <Link href="/" className={s.brand} aria-label="Openheimer, voltar ao site">
            <Logo />
          </Link>

          <div className={s.content}>
            <span className={s.eyebrow}>
              <span /> ATIVAÇÃO DE ACESSO EXCLUSIVO
            </span>

            {isInvalidToken ? (
              <div style={{ display: 'grid', gap: 16 }}>
                <h1>
                  {alreadyAccepted
                    ? 'Convite já utilizado'
                    : expired
                      ? 'Convite expirado'
                      : 'Link de ativação indisponível'}
                </h1>

                <p className={s.description}>
                  {alreadyAccepted
                    ? 'Este convite de ativação já foi aceito anteriormente. Você já pode entrar com sua senha.'
                    : expired
                      ? 'Este link de ativação expirou por segurança. Entre em contato comigo para gerar um novo link.'
                      : error || 'O link de ativação é inválido ou incompleto.'}
                </p>

                <Notice
                  variant={alreadyAccepted ? 'info' : 'warning'}
                  title={alreadyAccepted ? 'Conta já ativada' : 'Precisa de um novo link?'}
                >
                  {alreadyAccepted
                    ? 'Sua conta já está pronta para uso no portal.'
                    : 'Por motivos de segurança, os convites de primeiro acesso têm prazo de validade de 7 dias.'}
                </Notice>

                <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {alreadyAccepted ? (
                    <Link className={s.primary} href="/cliente/entrar">
                      Entrar no Portal <ArrowRight size={18} />
                    </Link>
                  ) : (
                    <a
                      className={s.primary}
                      href="https://wa.me/5519991292235?text=Ol%C3%A1%20Miguel!%20Meu%20link%20de%20ativa%C3%A7%C3%A3o%20da%20OpenPage%20expirou%20ou%20est%C3%A1%20inv%C3%A1lido."
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Falar comigo no WhatsApp <ArrowRight size={18} />
                    </a>
                  )}

                  <Link href="/cliente/entrar" className={s.back}>
                    Ir para tela de login
                  </Link>
                </div>
              </div>
            ) : isSuccess ? (
              <div style={{ display: 'grid', gap: 16 }}>
                <h1>Conta ativada com sucesso!</h1>
                <p className={s.description}>
                  Sua senha foi cadastrada e seu acesso exclusivo foi habilitado. Redirecionando para a tela de acesso...
                </p>

                <Notice variant="success" title="Tudo pronto!">
                  Sua conta foi ativada. Agora você já pode entrar no portal utilizando seu e-mail e a senha cadastrada.
                </Notice>

                <Link className={s.primary} style={{ marginTop: 12 }} href="/cliente/entrar?activated=1">
                  Entrar no Portal agora <ArrowRight size={18} />
                </Link>
              </div>
            ) : (
              <>
                <h1>Olá, {client.name.split(' ')[0]}!</h1>
                <p className={s.description}>
                  Crie sua senha de acesso para acompanhar o desenvolvimento do seu projeto em tempo real.
                </p>

                {formError && (
                  <Notice variant="error" title="Atenção">
                    {formError}
                  </Notice>
                )}

                <form onSubmit={handleSubmit} className={s.form} aria-busy={isPending}>
                  <label>
                    E-mail do seu acesso
                    <input
                      type="email"
                      value={client.email}
                      readOnly
                      disabled
                      style={{ opacity: 0.85, cursor: 'not-allowed' }}
                    />
                  </label>

                  <label>
                    Crie sua senha segura
                    <span className={s.password}>
                      <input
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Mínimo 12 caracteres"
                        autoComplete="new-password"
                        required
                        minLength={12}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={isPending}
                        maxLength={128}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                        disabled={isPending}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </span>
                  </label>

                  {/* Password Strength Checklist */}
                  <div style={{ marginTop: -4, marginBottom: 8 }}>
                    <PasswordChecklist password={password} />
                  </div>

                  <label>
                    Confirme sua senha
                    <span className={s.password}>
                      <input
                        name="confirmPassword"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Repita a senha criada"
                        autoComplete="new-password"
                        required
                        minLength={12}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        disabled={isPending}
                        maxLength={128}
                      />
                    </span>
                  </label>

                  <button className={s.primary} disabled={isPending} type="submit" style={{ marginTop: 12 }}>
                    {isPending ? (
                      <>
                        <span className={s.spinner} /> Ativando sua conta…
                      </>
                    ) : (
                      <>
                        Ativar meu acesso <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </form>

                <p className={s.footnote} style={{ marginTop: 24 }}>
                  <LockKeyhole size={13} /> Seus dados e seu acesso estão protegidos por criptografia de ponta a ponta.
                </p>
              </>
            )}
          </div>
        </div>

        <aside className={s.visual} aria-label="Bem-vindo ao seu novo portal">
          <div className={s.visualTop}>
            <span>PRIMEIRO ACESSO</span>
            <Layers3 size={20} />
          </div>

          <div className={s.sculpture} aria-hidden="true">
            <div className={s.orbit} />
            <div className={s.sheetBack} />
            <div className={s.sheetMid} />
            <div className={s.sheetFront}>
              <span className={s.miniLabel}>BEM-VINDO À OPENPAGE</span>
              <div className={s.arch} />
              <span className={s.cardLine} />
              <span className={s.cardLineShort} />
            </div>
            <span className={s.sphere} />
            <div className={s.floatingNote}>
              <span>
                <CheckCircle2 size={13} />
              </span>{' '}
              Seu projeto em boas mãos.
            </div>
            <span className={s.star}>✧</span>
          </div>

          <div className={s.visualCopy}>
            <span>PROCESSO TRANSPARENTE</span>
            <h2>
              Cada detalhe,
              <br />
              acompanhado de perto.
            </h2>
            <p>
              Aqui você terá acesso a cronogramas,
              <br />
              etapas, atualizações e suporte direto comigo.
            </p>
          </div>

          <div className={s.visualBottom}>
            <span>DESENVOLVIMENTO DEDICADO</span>
            <span>MIGUEL OPENHEIMER</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
