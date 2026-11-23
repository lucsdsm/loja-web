# Loja Web

## Tecnologias

React, TypeScript, Vite, React Router, Axios e CSS.

## Como rodar

Use Node.js 20.19+ na linha 20, ou 22.12 ou superior. Antes de iniciar o frontend, coloque a `loja-api` em execução seguindo o README do backend. Por padrão, a API roda em `http://localhost:8080`.

Na raiz do frontend, crie o arquivo `.env` com a URL da API, incluindo `/api`.

```env
VITE_API_URL=http://localhost:8080/api
```

Instale as dependências e inicie o Vite.

```sh
npm ci
npm run dev
```

Abra `http://localhost:5173`. Se alterar o `.env`, reinicie o Vite.

## Telas

- `/` — página inicial
- `/veiculos` — catálogo paginado
- `/veiculos/:id` — ficha do veículo e galeria de fotos
- `/login` — entrada na conta
- `/admin` — cadastro de usuários e veículos, restrito ao perfil `ADMIN`

O cadastro de veículos exige pelo menos uma foto JPEG ou PNG. A primeira foto enviada é usada como capa no catálogo.

## Proteção de rotas

As páginas inicial, de login e do catálogo são públicas, incluindo os detalhes dos veículos. Ao entrar, o frontend recebe um token JWT, consulta o perfil em `GET /api/usuarios/me` e guarda os dois no `sessionStorage`.

Ao abrir `/admin` sem sessão, o React Router redireciona para `/login`. Quem entra com o perfil `CLIENTE` vê uma mensagem de acesso restrito. Os formulários e o link **Painel admin** aparecem para quem tem o perfil `ADMIN`.

Nos cadastros, o Axios envia o JWT no cabeçalho `Authorization: Bearer <token>`. A API valida o token e exige o perfil `ADMIN` para cadastrar usuários e veículos, inclusive em chamadas diretas aos endpoints.

## Estrutura

- `src/screens` — telas da aplicação
- `src/components` — componentes compartilhados
- `src/services` — chamadas à API
- `src/contexts` — estado de autenticação
- `src/types` — tipos usados no frontend

As telas e os componentes usam `.tsx` para a interface, `.ts` para a lógica e `.css` para os estilos.

## Outros comandos

- `npm run lint` — verifica o código com ESLint
- `npm run build` — gera a versão de produção em `dist/`
- `npm run preview` — abre a versão de produção localmente após o build
