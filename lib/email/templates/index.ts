import { renderEmailHtml } from './base';

export function inviteEmailTemplate(data: { clientName: string; inviteUrl: string }) {
  return {
    subject: 'Seu acesso à OpenPage está pronto para ativação',
    html: renderEmailHtml({
      previewText: 'Ative seu acesso ao portal exclusivo para acompanhar o desenvolvimento do seu projeto.',
      title: 'Seu projeto agora tem um espaço exclusivo.',
      subtitle: `Olá, ${data.clientName}! Preparei seu ambiente de acompanhamento.`,
      contentHtml: `
        <p>Criei seu acesso na <strong>OpenPage</strong> para que você possa acompanhar cada etapa do seu site em tempo real, aprovar fases, trocar mensagens diretamente comigo e acessar todos os arquivos e prévias com total transparência e segurança.</p>
        <p>Para começar, clique no botão abaixo para confirmar seu endereço de e-mail e definir sua senha de acesso pessoal:</p>
      `,
      ctaText: 'Ativar meu acesso e definir senha',
      ctaUrl: data.inviteUrl,
      secondaryNote: 'Este link de ativação é seguro, individual e expira em 7 dias. Se precisar de assistência, responda a este e-mail.',
    }),
  };
}

export function verificationOtpEmailTemplate(data: { clientName?: string; otp: string }) {
  return {
    subject: 'Confirme seu endereço de e-mail — OpenPage',
    html: renderEmailHtml({
      previewText: `Seu código de verificação é ${data.otp}`,
      title: 'Confirmação de e-mail',
      subtitle: data.clientName ? `Olá, ${data.clientName}!` : 'Olá!',
      contentHtml: `
        <p>Utilize o código de verificação de 6 dígitos abaixo para confirmar sua identidade e ativar sua conta na OpenPage:</p>
        <div class="otp-card">
          <div class="otp-code">${data.otp}</div>
        </div>
        <p>Insira este código na tela de confirmação para validar seu endereço de forma definitiva.</p>
      `,
      secondaryNote: 'Este código é válido por 15 minutos e só pode ser utilizado uma vez. Se você não solicitou esta confirmação, desconsidere este e-mail.',
    }),
  };
}

export function passwordResetEmailTemplate(data: { clientName?: string; resetUrl: string }) {
  return {
    subject: 'Redefina sua senha da OpenPage',
    html: renderEmailHtml({
      previewText: 'Solicitação de redefinição de senha para o portal OpenPage.',
      title: 'Redefinição de senha',
      subtitle: data.clientName ? `Olá, ${data.clientName}!` : 'Olá!',
      contentHtml: `
        <p>Recebi uma solicitação para redefinir a senha de acesso ao seu portal de projetos na OpenPage.</p>
        <p>Para criar uma nova senha com segurança, clique no botão abaixo:</p>
      `,
      ctaText: 'Criar nova senha',
      ctaUrl: data.resetUrl,
      secondaryNote: 'Por segurança, este link é válido por tempo limitado. Se você não solicitou a troca de senha, sua conta permanece protegida e nenhuma ação é necessária.',
    }),
  };
}

export function accountActivatedEmailTemplate(data: { clientName: string; portalUrl: string }) {
  return {
    subject: 'Bem-vindo à sua área exclusiva — OpenPage',
    html: renderEmailHtml({
      previewText: 'Sua conta foi ativada com sucesso. Acesse seu portal de projetos.',
      title: 'Seu acesso está pronto!',
      subtitle: `Tudo pronto, ${data.clientName}.`,
      contentHtml: `
        <p>Sua conta na <strong>OpenPage</strong> foi ativada e sua senha foi configurada com sucesso.</p>
        <p>A partir de agora, você pode acompanhar o cronograma do seu projeto, visualizar etapas concluídas, realizar downloads de arquivos e conversar diretamente comigo sempre que precisar.</p>
      `,
      ctaText: 'Acessar meu portal',
      ctaUrl: data.portalUrl,
      secondaryNote: 'Você pode entrar a qualquer momento utilizando seu e-mail e a senha que acabou de cadastrar.',
    }),
  };
}

export function projectUpdateEmailTemplate(data: { clientName: string; projectName: string; updateBody: string; portalUrl: string }) {
  return {
    subject: `Atualização: ${data.projectName} — OpenPage`,
    html: renderEmailHtml({
      previewText: `Nova atualização publicada no projeto ${data.projectName}.`,
      title: 'Novidades no seu projeto',
      subtitle: `Projeto: ${data.projectName}`,
      contentHtml: `
        <p>Olá, ${data.clientName}! Acabei de registrar um novo avanço no seu projeto:</p>
        <blockquote style="margin: 20px 0; padding: 16px 20px; background-color: #F8F6F1; border-left: 3px solid #14263D; border-radius: 8px; color: #14263D; font-style: italic;">
          ${data.updateBody.replace(/\n/g, '<br>')}
        </blockquote>
        <p>Para ver o cronograma completo e o progresso das etapas, acesse o portal:</p>
      `,
      ctaText: 'Ver projeto no portal',
      ctaUrl: data.portalUrl,
      secondaryNote: 'Acompanhe cada detalhe da construção do seu site pelo portal.',
    }),
  };
}

export function supportReplyEmailTemplate(data: { clientName: string; messageExcerpt: string; portalUrl: string }) {
  return {
    subject: 'Você recebeu uma resposta sobre seu atendimento — OpenPage',
    html: renderEmailHtml({
      previewText: 'Miguel respondeu sua mensagem no atendimento da OpenPage.',
      title: 'Nova resposta no seu atendimento',
      subtitle: `Olá, ${data.clientName}!`,
      contentHtml: `
        <p>Respondi à sua mensagem no chat de atendimento da OpenPage:</p>
        <blockquote style="margin: 20px 0; padding: 16px 20px; background-color: #F8F6F1; border-left: 3px solid #14263D; border-radius: 8px; color: #14263D;">
          ${data.messageExcerpt.replace(/\n/g, '<br>')}
        </blockquote>
        <p>Clique abaixo para visualizar o histórico completo da conversa e continuar o contato:</p>
      `,
      ctaText: 'Responder no portal',
      ctaUrl: data.portalUrl,
      secondaryNote: 'O canal de suporte do portal permanece disponível para acompanhar suas dúvidas.',
    }),
  };
}
