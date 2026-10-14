# Gestão Clínica — Front-end

Painel administrativo do sistema de gestão clínica. O back-end (Spring Boot) fica em
[TEDUND1BESNOTT1GR4_BACK](https://github.com/DanielTambon/TEDUND1BESNOTT1GR4_BACK).

## Tecnologias

| O quê | Para quê |
| --- | --- |
| [Next.js 16](https://nextjs.org) (App Router) + React 19 + TypeScript | Framework, rotas e tipagem |
| Tailwind CSS 4 | Estilos (tokens de cor em `src/app/globals.css`) |
| Motion (`motion/react`) | Animações |
| SWR | Busca de dados com cache e revalidação |
| React Hook Form + Zod | Formulários e validação (mesmas regras do back) |
| Sonner | Notificações (toasts) |
| Lucide | Ícones |

## Como rodar

1. Suba o back-end (porta padrão `8080`).
2. No front:

```bash
npm install
cp .env.example .env.local   # ajuste BACKEND_URL se o back não estiver em localhost:8080
npm run dev
```

3. Acesse http://localhost:3000 e entre com CPF e senha de um usuário cadastrado no banco.

## Como o front fala com o back

- Toda chamada a `/api/...` é repassada ao back pelo `rewrites` do `next.config.ts`.
  O back não tem CORS configurado, então o navegador só conversa com o próprio Next.
- Login: `POST /api/auth/login` com `{ cpf, senha }` devolve `{ token }` (JWT).
  O token fica num cookie e vai no header `Authorization: Bearer ...` em todas as chamadas (`src/lib/api.ts`).
- O token **expira em 15 minutos** e não há refresh: o front avisa 1 minuto antes e manda para o login ao vencer.
- `src/proxy.ts` redireciona para `/login` quem não tem token válido.
- Rotas `/api/admin/**` exigem o perfil `ADMINISTRADOR`. Erros chegam como `{ status, mensagem, campos }`.

## Estrutura

```
src/
  app/
    login/                 tela de login
    (painel)/              telas com menu lateral (exigem login)
      painel/              resumo de atividades (GET /api/admin/logs/resumo)
      clinicas/            CRUD completo — USE COMO MODELO
      setores/             a fazer
      convenios/           a fazer
      logs/                a fazer
  components/ui/           Button, Field, Modal, StatusBadge, PageHeader, EmptyState
  components/layout/       AppShell (menu lateral e sessão)
  lib/                     api.ts (cliente HTTP), auth.ts (token), format.ts (máscaras)
  services/                funções de chamada ao back por módulo
  types/api.ts             tipos de todos os DTOs do back (já inclui setor, convênio e logs)
```

## Divisão de tarefas

**Feito nesta branch (estrutura inicial):** configuração do projeto, tema claro/escuro, integração com o back,
login com JWT, proteção de rotas, layout com menu, painel de resumo e o módulo de Clínicas completo.

**Para o colega:**

1. **Setores** (`src/app/(painel)/setores`): lista + formulário + inativar/reativar, copiando o padrão de Clínicas.
   O formulário precisa de um select de clínicas ativas (`GET /api/admin/clinicas?ativo=true`).
   Criar `src/services/setores.ts`.
2. **Convênios** (`src/app/(painel)/convenios`): mesmo padrão. Regras: registro ANS com 6 dígitos, CNPJ obrigatório.
   Criar `src/services/convenios.ts`.
3. **Histórico** (`src/app/(painel)/logs`): tabela paginada de `GET /api/admin/logs` com filtros
   de período, ação, entidade e CPF (tipos `LogFiltro` e `Pagina<LogAdministrativoResponse>` já existem).
4. **Melhorias**: preencher endereço pelo CEP (ViaCEP) no formulário de clínica, máscaras de CNPJ/telefone
   e testes (Vitest + Testing Library).

## Fluxo de Git

- `main`: versão estável. Ninguém faz commit direto nela.
- Cada tarefa em uma branch própria a partir de `feature/estrutura-inicial` (ex.: `feature/setores`),
  depois um Pull Request para a branch de origem. Quando tudo estiver pronto, PR de `feature/estrutura-inicial` para `main`.
