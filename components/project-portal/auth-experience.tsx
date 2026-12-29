'use client';
import Link from 'next/link';
import { useState, useEffect, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowLeft, Eye, EyeOff, LockKeyhole, Layers3, Sparkles, Check } from 'lucide-react';
import { authClient } from '@/lib/auth/client';
import { Logo } from '@/components/ui';
import { Notice } from '@/components/ui/notice';
import { PasswordChecklist } from '@/components/ui/password-checklist';
import { evaluatePassword } from '@/lib/auth/password';
import { authCopy } from '@/lib/i18n/auth-copy';
import { localeLabels, type Locale } from '@/lib/i18n/config';
import s from './auth.module.css';

export type AuthMode = 'login' | 'recover' | 'verify' | 'reset';

const copy = {
  login: ['Bom ter você aqui.', 'Seu projeto está tomando forma. Entre para acompanhar cada detalhe.', 'Entrar na minha conta'],
  recover: ['Recuperar senha', 'Informe seu e-mail para receber as instruções de redefinição.', 'Enviar instruções'],
  verify: ['Confirmar e-mail', 'Confirme seu e-mail uma única vez para ativar sua conta e começar a acompanhar seu projeto.', 'Confirmar meu e-mail'],
  reset: ['Crie sua nova senha.', 'Escolha uma senha segura para voltar a acessar sua área exclusiva.', 'Salvar nova senha'],
};

export function AuthExperience({
  mode,
  resetToken = '',
  resetError = '',
  resetLinkPresent = true,
  initialEmail = '',
  locale = 'pt-br',
  activated = false,
}: {
  mode: AuthMode;
  resetToken?: string;
  resetError?: string;
  resetLinkPresent?: boolean;
  initialEmail?: string;
  locale?: Locale;
  activated?: boolean;
}) {
  const t = (text: string) => authCopy(locale, text);
  useEffect(() => {
    document.documentElement.lang = localeLabels[locale].langCode;
  }, [locale]);
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [code, setCode] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(
    activated && mode === 'login'
      ? 'Sua conta foi ativada com sucesso! Você já pode entrar com seu e-mail e a senha criada.'
      : '',
  );
  const [success, setSuccess] = useState(activated && mode === 'login');
  const [codeSent, setCodeSent] = useState(false);
  const [fieldError, setFieldError] = useState('');
  const [invalidLink, setInvalidLink] = useState(!resetLinkPresent);
  const [verified, setVerified] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [title, description, action] = copy[mode].map(t);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setNotice('');
    setFieldError('');
    setSuccess(false);

    if (mode === 'reset' && password !== confirmation) {
      setFieldError('As senhas precisam ser iguais.');
      return;
    }
    const token = mode === 'reset' ? new URLSearchParams(window.location.search).get('token') : null;
    if (mode === 'reset' && !token) {
      setInvalidLink(true);
      return;
    }

    setBusy(true);
    try {
      if (mode === 'login') {
        const { data, error } = await authClient.signIn.email({ email: email.trim(), password });
        if (error?.code === 'EMAIL_NOT_VERIFIED') {
          setNeedsVerification(true);
          setNotice('Sua conta ainda precisa ser confirmada. Confirme seu e-mail uma única vez para ativá-la.');
          return;
        }
        if (error) {
          throw new Error('Não consegui validar seu acesso. Confira e-mail e senha e tente novamente.');
        }
        if (data?.user && data.user.emailVerified === false) {
          await authClient.signOut();
          setNeedsVerification(true);
          setNotice('Sua conta ainda precisa ser confirmada. Confirme seu e-mail uma única vez para ativá-la.');
          return;
        }
        const response = await fetch('/api/portal/access', { cache: 'no-store' });
        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          await authClient.signOut();
          throw new Error(body?.message || 'Seu acesso ainda não está habilitado. Fale comigo para conferir seu convite.');
        }
        const access = await response.json();
        setPassword('');
        router.replace(access.admin ? '/admin' : '/cliente');
        router.refresh();
        return;
      }

      if (mode === 'recover') {
        const { error } = await authClient.requestPasswordReset({
          email: email.trim(),
          redirectTo: `${window.location.origin}/cliente/redefinir`,
        });
        if (error) {
          throw new Error('Não foi possível enviar as instruções agora. Tente novamente em alguns instantes.');
        }
        setSuccess(true);
        setNotice('Se houver uma conta habilitada para este e-mail, as instruções chegarão em instantes. Confira também a pasta de spam.');
      }

      if (mode === 'verify') {
        if (!codeSent && !code.trim()) {
          const { error } = await authClient.emailOtp.sendVerificationOtp({
            email: email.trim(),
            type: 'email-verification',
          });
          if (error) {
            throw new Error('Não foi possível enviar a confirmação. Aguarde um pouco e tente novamente.');
          }
          setCodeSent(true);
          setSuccess(true);
          setNotice('Se o e-mail estiver cadastrado, você receberá um código de 6 dígitos. Digite-o abaixo.');
        } else {
          const { error } = await authClient.emailOtp.verifyEmail({
            email: email.trim(),
            otp: code.trim(),
          });
          if (error) {
            throw new Error('Código inválido ou expirado. Confira o código ou solicite outro.');
          }
          setVerified(true);
          setCode('');
          setSuccess(true);
          setNotice('E-mail confirmado com sucesso! Você não precisará confirmar novamente nos próximos acessos. Entre com seu e-mail e senha.');
        }
      }

      if (mode === 'reset') {
        const activeToken = resetToken || token;
        const { error } = await authClient.resetPassword({
          newPassword: password,
          token: activeToken!,
        });
        if (error) {
          const errCode = (error as { code?: string })?.code;
          const errMsg = String(error.message || '');
          if (errCode === 'INVALID_TOKEN' || errCode === 'TOKEN_EXPIRED' || errMsg.toLowerCase().includes('token')) {
            setInvalidLink(true);
            return;
          }
          setFieldError(error.message || 'Não foi possível salvar sua senha. Verifique os requisitos.');
          return;
        }
        setPassword('');
        setConfirmation('');
        window.history.replaceState({}, '', window.location.pathname);
        setSuccess(true);
        setNotice('Sua nova senha foi salva. Agora você pode entrar na sua conta.');
      }
    } catch (error) {
      if (mode === 'reset' && error && typeof error === 'object' && 'status' in error && (error.status === 400 || error.status === 410)) {
        setInvalidLink(true);
        return;
      }
      setNotice(
        mode === 'verify'
          ? codeSent || code.trim()
            ? 'Código inválido ou expirado. Confira o código ou solicite outro.'
            : 'Não foi possível enviar a confirmação. Aguarde um pouco e tente novamente.'
          : mode === 'recover'
            ? 'Não foi possível enviar as instruções agora. Tente novamente em alguns instantes.'
            : mode === 'reset'
              ? 'Não foi possível redefinir a senha. Seu link pode ter expirado; solicite novas instruções.'
              : error instanceof Error
                ? error.message
                : 'Não consegui validar seu acesso. Confira seus dados e se sua conta já foi habilitada.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={s.scene} aria-label={t("Acesso ao portal")} lang={locale}>
      <div className={s.shell}>
        <div className={s.formArea}>
          <Link href="/" className={s.brand} aria-label={t("Openheimer, voltar ao site")}>
            <Logo />
          </Link>
          <div className={s.content} key={mode}>
            <span className={s.eyebrow}>
              <span /> {t('SEU ESPAÇO, MAIS PERTO')}
            </span>
            <h1>
              {mode === 'verify' && verified
                ? t('E-mail confirmado!')
                : mode === 'reset' && success
                  ? t('Senha atualizada!')
                  : mode === 'reset' && invalidLink
                    ? t('Este link não está mais disponível.')
                    : title}
            </h1>
            <p className={s.description}>
              {mode === 'verify' && verified
                ? t(notice)
                : mode === 'reset' && success
                  ? t(notice)
                  : mode === 'reset' && invalidLink
                    ? t('Solicite um novo link para redefinir sua senha.')
                    : description}
            </p>
            {mode === 'verify' && verified ? (
              <Link className={s.primary} style={{ marginTop: 28 }} href="/cliente/entrar">
                {t('Entrar na minha conta')}
                <ArrowRight size={18} />
              </Link>
            ) : mode === 'reset' && (success || invalidLink) ? (
              <Link className={s.primary} style={{ marginTop: 28 }} href={success ? '/cliente/entrar' : '/cliente/recuperar'}>
                {t(success ? 'Ir para o login' : 'Solicitar novo link')}
                <ArrowRight size={18} />
              </Link>
            ) : (
              <form onSubmit={submit} className={s.form} aria-busy={busy}>
                {mode !== 'reset' && (
                  <label>
                    {t('E-mail')}
                    <input
                      name="email"
                      type="email"
                      placeholder="voce@exemplo.com"
                      autoComplete="email"
                      required
                      maxLength={254}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setCodeSent(false);
                        setCode('');
                        setNeedsVerification(false);
                      }}
                      disabled={busy}
                    />
                  </label>
                )}
                {(mode === 'login' || mode === 'reset') && (
                  <label>
                    {t(mode === 'reset' ? 'Nova senha' : 'Senha')}
                    <span className={s.password}>
                      <input
                        name="password"
                        type={show ? 'text' : 'password'}
                        placeholder={t(mode === 'reset' ? 'Pelo menos 12 caracteres' : 'Sua senha')}
                        autoComplete={mode === 'reset' ? 'new-password' : 'current-password'}
                        required
                        minLength={mode === 'reset' ? 12 : 1}
                        maxLength={128}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={busy}
                      />
                      <button
                        type="button"
                        onClick={() => setShow(!show)}
                        aria-label={t(show ? 'Ocultar senha' : 'Mostrar senha')}
                        aria-pressed={show}
                        disabled={busy}
                      >
                        {show ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </span>
                  </label>
                )}
                {mode === 'reset' && (
                  <div style={{ marginTop: -4, marginBottom: 8 }}>
                    <PasswordChecklist password={password} locale={locale} />
                  </div>
                )}
                {mode === 'reset' && (
                  <label>
                    {t('Confirmar nova senha')}
                    <input
                      name="confirmation"
                      type={show ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder={t('Digite a nova senha novamente')}
                      value={confirmation}
                      onChange={(e) => setConfirmation(e.target.value)}
                      required
                      minLength={12}
                      maxLength={128}
                      disabled={busy}
                      aria-invalid={!!fieldError}
                      aria-describedby={fieldError ? 'password-error' : undefined}
                    />
                    {fieldError && (
                      <span id="password-error" role="alert" className={s.error}>
                        {t(fieldError)}
                      </span>
                    )}
                  </label>
                )}
                {mode === 'reset' && <p className={s.description}>{t('Use de 12 a 128 caracteres. Prefira uma senha longa e exclusiva.')}</p>}
                {mode === 'verify' && (codeSent || code.length > 0) && (
                  <label>
                    {t('Código de confirmação')}
                    <input
                      name="code"
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      autoComplete="one-time-code"
                      placeholder="000000"
                      required
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      maxLength={6}
                      disabled={busy}
                    />
                  </label>
                )}
                {mode === 'login' && (
                  <Link className={s.forgot} href="/cliente/recuperar">
                    {t('Esqueci minha senha')}
                  </Link>
                )}
                {notice && (
                  <Notice
                    variant={success ? 'success' : 'error'}
                    title={t(success ? 'Tudo certo' : 'Atenção')}
                  >
                    <div>
                      <p style={{ margin: 0 }}>{t(notice)}</p>
                      {needsVerification && (
                        <Link
                          className={s.primary}
                          style={{ marginTop: 8, minHeight: 40, padding: '8px 14px', fontSize: 11 }}
                          href={`/cliente/confirmar?email=${encodeURIComponent(email)}`}
                        >
                          {t('Confirmar meu e-mail')} <ArrowRight size={15} />
                        </Link>
                      )}
                      {!success && mode === 'reset' && (
                        <Link href="/cliente/recuperar" style={{ display: 'inline-block', marginTop: 8, fontSize: 12 }}>
                          {t('Solicitar outro link')}
                        </Link>
                      )}
                    </div>
                  </Notice>
                )}
                <button className={s.primary} disabled={busy || (success && mode === 'reset')} type="submit">
                  {busy ? (
                    <>
                      <span className={s.spinner} /> {t('Aguarde…')}
                    </>
                  ) : (
                    <>
                      {mode === 'verify' && (codeSent || code.length > 0)
                        ? t('Confirmar meu e-mail')
                        : mode === 'verify' && codeSent
                          ? t('Reenviar confirmação')
                          : action}
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
                {mode === 'verify' && codeSent && (
                  <button
                    type="button"
                    className={s.textButton}
                    disabled={busy}
                    onClick={() => {
                      setCodeSent(false);
                      setCode('');
                      setNotice('');
                    }}
                  >
                    {t('Solicitar outro código')}
                  </button>
                )}
                {mode === 'verify' && !codeSent && (
                  <button
                    type="button"
                    className={s.textButton}
                    disabled={busy}
                    onClick={() => {
                      setCodeSent(true);
                      setNotice('Digite o código de 6 dígitos recebido.');
                    }}
                  >
                    {t('Já tenho um código')}
                  </button>
                )}
              </form>
            )}
            {mode === 'login' ? (
              <>
                <div className={s.support}>
                  <span>{t('Primeiro acesso ou precisa ativar sua conta?')}</span>
                  <Link href="/cliente/confirmar">
                    {t('Confirmar meu e-mail')} <ArrowRight size={14} />
                  </Link>
                </div>

                <div className={s.nonClientCard}>
                  <div className={s.nonClientHeader}>
                    <Sparkles size={15} style={{ color: '#14263D' }} />
                    <span>{t('Ainda não tem acesso à sua área exclusiva?')}</span>
                  </div>
                  <p className={s.nonClientText}>
                    {t('Este portal é restrito aos projetos ativos que desenvolvo. Quer tirar sua ideia do papel com um site de alto padrão?')}
                  </p>
                  <a
                    href="https://wa.me/5519991292235?text=Ol%C3%A1%20Miguel!%20Gostaria%20de%20solicitar%20um%20or%C3%A7amento%20para%20o%20meu%20projeto."
                    target="_blank"
                    rel="noopener noreferrer"
                    className={s.nonClientCta}
                  >
                    {t('Vamos começar seu projeto')} <ArrowRight size={14} />
                  </a>
                </div>
              </>
            ) : (
              <Link href="/cliente/entrar" className={s.back}>
                <ArrowLeft size={15} /> {t('Voltar para entrar')}
              </Link>
            )}
          </div>
          <p className={s.footnote}>
            <LockKeyhole size={13} /> {t('Acesso exclusivo para meus clientes.')} <Link href="/contato">{t('Precisa de ajuda?')}</Link>
          </p>
        </div>
        <aside className={s.visual} aria-label={t("Do primeiro esboço à sua próxima conquista")}>
          <div className={s.visualTop}>
            <span>{t('DO ESBOÇO À ENTREGA')}</span>
            <Layers3 size={20} />
          </div>
          <div className={s.sculpture} aria-hidden="true">
            <div className={s.orbit} />
            <div className={s.sheetBack} />
            <div className={s.sheetMid} />
            <div className={s.sheetFront}>
              <span className={s.miniLabel}>{t('SEU PRÓXIMO CAPÍTULO')}</span>
              <div className={s.arch} />
              <span className={s.cardLine} />
              <span className={s.cardLineShort} />
            </div>
            <span className={s.sphere} />
            <div className={s.floatingNote}>
              <span>
                <Check size={12} />
              </span>{' '}
              {t('Uma ideia ganhando forma.')}
            </div>
            <span className={s.star}>✧</span>
          </div>
          <div className={s.visualCopy}>
            <span>{t('CRIAR. ACOMPANHAR. CONQUISTAR.')}</span>
            <h2>
              {t('Cada detalhe,')}
              <br />
              {t('um passo mais perto.')}
            </h2>
            <p>
              {t('Um lugar tranquilo para acompanhar')}
              <br />{t('o que estou criando para você.')}
            </p>
          </div>
          <div className={s.visualBottom}>
            <span>{t('FEITO COM INTENÇÃO.')}</span>
            <span>01 — ∞</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
