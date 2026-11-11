# ERP Campo Vivo — Trabalho DW3

Implementação do sistema de controle de pastejo rotacionado especificado em `DW3_Trab03_atualizado.pdf`. A interface e a organização seguem o estilo do repositório Financeiro Cooperativa; a API usa módulos separados de rotas, controllers e models no padrão trabalhado na apostila de DW3.

## Escopo entregue

- CRUD para `pasto`, `piquete`, `animal` e `alocado`.
- Cada entidade tem cinco operações: listar (`GetAll`), consultar por ID, inserir, atualizar e remover logicamente (`removido = TRUE`). Listagem e consulta por ID ignoram registros removidos.
- Login obrigatório com senha armazenada por hash bcrypt e JWT nas rotas protegidas.
- Banco PostgreSQL persistente, tabela `usuarios` separada das quatro tabelas do estudo de caso, chaves estrangeiras, validações e índices.
- Servidores HTTP separados: API na porta 40000 e interface na 40100.
- `compose.yaml` descreve os dois servidores e o PostgreSQL em containers; o volume `pastejo_data` preserva os dados do banco.
- Interface responsiva em português com painel, busca, formulários e ações de visualizar, editar e remover.

## Estrutura

```text
backend/
  app.js
  apps/login/controller/ctlLogin.js
  apps/_crud/controllerFactory.js
  apps/_crud/modelFactory.js
  database/databaseConfig.sql
  database/databaseconfig.js
  database/init.js
  middleware/autenticaJWT.js
  routes/router.js
  Dockerfile
frontend/
  app.js
  public/index.html
  public/css/style.css
  public/js/app.js
  Dockerfile
compose.yaml
.env.example
```

`controllerFactory.js` e `modelFactory.js` evitam copiar a mesma implementação CRUD quatro vezes; a configuração segura de cada tabela fica numa lista fechada de nomes de tabela, chaves e campos. Os dados nunca são acessados diretamente pelo navegador: a interface usa `fetch` contra a API e envia o JWT no cabeçalho `Authorization: Bearer`.

## Configuração para execução futura

Nenhuma aplicação, container, banco, instalação de dependência ou teste foi executado nesta preparação. Para uma futura execução, copie `.env.example` para `.env` e troque todas as senhas e o `JWT_SECRET` por valores aleatórios próprios. Use o mesmo valor de senha do PostgreSQL em `POSTGRES_PASSWORD` e `DB_PASSWORD`; defina `JWT_SECRET` com no mínimo 32 caracteres e `ADMIN_PASSWORD` com no mínimo 10.

A implantação prevista é via Docker Compose. O PostgreSQL cria e mantém o volume persistente; quando o backend inicia, aplica o esquema e cria o administrador informado no `.env` caso ainda não exista. O `ADMIN_PASSWORD` não é salvo em texto puro: o backend gera hash bcrypt. Após a primeira criação, alterar `ADMIN_PASSWORD` no `.env` não redefine a senha já existente no banco.

Credenciais de exemplo do `.env.example` são apenas marcadores e não devem ser usadas como credenciais reais.

## Rotas da API

Todas as rotas abaixo, exceto `POST /Login` e `GET /health`, exigem JWT. IDs são numéricos positivos.

| Entidade | Listar | Consultar | Inserir | Atualizar | Remover logicamente |
|---|---|---|---|---|---|
| Pasto | `GET /getAllPasto` | `GET /getPastoByID/:id` | `POST /insertPasto` | `PUT /updatePasto/:id` | `DELETE /deletePasto/:id` |
| Piquete | `GET /getAllPiquete` | `GET /getPiqueteByID/:id` | `POST /insertPiquete` | `PUT /updatePiquete/:id` | `DELETE /deletePiquete/:id` |
| Animal | `GET /getAllAnimal` | `GET /getAnimalByID/:id` | `POST /insertAnimal` | `PUT /updateAnimal/:id` | `DELETE /deleteAnimal/:id` |
| Alocado | `GET /getAllAlocado` | `GET /getAlocadoByID/:id` | `POST /insertAlocado` | `PUT /updateAlocado/:id` | `DELETE /deleteAlocado/:id` |

`POST /Login` recebe `{ "username": "...", "password": "..." }` e devolve o token JWT. Os corpos de criação/atualização usam os nomes das colunas no banco (`descricao`, `areatotal`, `pastoidfk`, `nome`, `datanasc`, `animalidifk`, `piqueteidfk`, `datainicio`, `datafinal`). Coordenadas e data final são opcionais; `datafinal` não pode anteceder `datainicio`.

## Decisões e limites

- A tabela de login não conta como uma das quatro tabelas exigidas; ela é `usuarios`.
- `alocado` representa a relação N:N entre animal e piquete com datas de início/fim.
- As chaves estrangeiras preservam integridade referencial. Por isso, não é possível remover fisicamente um cadastro referenciado; a remoção do sistema é lógica.
- A sessão JWT fica em `sessionStorage`, conforme alternativa de armazenamento indicada no enunciado. Em produção, recomenda-se migrar para cookie `HttpOnly`, configurar HTTPS e rever políticas CORS e gestão de segredos.
- O .env local não deve ser versionado. O `.gitignore` o exclui.

## Referências de forma e conteúdo

- Trabalho DW3 atualizado: requisitos de negócio, CRUD, JWT, soft delete, dois servidores e Docker.
- Apostila DW3: separação Cliente-Servidor, Node.js/Express, API REST, módulos de login e CRUD, integração front-end/API e containers.
- `https://github.com/eajardini/dw3`: padrões didáticos de rotas e separação de módulos.
- `https://github.com/colavitepedro/dw3-financeiro-cooperativa`: organização backend/frontend, middleware JWT, PostgreSQL, `.env.example` e Compose.
