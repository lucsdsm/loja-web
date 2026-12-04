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

## ZIP para publicação

O build de produção abaixo usa `/api`, de forma que o frontend e a API sejam acessados pela mesma origem. Na raiz do projeto, execute no PowerShell:

```powershell
$env:VITE_API_URL = '/api'
npm.cmd ci
npm.cmd run build
New-Item -ItemType Directory -Force artifacts | Out-Null
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.IO.Compression
$raizDist = (Resolve-Path 'dist').Path
$caminhoZip = Join-Path (Resolve-Path 'artifacts').Path 'loja-web.zip'
if (Test-Path -LiteralPath $caminhoZip) { Remove-Item -LiteralPath $caminhoZip }
$arquivo = [System.IO.Compression.ZipFile]::Open($caminhoZip, [System.IO.Compression.ZipArchiveMode]::Create)
try {
    Get-ChildItem -LiteralPath $raizDist -File -Recurse | ForEach-Object {
        $nomeEntrada = $_.FullName.Substring($raizDist.Length + 1).Replace('\', '/')
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($arquivo, $_.FullName, $nomeEntrada) | Out-Null
    }
} finally { $arquivo.Dispose() }
```

Publique o conteúdo do ZIP na raiz do servidor web e configure o fallback de rotas para `index.html`. Configure também um proxy para encaminhar `/api/` a `http://127.0.0.1:8080` mantendo o caminho. Exemplo de locais do Nginx dentro do bloco `server`:

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:8080;
    proxy_set_header Host $host;
    client_max_body_size 12m;
}
location / {
    try_files $uri $uri/ /index.html;
}
```

O `root` do Nginx deve apontar para a pasta onde o ZIP foi extraído. O proxy pressupõe que a API e o servidor web estejam na mesma máquina; ajuste o endereço de destino se a infraestrutura do professor for diferente.

## Telas

- `/` — página inicial
- `/veiculos` — catálogo paginado de veículos disponíveis, com busca por marca ou modelo e filtros de preço e ano-modelo
- `/veiculos/:id` — ficha do veículo e galeria de fotos
- `/login` — entrada na conta
- `/cadastro` — criação de conta de cliente
- `/admin` — gerenciamento de usuários, veículos e test-drives, restrito ao perfil `ADMIN`

O cadastro de veículos exige pelo menos uma foto JPEG, PNG ou WebP. A primeira foto enviada é usada como capa no catálogo.

No painel administrativo, **Desativar** retira o veículo do catálogo sem apagar fotos ou agendamentos existentes. O administrador pode reativá-lo alterando a situação para **Disponível**.

## Agendamento de test-drive

Clientes autenticados podem agendar test-drives na página de detalhes de um veículo, consultar seus agendamentos e cancelar os futuros. O painel administrativo possui a aba **Test-drives**. Nela, o administrador seleciona um cliente ativo, um veículo disponível, a data e um dos horários livres retornados pela API.

Cada test-drive dura 30 minutos. Os horários começam a cada 30 minutos, de segunda a sábado, das 9h às 16h30, com término até 17h. O painel mostra a agenda por data e veículo, incluindo os estados confirmado, cancelado e realizado. O administrador pode cancelar reservas futuras e marcar test-drives encerrados como realizados.

Depois de um cadastro ou cancelamento, a disponibilidade é consultada novamente. Caso outro pedido ocupe o horário antes da confirmação, a API rejeita o conflito e o frontend apresenta a mensagem recebida.

## Proteção de rotas

As páginas inicial, de login e do catálogo são públicas, incluindo os detalhes dos veículos. Ao entrar, o frontend recebe um token JWT, consulta o perfil em `GET /api/usuarios/me` e guarda os dois no `sessionStorage`.

Ao abrir `/admin` sem sessão, o React Router redireciona para `/login`. Quem entra com o perfil `CLIENTE` vê uma mensagem de acesso restrito. Os formulários e o link **Painel admin** aparecem para quem tem o perfil `ADMIN`.

Nos cadastros e agendamentos, o Axios envia o JWT no cabeçalho `Authorization: Bearer <token>`. A API valida o token e exige o perfil `ADMIN` para gerenciar usuários e veículos. Clientes podem gerenciar seus próprios test-drives.

## Estrutura

- `src/screens` — telas da aplicação
- `src/components` — componentes compartilhados
- `src/services` — chamadas à API
- `src/contexts` — estado de autenticação
- `src/types` — tipos usados no frontend

As telas e os componentes usam `.tsx` para a interface, `.ts` para a lógica e `.css` para os estilos.

As chamadas relacionadas à agenda ficam em `src/services/testDriveService.ts`, e os contratos usados pelo painel ficam em `src/types/testDrive.ts`.

## Outros comandos

- `npm run lint` — verifica o código com ESLint
- `npm run build` — gera a versão de produção em `dist/`
- `npm run preview` — abre a versão de produção localmente após o build


## Testes automatizados

Os testes usam Vitest, Testing Library e jsdom. Com as dependências instaladas,
execute na raiz do frontend:

```sh
npm test
```

Para manter os testes em execução durante o desenvolvimento, use
`npm run test:watch`. A API e o banco não precisam estar em execução: as
respostas dos serviços são simuladas nos testes de interface.

Os cenários cobertos são:

- Renderização dos veículos recebidos na listagem do catálogo.
- Bloqueio do login quando os campos obrigatórios estão vazios.
- Validação dos campos obrigatórios e da fotografia no cadastro de veí­culo.
- Envio do cliente, veí­culo e horário selecionados no formulário de test-drive.
- Consulta de veí­culos com paginação e tratamento de falha de rede no serviço.

Os testes ficam na pasta `tests/`.
