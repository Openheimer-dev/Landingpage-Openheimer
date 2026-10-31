export type BaseEmailOptions = {
  previewText?: string;
  title: string;
  subtitle?: string;
  contentHtml: string;
  ctaText?: string;
  ctaUrl?: string;
  secondaryNote?: string;
};

export function renderEmailHtml(options: BaseEmailOptions): string {
  const { previewText, title, subtitle, contentHtml, ctaText, ctaUrl, secondaryNote } = options;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #F7F5F0;
      color: #14263D;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    table {
      border-collapse: separate;
    }
    .wrapper {
      width: 100%;
      background-color: #F7F5F0;
      padding: 40px 16px;
    }
    .container {
      max-width: 560px;
      margin: 0 auto;
      background-color: #FFFFFF;
      border-radius: 20px;
      border: 1px solid rgba(20, 38, 61, 0.08);
      overflow: hidden;
      box-shadow: 0 12px 40px rgba(20, 38, 61, 0.04);
    }
    .header {
      background-color: #14263D;
      padding: 32px 36px;
      text-align: left;
    }
    .brand-title {
      color: #E8D8BE;
      font-size: 19px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin: 0;
    }
    .brand-sub {
      color: rgba(232, 216, 190, 0.7);
      font-size: 12px;
      letter-spacing: 0.06em;
      margin-top: 4px;
      text-transform: uppercase;
    }
    .body {
      padding: 36px 36px 28px 36px;
    }
    .title {
      color: #14263D;
      font-size: 24px;
      font-weight: 700;
      line-height: 1.3;
      margin: 0 0 12px 0;
    }
    .subtitle {
      color: #5A697A;
      font-size: 15px;
      line-height: 1.5;
      margin: 0 0 24px 0;
    }
    .content {
      color: #2D3D52;
      font-size: 15px;
      line-height: 1.65;
    }
    .content p {
      margin: 0 0 18px 0;
    }
    .cta-container {
      margin: 32px 0 20px 0;
      text-align: left;
    }
    .btn {
      display: inline-block;
      background-color: #14263D;
      color: #FFFFFF !important;
      text-decoration: none;
      font-size: 15px;
      font-weight: 600;
      padding: 14px 28px;
      border-radius: 12px;
      border: 1px solid rgba(232, 216, 190, 0.3);
    }
    .otp-card {
      background-color: #F8F6F1;
      border: 1px solid rgba(20, 38, 61, 0.12);
      border-radius: 14px;
      padding: 22px;
      text-align: center;
      margin: 24px 0;
    }
    .otp-code {
      font-family: 'Courier New', Courier, monospace;
      font-size: 34px;
      font-weight: 700;
      letter-spacing: 0.35em;
      color: #14263D;
      margin: 0;
    }
    .secondary-note {
      color: #7E8B9B;
      font-size: 13px;
      line-height: 1.5;
      margin-top: 24px;
      padding-top: 18px;
      border-top: 1px solid rgba(20, 38, 61, 0.08);
    }
    .footer {
      background-color: #F8F6F1;
      padding: 24px 36px;
      border-top: 1px solid rgba(20, 38, 61, 0.06);
      text-align: left;
      font-size: 12px;
      color: #7A8795;
      line-height: 1.6;
    }
    .footer-name {
      color: #14263D;
      font-weight: 600;
    }
  </style>
</head>
<body>
  ${previewText ? `<div style="display:none;font-size:1px;color:#fff;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">${previewText}</div>` : ''}
  <table role="presentation" class="wrapper" width="100%">
    <tr>
      <td align="center">
        <table role="presentation" class="container" width="100%">
          <tr>
            <td class="header">
              <div class="brand-title">OPENHEIMER</div>
              <div class="brand-sub">Desenvolvimento Web &bull; Design Autoral</div>
            </td>
          </tr>
          <tr>
            <td class="body">
              <h1 class="title">${title}</h1>
              ${subtitle ? `<div class="subtitle">${subtitle}</div>` : ''}
              <div class="content">
                ${contentHtml}
              </div>
              ${ctaText && ctaUrl ? `
              <div class="cta-container">
                <a href="${ctaUrl}" target="_blank" class="btn">${ctaText} &rarr;</a>
              </div>` : ''}
              ${secondaryNote ? `<div class="secondary-note">${secondaryNote}</div>` : ''}
            </td>
          </tr>
          <tr>
            <td class="footer">
              <span class="footer-name">Miguel de Cassio Openheimer</span><br>
              Desenvolvimento de sites modernos, interfaces e experiências digitais.<br>
              Este é um e-mail transacional exclusivo enviado pelo portal OpenPage.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
