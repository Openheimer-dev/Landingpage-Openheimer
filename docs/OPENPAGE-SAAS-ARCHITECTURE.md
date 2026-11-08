# OPENPAGE — Arquitetura da SaaS Factory Multi-Nicho
**Versão:** 1.0.0  
**Autor:** Antigravity (Lead Software Architect & Senior Full-Stack Engineer)  
**Projeto:** OpenPage Platform (`MIGUEL487/Landingpage-Openheimer`)  
**Hospedagem:** Vercel (`https://openpage-blush.vercel.app`)

---

## 1. Visão Geral e Filosofia Arquitetural

A **SaaS Factory Multi-Nicho** da OpenPage transforma a plataforma em uma fábrica de softwares operacionais para clientes de múltiplos segmentos, mantendo **uma única infraestrutura centralizada, um único login e isolamento rigoroso entre tenants**.

### Princípios Norteadores:
1. **Um único login OpenPage:** O cliente utiliza suas credenciais existentes do Neon Auth (`/cliente/entrar`). Nenhuma conta separada, nenhum redirecionamento para logins externos na Cloudflare ou Supabase.
2. **Central de Escolha Pós-Login (`/cliente`):** Ao autenticar-se, o cliente depara-se com uma central com duas decisões claras:
   - **Card 1: "Dashboard do projeto"** (`/cliente/dashboard`): Acesso ininterrupto ao portal de acompanhamento da landing page/site (etapas, atualizações, documentos, tickets, pagamentos).
   - **Card 2: "Meu negócio — SaaS"** (`/cliente/saas`): Acesso ao painel operacional do negócio. Quando o SaaS estiver em produção (`draft`, `building`, `testing`), o cartão fica visualmente desabilitado com o texto exato **“Seu site está sendo produzido”**, e qualquer tentativa de acesso via URL direta é bloqueada no servidor. Ao ser ativado pelo administrador, o cartão é liberado instantaneamente.
3. **Multi-Tenancy Lógico com `tenant_id`:** Toda leitura, gravação, ação de servidor e mutação valida a associação entre o usuário autenticado (`neon_auth.user.id`), o cadastro do cliente (`openpage_clients.id`) e a membership autorizada (`saas_memberships.tenant_id`).
4. **Especialização por Nicho sem Bloat:** Não são criadas colunas inúteis para imitar a barbearia em outros segmentos. Nichos de agendamento (Barbearia, Dentista, Clínica) operam com serviços e profissionais; nichos de consumo/varejo (Cafeteria, Restaurante, Loja de Roupas) operam com produtos, variantes de estoque e pedidos.

---

## 2. Auditoria e Reaproveitamento dos Repositórios de Barbearia

Foram auditados os repositórios de referência da Auto Stilo:
1. `MIGUEL487/template-barbearia-dono` (Next.js + Supabase + Cloudflare Workers)
2. `MIGUEL487/template-barbearia-cliente` (Catálogo e agendamento público)

### O que foi reaproveitado e adaptado:
* **Conceito de Agendamento com Duração e Buffer:** A barbearia utilizava `duration_minutes` e `buffer_minutes` para cálculo de slots de atendimento. Esse modelo foi portado para a tabela unificada `saas_services`.
* **Escala de Profissionais e Horários de Trabalho:** A estrutura de expediente semanal (`day_of_week`, `start_time`, `end_time`, `is_off`) foi portada para `saas_operating_hours`.
* **Fluxo de Status de Agendamento:** `pending` $\rightarrow$ `confirmed` $\rightarrow$ `completed` $\rightarrow$ `cancelled` $\rightarrow$ `no_show`.
* **Componentes de UI e Padrões de Design:**
  - Padrão de seletores customizados e date pickers inspirados em `custom-select.tsx` e `premium-date-picker.tsx`.
  - Cards de métricas operacionais e KPIs com tipografia Manrope e escala de 8px.
  - Padrão de personalização dinâmica de identidade visual (`brand_theme` aplicado como CSS Custom Properties no container do SaaS).

### Por que NÃO utilizar Supabase externo para o SaaS dentro da OpenPage:
* O Supabase Auth do projeto de barbearia opera com tokens JWT próprios e cookies separados de domínio Cloudflare. Tentar acoplá-lo diretamente à sessão Neon Auth da OpenPage resultaria em problemas de cookies de terceiros, sincronização de sessões, latência desnecessária e potenciais vazamentos de segurança.
* A solução robusta e recomendada é consolidar todo o modelo no **PostgreSQL / Neon da OpenPage via Drizzle ORM**, aproveitando o pool de conexões já existente, as transações ACID e a sessão segura do Neon Auth.

---

## 3. Modelo de Dados Unificado (PostgreSQL / Drizzle)

### A. Tabelas de Governança e Multi-Tenancy

```mermaid
erDiagram
    openpage_clients ||--o{ saas_tenants : "possui"
    saas_tenants ||--o{ saas_memberships : "tem"
    saas_tenants ||--o{ saas_modules : "habilita"
    saas_tenants ||--o{ saas_services : "oferece (agenda)"
    saas_tenants ||--o{ saas_professionals : "emprega (agenda)"
    saas_tenants ||--o{ saas_appointments : "agenda"
    saas_tenants ||--o{ saas_products : "vende (catálogo)"
    saas_products ||--o{ saas_variants : "possui grade"
    saas_tenants ||--o{ saas_orders : "recebe"
    saas_tenants ||--o{ saas_customers : "atende"
    saas_tenants ||--o{ saas_operating_hours : "funciona"
    saas_tenants ||--o{ saas_audit : "audita"
```

1. `saas_tenants`:
   - `id` (UUID PK): Identificador universal do tenant.
   - `client_id` (UUID FK $\rightarrow$ `openpage_clients.id`): Vínculo com o cliente no portal.
   - `project_id` (UUID FK $\rightarrow$ `openpage_projects.id`, opcional): Vínculo com projeto de landing page.
   - `slug` (TEXT UNIQUE): Identificador amigável na URL.
   - `business_type` (TEXT): `barbershop` | `coffee_shop` | `restaurant` | `dentist` | `clinic` | `clothing_store`.
   - `trade_name` (TEXT): Nome fantasia da empresa.
   - `tagline` (TEXT): Slogan ou descrição curta.
   - `logo_url` (TEXT): Logotipo da marca.
   - `brand_theme` (TEXT/JSON): Cores da marca (`primary`, `secondary`, `accent`, `surface`, `text`).
   - `timezone` (TEXT): Padrão `America/Sao_Paulo`.
   - `currency` (TEXT): Padrão `BRL`.
   - `status` (TEXT): `draft` | `building` | `testing` | `active` | `suspended` | `archived`.
   - `created_at`, `updated_at`, `activated_at`.

2. `saas_memberships`:
   - `id` (UUID PK).
   - `tenant_id` (UUID FK $\rightarrow$ `saas_tenants.id` ON DELETE CASCADE).
   - `user_id` (TEXT): Identificador Neon Auth do usuário.
   - `role` (TEXT): `owner` | `manager` | `staff`.
   - `status` (TEXT): `active` | `suspended` | `revoked`.
   - `CONSTRAINT uq_saas_membership UNIQUE(tenant_id, user_id)`.

3. `saas_modules`:
   - `id` (UUID PK).
   - `tenant_id` (UUID FK $\rightarrow$ `saas_tenants.id` ON DELETE CASCADE).
   - `module_key` (TEXT): `scheduling`, `catalog`, `orders`, `staff`, `tables`, `variants`, `customers`, `analytics`.
   - `enabled` (BOOLEAN).
   - `config` (TEXT/JSON).

---

## 4. Especialização dos 6 Nichos

| Nicho | Tipo | Módulos Ativos | Entidades Principais | O que NÃO deve aparecer |
| :--- | :--- | :--- | :--- | :--- |
| **Barbearia** | `barbershop` | `scheduling`, `staff`, `customers`, `analytics` | Barbeiros, Cortes, Barbas, Horários, Agendamentos | Pratos, Mesas, Tamanhos de roupa |
| **Dentista** | `dentist` | `scheduling`, `staff`, `customers`, `analytics` | Dentistas, Consultas, Procedimentos, Horários | Prontuários sensíveis (fase 2), Cortes |
| **Clínica** | `clinic` | `scheduling`, `staff`, `customers`, `analytics` | Médicos/Terapeutas, Especialidades, Consultas | Anamnese/dados médicos sensíveis, Barbeiros |
| **Cafeteria** | `coffee_shop` | `catalog`, `orders`, `customers`, `analytics` | Bebidas, Alimentos, Opções (Leite/Shot), Pedidos Kanban | Barbeiros, Consultas, Cadeiras |
| **Restaurante** | `restaurant` | `catalog`, `orders`, `tables`, `customers` | Cardápio por Categoria, Adicionais, Cozinha, Mesas | Barbeiros, Cortes, Grade de roupas |
| **Loja de Roupas** | `clothing_store` | `catalog`, `variants`, `orders`, `customers` | Coleções, Produtos, Tamanhos, Cores, Estoque, WhatsApp | Barbeiros, Cortes, Horários de consulta |

---

## 5. Fluxo de Autorização e Isolamento Rigoroso

Em qualquer rota `/cliente/saas` ou Server Action:
1. `currentUser()` do Neon Auth valida a sessão do usuário e o e-mail confirmado.
2. É realizada a consulta no banco:
   ```sql
   SELECT t.*, m.role
   FROM saas_tenants t
   JOIN saas_memberships m ON m.tenant_id = t.id
   WHERE t.id = $tenantId
     AND m.user_id = $userId
     AND m.status = 'active';
   ```
3. Se o usuário for administrador (`user.admin === true`), o acesso de visualização/gerenciamento é permitido globalmente.
4. Se o status do tenant for diferente de `active` (ex: `building`, `draft`), a rota rejeita o acesso no servidor com redirect ou mensagem de bloqueio, impedindo que o cliente burle o front-end digitando a URL diretamente.
5. Todas as mutações e queries filtram expressamente por `tenant_id`. Não há cruzamento de dados sob hipótese alguma.

---

## 6. Rotas da Aplicação

* `/cliente` — Central de escolha de produto pós-login (Card Projeto vs Card SaaS).
* `/cliente/dashboard` — Portal do projeto existente (preservado integralmente).
* `/cliente/saas` — Painel do negócio do tenant ativo (com seletor se houver múltiplos).
* `/cliente/saas/[section]` — Módulos operacionais (`agenda`, `pedidos`, `catalogo`, `equipe`, `clientes`, `configuracoes`).
* `/admin/saas` — Painel de controle e listagem de SaaS da fábrica.
* `/admin/saas/novo` — Assistente passo a passo de criação de SaaS.
* `/admin/saas/[id]` — Edição, gestão de módulos, pré-visualização e botão de ativação.
