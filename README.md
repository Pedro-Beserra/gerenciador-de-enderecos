# Address Manager

Gerenciador de endereços com cadastro, busca, ordenação, paginação, edição e exclusão. Construído com **Node.js**, **Express**, **Turso (libSQL)** e **React**, com deploy full-stack na **Vercel**.

🌐 **Demo em produção:** https://gerenciador-enderecos.vercel.app/

## Tecnologias

- **Backend:** Node.js (ESM), Express 5, Turso / libSQL (`@libsql/client`)
- **Frontend:** React 19, TanStack React Query, Tailwind CSS v4, Webpack 5
- **Deploy:** Vercel (Frontend estático + Express Serverless Function em `/api/index.js`)

## Funcionalidades

- Listar endereços cadastrados com paginação
- Buscar por país, estado, cidade, bairro, rua, número, CEP ou apelido
- Ordenar por apelido, data de criação, atualização, cidade ou estado
- Criar, editar e excluir endereços com modal de confirmação e notificações (toast)
- Validação de campos obrigatórios e normalização automática de CEP (remove símbolos e valida 8 dígitos)

## Estrutura

```text
APIExpress/
├── api/
│   └── index.js                       # Entrypoint serverless da Vercel (reexporta o app Express)
├── backend/
│   ├── application/useCases/          # Casos de uso (create, list, getById, update, delete)
│   ├── domain/                        # Validação e normalização de CEP e número
│   ├── infrastructure/
│   │   ├── database/turso.js          # Cliente Turso (libSQL) com fallback local SQLite
│   │   └── http/                      # Controller e rotas Express (/v1/addresses)
│   ├── index.js                       # Configuração do app Express
│   └── package.json
├── frontend/
│   ├── components/                    # AddressForm, AddressList, FilterPopover, ConfirmDeleteModal
│   ├── services/addressService.js     # Cliente HTTP para /v1/addresses
│   ├── src/                           # App.jsx, index.js e estilos Tailwind
│   ├── webpack.config.js              # Build de produção e proxy /v1 -> localhost:3000 em dev
│   └── package.json
├── vercel.json                        # Build do frontend e rewrite de /v1/* para /api/index.js
└── package.json
```

## Como rodar localmente

**Pré-requisito:** Node.js 18+

Por padrão, sem variáveis de ambiente configuradas, o backend cria automaticamente um banco SQLite local em `backend/data/local.db`.

```bash
# 1. Instalar dependências na raiz (opcional, usado também pelo build da Vercel)
npm install

# 2. Rodar o Backend
cd backend
npm install
npm run dev
# API em http://localhost:3000

# 3. Rodar o Frontend (em outro terminal)
cd frontend
npm install
npm run dev
# App em http://localhost:5173 (com proxy automático de /v1 para localhost:3000)
```

## Variáveis de ambiente (Turso + Vercel)

Para persistência em produção na Vercel, configure as variáveis abaixo em **Settings → Environment Variables**:

| Variável | Descrição |
| :--- | :--- |
| `TURSO_DATABASE_URL` | URL do banco no Turso (ex: `libsql://seu-banco.turso.io`) |
| `TURSO_AUTH_TOKEN` | Token de autenticação (Read & Write) gerado no painel do Turso |

O arquivo `vercel.json` na raiz já configura automaticamente o build do frontend (`frontend/dist`) e o roteamento das requisições `/v1/*` para a Serverless Function em `api/index.js`.

## API

**Base URL:** `/v1` (localmente `http://localhost:3000/v1`)

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/addresses` | Listar endereços (suporta `search`, `page`, `limit`, `sortBy`, `order`) |
| `GET` | `/addresses/:id` | Buscar endereço por ID |
| `POST` | `/addresses` | Criar novo endereço |
| `PUT` | `/addresses/:id` | Atualizar endereço existente |
| `DELETE` | `/addresses/:id` | Excluir endereço |

### Exemplo de corpo (`POST` / `PUT`)

```json
{
  "pais": "Brasil",
  "estado": "PR",
  "cidade": "Curitiba",
  "bairro": "Centro",
  "rua": "Praça Tiradentes",
  "numero": "276",
  "cep": "80020-100",
  "apelido": "Catedral de Curitiba",
  "complemento": null
}
```

O campo `cep` aceita `80020100`, `80020-100` ou `80020 100` e é normalizado automaticamente para 8 dígitos numéricos (`80020100`).
