import { verifySmtpConnection, getSmtpConfig } from '../lib/email/mailer.ts';

console.log('--- TESTE DE CONFIGURAÇÃO SMTP (NODEMAILER) ---');
const config = getSmtpConfig();
console.log('Configuração detectada:');
console.log('- Host:', config.host);
console.log('- Port:', config.port);
console.log('- Secure (SSL):', config.secure);
console.log('- User:', config.user || '(não configurado)');
console.log('- Remetente:', config.from);
console.log('- Credencial presente?:', config.configured);

console.log('\nExecutando verifySmtpConnection()...');
const verification = await verifySmtpConnection();
if (verification.ok) {
  console.log('✓ Conexão SMTP autenticada com sucesso!');
} else {
  console.log('ℹ Conexão SMTP não estabelecida no ambiente local:', verification.error);
  console.log('  (Isso é esperado se as chaves SMTP_PASSWORD ou RESEND_API_KEY não estiverem no .env.local)');
}
console.log('\nTeste de infraestrutura concluído.');
