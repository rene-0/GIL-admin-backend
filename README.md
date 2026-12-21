# GIL-admin-backend

**GIL — Gestão inteligente para lanchonetes**

Backend do painel administrativo para lanchonetes, pizzarias e estabelecimentos semelhantes. Reúne operações de atendimento via WhatsApp, pedidos, catálogo e estoque em uma API HTTP.

## Sobre o projeto

O projeto surgiu de conversas com donos de lanchonetes e pizzarias sobre a dificuldade de atender muitas mensagens pelo WhatsApp sem dedicar uma pessoa exclusivamente a essa tarefa. A proposta é facilitar o atendimento com respostas automáticas e permitir que a equipe acompanhe as conversas. Durante o desenvolvimento, foram incorporadas funcionalidades adicionais como a gestão de estoque e dos horários de atendimento.

Este repositório contém o backend. A integração com serviços externos depende da configuração do ambiente.

## Demonstração

<img src="./docs/images/login.png" alt="Tela de login" width="300"><img src="./docs/images/pedidos.png" alt="Gestão de pedidos" width="300"><img src="./docs/images/atendimento.png" alt="Tela de atendimento" width="300"><img src="./docs/images/mesas.png" alt="Tela de mesas" width="300"><img src="./docs/images/produtos.png" alt="Tela de produtos" width="300"><img src="./docs/images/ingredientes.png" alt="Tela de ingredientes" width="300"><img src="./docs/images/estoque.png" alt="Tela de estoque" width="300"><img src="./docs/images/agenda.png" alt="Tela de agenda" width="300"><img src="./docs/images/configuracao.png" alt="Tela de configuração" width="300">

## Funcionalidades implementadas

- **Atendimento:** recebimento de eventos do WhatsApp, registro de contatos e mensagens, consulta de conversas e envio de mensagens pelo atendimento.
- **Respostas automáticas:** fluxo com verificação de horários e geração de respostas com Gemini; há tratamento de mensagens de áudio e execução de ações de atendimento, como registro de pedidos.
- **Pedidos:** criação, consulta, atualização e exclusão de pedidos, com regras para modalidades de entrega e associação a mesas.
- **Catálogo:** cadastro e manutenção de produtos e ingredientes, incluindo receitas e opções de personalização.
- **Estoque:** cadastro de itens, movimentações de entrada, ajuste e perda, consulta de saldo e histórico. O consumo dos pedidos considera a composição dos produtos.
- **Operação:** gestão de mesas, horários de funcionamento, exceções de horário e configurações do estabelecimento.
- **Atualizações em tempo real:** emissão de eventos de novas mensagens e pedidos com Socket.IO.
- **Acesso ao painel:** fluxo de login e autenticação para as rotas administrativas.

## Tecnologias utilizadas

| Tecnologia              | Uso no projeto                                                                            |
| ----------------------- | ----------------------------------------------------------------------------------------- |
| TypeScript              | Tipagem dos contratos, entidades e casos de uso                                           |
| Node.js                 | Execução do backend                                                                       |
| Express                 | Rotas, middlewares e processamento HTTP                                                   |
| PostgreSQL              | Persistência relacional dos dados                                                         |
| Sequelize               | Acesso ao PostgreSQL, migrações e seeds                                                   |
| Redis                   | Cache das configurações da aplicação e suporte às filas                                   |
| BullMQ                  | Filas e processamento assíncrono de mensagens com Redis                                   |
| Socket.IO               | Emissão de eventos de mensagens e pedidos em tempo real                                   |
| Joi                     | Validação de entradas das rotas                                                           |
| API oficial do WhatsApp | Recebimento de eventos e envio de mensagens pelo atendimento                              |
| API do Gemini           | Atendimento automatizado por texto e transcrição de áudios para processamento na conversa |
| Docker e Docker Compose | Imagens e definição dos serviços para execução local                                      |

## Como executar

### Com Docker Compose

Pré-requisitos: Docker com Docker Compose e acesso às configurações necessárias para o ambiente local.

1. Copie `.env.example` para `.env` e preencha os valores para seu ambiente. O exemplo usa `DATABASE_HOST=postgres` e `REDIS_HOST=redis` para os serviços do Compose. Para acessar a API pela porta publicada, use `SERVER_PORT=3000`.
2. Execute as migrações. Os seeds são opcionais e criam o administrador padrão, as configurações padrão e os horários de atendimento, dados essenciais para o funcionamento dos respectivos fluxos. Se não os executar, esses registros precisam ser cadastrados por outro meio.

   ```sh
   docker compose --profile migrate run --rm migrate
   docker compose --profile migrate run --rm seed
   ```

3. Inicie os serviços.

   ```sh
   docker compose up -d
   ```

A API fica disponível em `http://localhost:3000/api` com essa configuração. As integrações de atendimento exigem configuração própria no estabelecimento.

### Sem contêiner para a API

Tenha Node.js, npm e os serviços PostgreSQL e Redis disponíveis. A imagem Docker do projeto utiliza Node.js 22. Configure o arquivo `.env` a partir de `.env.example` para os serviços locais. Se ambos estiverem na própria máquina, use `localhost` em `DATABASE_HOST` e `REDIS_HOST`.

```sh
npm ci
npm run build
npm run migrate
npm run seed
npm run dev
```

O seed cria o administrador, as configurações e os horários iniciais. Se esses registros já existirem, avalie a necessidade de executá-lo. O build gera os arquivos utilizados pelas migrações e pelos seeds. A porta da API é definida por `SERVER_PORT`.

## Organização do código

O projeto trabalha com arquitetura em camadas, distribuindo regras de negócio, acesso a dados, infraestrutura e apresentação entre diretórios. A separação ainda pode ser aprimorada para reduzir o acoplamento entre as camadas.

```text
src/
  domain/          Entidades, regras e contratos dos casos de uso
  data/            Contratos de acesso a dados
  infrastructure/  Persistência, serviços externos e integrações
  presentation/    Controllers, validação e consumidores
  main/            Inicialização, rotas, composição e adaptadores
docs/              Documentação complementar
```

## Decisões técnicas e conhecimentos aplicados

- **Separação de responsabilidades:** os casos de uso recebem contratos de repositórios, e a composição das dependências fica em `src/main/composition`. Isso permite localizar regras de negócio e detalhes de persistência em partes distintas do código.
- **Modelagem relacional:** migrações do Sequelize descrevem as tabelas e relações de pedidos, produtos, receitas e movimentações de estoque.
- **Consistência de operações:** o repositório de pedidos utiliza transações para alterações relacionadas ao pedido e ao consumo de estoque.
- **Processamento assíncrono:** BullMQ e Redis são usados para encaminhar o processamento de mensagens e respostas automáticas a consumidores.
- **Contrato HTTP:** schemas Joi validam entradas, e um tratamento centralizado converte erros da aplicação em respostas HTTP.

## Demonstração e verificação

As rotas são registradas sob o prefixo `/api`. Entre os recursos disponíveis estão `/api/products`, `/api/orders`, `/api/stock/items` e `/api/conversations`.

Para compilar o projeto, execute `npm run build`. A verificação de tipos pode ser executada com `npx tsc --noEmit`. Não há testes automatizados no diretório `tests` neste momento.

## Melhorias futuras

- Aprimorar a separação entre camadas por meio de contratos para integrações externas, filas e emissão de eventos.
- Separar o cache de configurações da implementação do repositório PostgreSQL.
- Adicionar testes automatizados para, pelo menos, regras de pedidos, consumo e devolução de estoque.
- Implementar práticas de CI/CD.
- Documentar os endpoints e exemplos de requisição e resposta em OpenAPI.
- Separar o processamento de mensagens em um serviço separado de maneira que possa ser escalável.
- Recuperação de senha.
- Implementar a funcionalidade do input de busca.
- ~~Incluir exemplos visuais ou uma demonstração do fluxo de atendimento quando houver material disponível.~~
