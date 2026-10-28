> Registro da implementação anterior. A arquitetura e o Premium atuais estão em [CORRECAO-PESSOAL.md](CORRECAO-PESSOAL.md).

# Openheimer — implementação

## Direção
Hero cinematográfico com globo, título em três máscaras e contraste marinho/areia. Conteúdo editorial claro, com serviços em quatro campos, projetos de proporções diferentes, processo numerado como sequência, planos sem preços inventados e contato com a marca oficial. Manrope local evita downloads de fontes em produção. Nenhuma identidade foi recriada.

Tokens: #14263D marinho, #E8D8BE areia, #F0E5D3 papel, #4D5C69 texto secundário. Títulos fluidos, pesos 500–600, corpo 400. Movimento concentrado na entrada, revelações suaves e feedback de interação. A identidade e copy explícitas prevalecem sobre recomendações genéricas das skills.

## Arquitetura
- app/page.tsx: seções semânticas e conteúdo renderizado no servidor.
- components/experience.tsx: menu com foco controlado, animação, FAQ, dupla reprodução de vídeo.
- components/ui.tsx: marca oficial, CTA de contato e títulos.
- lib/content.ts: serviços, projetos, certificados, depoimentos, planos e FAQ tipados.
- lib/site-config.ts: contato, metadados e fontes do vídeo/poster.
- app/globals.css: tokens, composição e breakpoints.
- public/brand: SVGs e Manrope originais; manual da marca preservado em docs/IDENTIDADE.md; kit anterior recuperável no histórico Git.

## Dependências
GSAP e ScrollTrigger: entrada e revelações; contexto e media queries desfazem os efeitos no cleanup. Lenis: somente scroll por mouse, sincronizado ao ticker GSAP, sem scroll touch artificial. Movimento reduzido usa scroll nativo e vídeo pausado. Lucide: ícones de interface. Tailwind: camada utilitária, CSS para composição própria. Motion é reservado às interações declarativas do FAQ. Nenhum backend.

## Dados reais
WhatsApp 5519991292235 foi recuperado do site original fornecido no contexto; todas as ações comerciais usam o helper central. Alterar em lib/site-config.ts. Caso o campo seja esvaziado, o componente informa contato pendente em vez de produzir um link quebrado.

Sem preços aprovados: showPrices=false; Sob consulta. Certificados e depoimentos vazios; preencher apenas com material real e, para depoimentos, approved=true. Projetos candidatos e descrições fornecidos pelo usuário; verified=false até verificação externa. Prévia conceitual identificada em cada card; substituir por capturas reais e respectivas descrições após confirmação.

## Pendências externas
O proxy retornou 403 para os domínios CloudFront e Vercel. O usuário então forneceu um MP4 compacto válido (3 MB), copiado para public/media/globe.mp4. Poster extraído do próprio original em public/media/globe-poster.webp. Ambos são servidos localmente e não dependem de acesso externo. A mídia remota não é mais utilizada. Os projetos Vercel permanecem candidatos não verificados até a liberação de rede. Domínios foram salvos no rascunho do ambiente, cuja aplicação/publicação é separada da execução atual.

O script scripts/validate_video.py utiliza o arquivo real local. A tentativa inicial com vídeo sintético identificou a camada do Hero interceptando o controle de pausa; a sobreposição foi corrigida e a validação final usa o MP4 do usuário.

## Skills
Pacotes originais em /workspace/openheimer-referencias/pacotes. Skills locais em .agents/skills (não versionadas). Coleções de segurança ofensiva e projetos-fonte de bibliotecas foram arquivados sem execução. Inspira UI é Vue/Nuxt e não foi incorporado a Next.js. ZIP grande do Playwright não foi transferido; Playwright Python e Chromium já estavam disponíveis. Nenhum serviço externo de plugins foi instalado ou autenticado por esses ZIPs.
