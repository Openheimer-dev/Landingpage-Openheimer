import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@/lib/auth/server';
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

export const dynamic = 'force-dynamic';

const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
};

function isSvgSafe(content: string): boolean {
  const lower = content.toLowerCase();
  // Verifica se realmente é SVG
  if (!lower.includes('<svg')) return false;

  // Bloqueia qualquer tag ou manipulador de evento perigoso (XSS/injeção)
  const dangerousPatterns = [
    '<script',
    '</script>',
    'javascript:',
    'onload=',
    'onerror=',
    'onclick=',
    'onmouseover=',
    'onfocus=',
    'xlink:href="javascript:',
    '<iframe',
    '<object',
    '<embed',
    'data:text/html',
  ];

  for (const pattern of dangerousPatterns) {
    if (lower.includes(pattern)) {
      return false;
    }
  }

  return true;
}

export async function POST(req: NextRequest) {
  try {
    const user = await currentUser();
    if (!user || !user.admin) {
      return NextResponse.json(
        { error: 'Não autorizado. Apenas administradores podem fazer upload de logomarcas.' },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('logo') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'Nenhum arquivo enviado.' }, { status: 400 });
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: `O arquivo ultrapassa o limite máximo de 2 MB (tamanho atual: ${(file.size / 1024 / 1024).toFixed(2)} MB).` },
        { status: 400 }
      );
    }

    const mime = file.type;
    const ext = ALLOWED_MIME_TYPES[mime];

    if (!ext) {
      return NextResponse.json(
        { error: 'Formato não suportado. Envie uma imagem PNG, JPG, WebP ou SVG seguro.' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Se for SVG, sanitiza e valida
    if (ext === 'svg') {
      const textContent = buffer.toString('utf-8');
      if (!isSvgSafe(textContent)) {
        return NextResponse.json(
          { error: 'Arquivo SVG rejeitado por conter scripts ou manipuladores inseguros.' },
          { status: 400 }
        );
      }
    }

    // Garante que o diretório public/uploads/saas existe
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'saas');
    await mkdir(uploadDir, { recursive: true });

    // Gera nome de arquivo único seguro
    const safeFilename = `${crypto.randomUUID()}.${ext}`;
    const filePath = path.join(uploadDir, safeFilename);

    await writeFile(filePath, buffer);

    const publicUrl = `/uploads/saas/${safeFilename}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      filename: safeFilename,
      size: file.size,
      mime,
    });
  } catch (err: any) {
    console.error('[UploadLogo] Erro interno ao salvar logomarca:', err);
    return NextResponse.json(
      { error: err.message || 'Erro ao processar o upload da logomarca.' },
      { status: 500 }
    );
  }
}
