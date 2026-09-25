# Food Delivery Admin Backend

API do painel administrativo, escrita em TypeScript. Usa PostgreSQL, Redis e RabbitMQ; inclui integração com WhatsApp e respostas automáticas.

## Início rápido com Docker

1. Copie `.env.example` para `.env` e preencha as credenciais e os tokens. Para executar pelo Docker Compose, use `DATABASE_HOST=postgres`, `REDIS_HOST=redis` e `RABBITMQ_URL=amqp://rabbitmq`.
2. Execute as migrações e, se precisar criar o administrador inicial, o seed:

   ```sh
   docker compose --profile migrate run --rm migrate
   docker compose --profile migrate run --rm seed
   ```

3. Inicie a API e os serviços:

   ```sh
   docker compose up -d
   ```

A API escuta na porta definida por `SERVER_PORT` dentro do contêiner. O Compose publica a porta `3000` apenas em `localhost`.

Para desenvolvimento fora do Docker, instale as dependências com `npm ci`, configure os serviços e o `.env`, execute `npm run build` antes de `npm run migrate` ou `npm run seed`, e inicie com `npm run dev`.

## Erros da API

As respostas HTTP de erro seguem este formato:

```json
{
  "error": {
    "code": "DUPLICATE_PRODUCT_INGREDIENT",
    "message": "Um ingrediente foi informado mais de uma vez no produto.",
    "parameters": { "ingredientId": 12, "productName": "Pizza" },
    "issues": [
      { "code": "DUPLICATE_VALUE", "path": "ingredientIds" }
    ]
  }
}
```

`code` identifica o tipo de erro de forma estável. Cada código é registrado uma única vez em `src/domain/errors/application-error-code.ts`. A camada HTTP associa somente os códigos públicos ao status e à mensagem para o client em `src/presentation/errors/http-error-catalog.ts`. Códigos internos, como `MULTIPLE_WHATSAPP_MESSAGES`, ficam fora desse catálogo e resultam em uma resposta `INTERNAL_ERROR` sem detalhes. `parameters` contém apenas valores que podem ser exibidos ao client; `issues` indica um ou mais campos afetados por meio de `path`. Em desenvolvimento, a resposta também inclui a descrição técnica em português para erros públicos.

Qualquer camada pode lançar `ApplicationError`. Um middleware global converte erros públicos em respostas HTTP. Erros sem entrada no catálogo viram `INTERNAL_ERROR`: os detalhes são registrados no servidor e não são enviados ao client. Em processos sem resposta HTTP, como consumidores de fila, registre ou monitore o mesmo erro conforme o caso.

## Organização HTTP

As rotas são descobertas dinamicamente e registradas em ordem determinística. Cada arquivo de rota cria um router para seu contexto, aplica autenticação e validação como middlewares e entrega a requisição validada ao controller por meio do adapter do Express. Os controllers não dependem do Express.

As dependências são montadas por contexto em `src/main/composition`. Cada contexto reutiliza seus repositories stateless; dados de requisição, transações e clients configurados dinamicamente continuam locais à operação.
