# Guia de Operação & Customização — Miguel de Cassio Openheimer Portfolio

Bem-vindo ao código-fonte do seu site institucional e comercial. Desenvolvido com **Next.js (App Router)**, **Tailwind CSS**, **TypeScript** e **Framer Motion**.

---

## 1. Como Rodar o Projeto

Abra o terminal na pasta do projeto (`miguel-portfolio`) e execute:

```bash
# Rodar em modo de desenvolvimento (abrirá em http://localhost:3000)
npm run dev

# Gerar build de produção otimizada
npm run build

# Iniciar servidor de produção
npm run start
```

---

## 2. Onde Trocar o Número de WhatsApp e Textos Principais

Abra o arquivo:
👉 `src/config/site.ts`

Lá você encontrará constantes centralizadas:
- `whatsappNumber`: Coloque seu número no formato `55DDDNÚMERO` (apenas dígitos).
- `name`: Seu nome completo.
- `slogan`: "Be creative" ou qualquer variação que desejar.
- `tagline` e `description`: Textos de apoio do Hero e SEO.
- `social`: Links para redes sociais.

---

## 3. Onde Alterar os Planos e Preços

No mesmo arquivo (`src/config/site.ts`), na constante `PLANS`:
- Preços do plano **Plus** e **Pro** para cada ano (1, 2 e 3 anos de domínio).
- Lista de recursos e diferenciais de cada plano.
- As mensagens geradas para o WhatsApp atualizam automaticamente conforme a escolha do cliente.

---

## 4. Onde Editar o Projeto de Destaque "GStudy"

Também em `src/config/site.ts`, na constante `GSTUDY_PROJECT`:
- `title`: Nome do projeto.
- `subtitle`: Subtítulo descritivo.
- `description`: Texto explicativo sobre o case de sucesso.
- `technologies`: Array com as tecnologias utilizadas.

---

## 5. Onde Adicionar e Atualizar os Certificados

Abra o arquivo:
👉 `src/data/certificates.ts`

Para adicionar ou editar certificados, basta alterar ou acrescentar itens no array `CERTIFICATES_DATA`:
```ts
{
  id: "meu-certificado-novo",
  title: "Nome do Curso",
  institution: "Nome da Instituição",
  workload: "40 horas",
  issueDate: "2024",
  category: "Front-end", // "Front-end" | "UI/UX Design" | "Arquitetura Web" | "Especialização"
  credentialId: "CODIGO-123",
  description: "Descrição breve do curso e do aprendizado.",
  skills: ["Next.js", "React", "TypeScript"],
  image: "/certificates/minha-imagem.png", // Coloque a imagem dentro da pasta /public/certificates
}
```

*Nota: O contador de certificados na página `/certificados` é calculado automaticamente pelo tamanho desse array.*
