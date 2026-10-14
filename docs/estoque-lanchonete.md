# Estoque da lanchonete — banco e implementação

Atualizado em 01/10/2026.

Este documento explica a estrutura proposta, campo por campo, para um banco criado do zero. Não haverá conversão de dados antigos, duas receitas mantidas em paralelo ou identificação de vendas anteriores ao controle de estoque.

**Estado do trabalho:** implementação aplicada ao backend e frontend, em branches `codex/stock-management` criadas a partir da `development` local de cada repositório. Inclui estoque, receitas, personalizações, preço histórico e cancelamento com devolução opcional. O banco não foi removido, recriado ou migrado. README preservado; nenhum teste novo foi criado.

## 1. Decisões de funcionamento

- **Produto composto:** consome os itens da receita, considerando adicionais e remoções.
- **Produto simples de estoque:** consome uma unidade do item associado por unidade vendida. Exemplo: lata de refrigerante.
- **Pedido pendente:** registra preço e consumo previsto, sem reservar nem baixar estoque.
- **Pedido aceito:** baixa estoque na mesma transação que altera o status. Regra confirmada pelo usuário.
- **Cancelamento de pedido aceito:** o operador decide se devolve ao estoque. Regra confirmada pelo usuário.
- **Adicionais e remoções:** permissões, porção adicional, preço adicional e desconto são definidos por ingrediente em cada produto. Desconto pode ser zero.
- Combos estruturais, venda por peso e montagem de marmitas ficam fora desta versão.

As regras de edição apenas enquanto pendente, bloqueio de reabertura e devolução integral descritas adiante são escolhas desta proposta de implementação, não novas decisões atribuídas ao usuário.

## 2. Resumo das alterações

| Tabela | Situação atual | Proposta e motivo |
| --- | --- | --- |
| `StockItems` | Não existe. | Criar os itens fisicamente controlados, com unidade e saldo. |
| `StockMovements` | Não existe. | Criar o histórico que explica entradas e saídas do saldo. |
| `Products` | Nome, preço e disponibilidade. | Acrescentar tipo e estoque do produto simples; usar preço decimal. |
| `Ingredients` | Cadastro de ingredientes. | Manter: representa o ingrediente apresentado na receita e no atendimento. |
| `ProductsIngredients` → `ProductIngredients` | Apenas associa produto e ingrediente. | Substituir por receita com quantidades, estoque e regras de personalização. Existirá somente a tabela com o nome novo. |
| `OrderProducts` | Produto, quantidade e preço de cada linha do pedido. | Corrigir referências e tipo monetário; calcular o total pelo preço registrado. |
| `OrderProductsIngredients` | Ingredientes escolhidos em cada linha do pedido. | Manter como composição escolhida para preparo e consulta. Tem função de negócio, não apenas de compatibilidade. |
| `OrderProductModifications` | Não existe. | Registrar adicionais e remoções com seus impactos de preço e quantidade. |
| `OrderProductConsumptions` | Não existe. | Registrar o consumo total por linha do pedido e item de estoque. |
| `Orders` | Status, cliente, responsável, pagamento e entrega. | Acrescentar decisão de devolução e padronizar a precisão da taxa de entrega. |

### O que sai da primeira proposta

| Campo/estrutura | Decisão revisada | Por quê |
| --- | --- | --- |
| `Products.stockConfigured` | Não incluir. | Validar tipo, receita e estoque ao salvar o produto, sem uma marca para cadastros antigos. |
| `OrderProducts.stockTracked` | Não incluir. | Todos os pedidos do banco novo seguem o mesmo controle de consumo. |
| Duas tabelas de receita em paralelo | Não manter. | Criar diretamente `ProductIngredients` e adaptar as consultas. |
| Conversão de pedidos antigos e preenchimento retroativo | Não implementar. | Não haverá dados antigos a migrar. |

Remover `stockConfigured` exige salvar o produto e sua receita de forma consistente na mesma operação. Um composto não deve ficar disponível sem receita, nem um simples sem item de estoque. Cadastro em rascunho, se desejado depois, será uma regra própria.

## 3. Convenções

- Identificadores usam `BIGINT`. Apenas a chave primária `id` é gerada; referências recebem o identificador de um registro existente. Na API, IDs continuam como texto para evitar perda de precisão.
- Quantidades físicas e saldos usam `NUMERIC(15,3)`: três casas decimais na unidade base do item.
- Dinheiro usa `NUMERIC(12,2)`: duas casas decimais, sem `FLOAT` para preços.
- Nas tabelas novas, datas usam `TIMESTAMPTZ` e são geradas pelo servidor.
- “Referência” significa chave estrangeira: o banco impede apontar para um registro inexistente.
- Tipos de produto, alteração e movimento terão valores permitidos restringidos no banco e na aplicação.

## 4. StockItems — o que existe fisicamente no estoque

**Tabela nova.** Contém insumos e mercadorias prontas: queijo em gramas, molho em mililitros e refrigerante em unidades.

| Campo | Tipo | Obrigatório / padrão | Finalidade e motivo |
| --- | --- | --- | --- |
| `id` | `BIGINT`, chave primária gerada | Sim | Identifica o item usado por receitas, produtos simples e movimentos. |
| `name` | Texto | Sim | Nome físico do item, como “Muçarela fatiada”. |
| `unit` | `unit`, `g` ou `ml` | Sim, sem padrão | Define a unidade de todas as quantidades desse item. |
| `balance` | `NUMERIC(15,3)` | Sim, padrão `0` | Saldo disponível, para consultar e validar disponibilidade sem somar todo o histórico em cada venda. |
| `createdAt` | `TIMESTAMPTZ` | Sim, data atual | Momento do cadastro. |
| `updatedAt` | `TIMESTAMPTZ` | Sim, data atual | Última alteração do cadastro ou saldo. |

**Regras:** saldo não pode ser negativo. Saldo inicial entra por movimento de entrada. Toda alteração de saldo acompanha um movimento, na mesma transação; não haverá edição direta de saldo sem justificativa.

`balance` é o valor operacional; `StockMovements` explica como ele foi formado. Partindo de zero, a soma dos movimentos deve corresponder ao saldo.

Uma compra de 2 kg de queijo vira entrada de `2000` quando a unidade for `g`. Conversão de embalagens/unidades de compra não faz parte desta versão. A unidade base não deve mudar depois de o item ter receita ou movimentação associada.

## 5. Products — o produto do cardápio

**Tabela existente, com dois campos novos e ajuste do preço.**

| Campo | Alteração | Tipo / regra | Finalidade e motivo |
| --- | --- | --- | --- |
| `id` | Manter | `BIGINT`, chave primária gerada | Identifica o produto vendido. |
| `name` | Manter | Texto obrigatório | Nome do cardápio, como “X-Bacon”. |
| `price` | Alterar tipo | De `FLOAT` para `NUMERIC(12,2)`, não negativo | Preço base atual, antes das personalizações. Decimal é apropriado para dinheiro. |
| `active` | Manter | Booleano, padrão atual `true` | Disponibilidade para venda; não é saldo físico. |
| `type` | Adicionar | `composed` ou `simple`, obrigatório, sem padrão implícito | Define a regra de consumo. O cadastro escolhe explicitamente o tipo. |
| `stockItemId` | Adicionar | Referência a `StockItems.id` | Obrigatória para simples; nula para composto. Define o estoque próprio do produto simples. |
| `createdAt` | Manter | Data de criação | Histórico do cadastro. |
| `updatedAt` | Manter | Data da última alteração | Histórico de alterações. |

**Composto:** receita em `ProductIngredients` e `stockItemId = null`. O X-Bacon não tem saldo próprio de “lanches prontos” neste modelo.

**Simples:** `stockItemId` preenchido e nenhuma receita. Três refrigerantes consomem três unidades. O item associado deve usar `unit` nesta versão.

Não haverá um saldo em `Products`: vários produtos podem consumir o mesmo item, então o saldo pertence a `StockItems`.

A coerência entre tipo e `stockItemId` cabe em uma restrição da tabela. A existência/ausência de receita envolve outra tabela e deve ser validada na operação de cadastro e edição.

## 6. Ingredients — o nome usado na composição

**Tabela existente, sem novos campos.**

| Campo | Tipo / regra | Finalidade |
| --- | --- | --- |
| `id` | `BIGINT`, chave primária gerada | Identifica o ingrediente. |
| `name` | Texto obrigatório | Nome na receita e no atendimento, como “Queijo”. |
| `createdAt` | Data de criação | Histórico do cadastro. |
| `updatedAt` | Data da última alteração | Histórico de alterações. |

**Por que manter Ingredients e criar StockItems?** Ingrediente descreve a composição; item de estoque identifica aquilo que controlamos fisicamente. “Queijo” pode apontar para “Muçarela fatiada”. Refrigerante pode existir no estoque sem ser ingrediente.

O vínculo fica em `ProductIngredients`, permitindo que “Queijo” corresponda à muçarela em um produto e ao cheddar em outro. Isso é uma escolha do modelo, não uma substituição automática entre estoques.

Os nomes são consultados nos cadastros atuais. Guardar uma cópia histórica de todos os nomes não faz parte deste desenho; congelaremos os vínculos, os preços, as alterações e as quantidades de consumo.

## 7. ProductIngredients — receita e opções por produto

**Substitui ProductsIngredients.** Hoje a relação diz apenas que o produto possui um ingrediente. Ela passará a dizer quanto usa e como o cliente pode alterá-lo.

O banco novo terá somente `ProductIngredients`, sem uma segunda tabela de receita sincronizada.

| Campo | Alteração em relação à tabela atual | Tipo / padrão | Finalidade e motivo |
| --- | --- | --- | --- |
| `id` | Manter o conceito | `BIGINT`, chave primária gerada | Identifica a linha de receita. |
| `productId` | Manter | Referência obrigatória a `Products.id` | Produto composto ao qual a receita pertence. |
| `ingredientId` | Manter | Referência obrigatória a `Ingredients.id` | Ingrediente apresentado no atendimento. |
| `stockItemId` | Adicionar | Referência obrigatória a `StockItems.id` | Estoque físico consumido por essa parte da receita. |
| `quantity` | Adicionar | `NUMERIC(15,3)`, obrigatório, sem padrão | Quantidade padrão para **uma unidade do produto**, como 30g de queijo. |
| `canAdd` | Adicionar | Booleano, padrão `false` | Autoriza oferecer adicional desse ingrediente nesse produto. |
| `canRemove` | Adicionar | Booleano, padrão `false` | Autoriza remover esse ingrediente nesse produto. |
| `additionalQuantity` | Adicionar | `NUMERIC(15,3)`, padrão `0` | Quantidade física de **uma porção adicional**, como 20g. |
| `additionalPrice` | Adicionar | `NUMERIC(12,2)`, padrão `0` | Preço de uma porção adicional; não é preço por grama nem custo de compra. |
| `removalDiscount` | Adicionar | `NUMERIC(12,2)`, padrão `0` | Desconto pela retirada completa do ingrediente padrão de um produto. Zero permite remover sem desconto. |
| `createdAt` | Manter o conceito | Data de criação | Momento do cadastro da linha de receita. |
| `updatedAt` | Manter o conceito | Data da última alteração | Momento das mudanças de quantidades e regras. |

**Regras:**

- Unicidade de `(productId, ingredientId)`, evitando duas configurações do mesmo ingrediente no mesmo produto.
- Quantidades e valores monetários não negativos.
- Se `canAdd = true`, `additionalQuantity > 0`.
- Quantidade padrão zero representa ingrediente opcional: deve permitir adicional e não permitir remoção.
- Se `canRemove = true`, a quantidade padrão precisa ser positiva.
- Remoção retira toda a quantidade padrão; não há remoção parcial nesta versão.
- Os descontos aplicados não podem tornar negativo o preço final.

Preço adicional e desconto ficam aqui porque podem variar entre produtos, mesmo quando usam o mesmo ingrediente.

## 8. OrderProducts — cada linha do pedido

**Tabela existente, com correção das referências, do nome e do tipo do preço.** Lanches com personalizações diferentes são linhas distintas, mesmo sendo o mesmo produto.

| Campo | Alteração | Tipo / regra | Finalidade e motivo |
| --- | --- | --- | --- |
| `id` | Manter | `BIGINT`, chave primária gerada | Identifica a linha que receberá modificações e consumos. |
| `orderId` | Corrigir configuração | Referência obrigatória a `Orders.id`, **sem autoincremento** | Deve apontar para o pedido existente, sem gerar outro identificador. |
| `productId` | Corrigir configuração | Referência obrigatória a `Products.id`, **sem autoincremento** | Deve apontar para o produto existente. |
| `quantity` | Manter e validar | Inteiro maior que zero | Número de unidades com a mesma personalização nessa linha. |
| `pricePaid` | Renomear o campo e alterar tipo e uso | De `FLOAT` para `NUMERIC(12,2)`, não negativo | Preço **unitário final** registrado, incluindo adicionais e descontos. |
| `createdAt` | Manter | Data de criação | Histórico da linha. |
| `updatedAt` | Manter | Data da última alteração | Histórico de edição enquanto pendente. |

O campo anterior foi renomeado para `pricePaid` no banco, nas entidades, nos contratos e nas respostas da API. Representa o preço acordado, não a confirmação de recebimento do pagamento.

O total passou a usar `OrderProducts.pricePaid` em vez do preço atual do produto, para alterações futuras no cardápio não mudarem pedidos registrados.

Fórmula: `total = soma(quantity × pricePaid) + taxa de entrega aplicável`.

Não será criado `stockTracked`, pois não haverá pedidos anteriores ao novo controle.

## 9. OrderProductsIngredients — composição escolhida para preparo

**Tabela existente, mantida com seus campos atuais.** Registra os ingredientes presentes na linha do pedido após as escolhas do cliente.

| Campo | Tipo / regra | Finalidade |
| --- | --- | --- |
| `id` | `BIGINT`, chave primária gerada | Identifica o registro. |
| `orderProductId` | Referência obrigatória a `OrderProducts.id` | Identifica a linha específica do pedido. |
| `ingredientId` | Referência obrigatória a `Ingredients.id` | Identifica o ingrediente incluído. |
| `createdAt` | Data de criação | Momento do registro da composição. |
| `updatedAt` | Data da última alteração | Momento de edição enquanto pendente. |

Adicionar unicidade de `(orderProductId, ingredientId)`. Queijo extra não exige duplicar a linha de queijo; a porção adicional fica em `OrderProductModifications`.

**Por que não remover esta tabela?** A lista de ingredientes para preparo não equivale ao consumo agregado por estoque. Dois ingredientes podem apontar para o mesmo item físico, e seus consumos são somados. Também não devemos reconstruir um pedido pela receita atual, que pode ter mudado.

Salvar aqui os ingredientes padrão não removidos e os opcionais adicionados. O ingrediente removido aparece como remoção em `OrderProductModifications`, mas não na lista final. Produtos simples não têm linhas aqui.

Essa lista preserva quais ingredientes foram escolhidos. Não é uma cópia completa da ficha técnica original com todas as quantidades por ingrediente; a quantidade histórica garantida por este desenho é o consumo total por item de estoque.

## 10. OrderProductModifications — o que o cliente alterou

**Tabela nova.** Registra a escolha e o impacto calculado no momento do pedido, sem depender da receita ou do preço atualizados depois.

| Campo | Tipo / regra | Finalidade e motivo |
| --- | --- | --- |
| `id` | `BIGINT`, chave primária gerada | Identifica a alteração. |
| `orderProductId` | Referência obrigatória a `OrderProducts.id` | Linha personalizada. |
| `ingredientId` | Referência obrigatória a `Ingredients.id` | Ingrediente adicionado ou removido. |
| `stockItemId` | Referência obrigatória a `StockItems.id` | Preserva o estoque associado à escolha, mesmo se a receita mudar. |
| `type` | `add` ou `remove`, obrigatório | Distingue adicional e remoção. |
| `quantity` | Inteiro maior que zero | Porções adicionais **por unidade do produto**. Na remoção completa, deve ser `1`. |
| `quantityDelta` | `NUMERIC(15,3)`, obrigatório | Impacto físico por unidade de produto: positivo no adicional, negativo na remoção. Já inclui o número de porções adicionais. |
| `priceDelta` | `NUMERIC(12,2)`, obrigatório | Impacto monetário por unidade de produto: positivo ou zero no adicional; negativo ou zero na remoção. Já inclui o número de porções. |

Duas porções extras de queijo de 20g, a R$ 2,00 cada, geram `quantity = 2`, `quantityDelta = 40` e `priceDelta = 4` por lanche. Para três lanches, o impacto total é 120g e R$ 12,00.

**Por que guardar os impactos?** A receita pode mudar. O pedido precisa manter o preço adicional e a quantidade utilizados quando foi salvo.

Unicidade de `(orderProductId, ingredientId)`: nesta versão não se remove e adiciona simultaneamente o mesmo ingrediente na mesma linha. Para escolhas diferentes, usar linhas de pedido diferentes.

Modificações não têm saldo próprio e não dão baixa sozinhas. Explicam as escolhas que formaram preço e consumo.

## 11. OrderProductConsumptions — quanto a venda deve consumir

**Tabela nova.** Quantidade final por estoque, considerando receita, alterações e unidades vendidas.

| Campo | Tipo / regra | Finalidade e motivo |
| --- | --- | --- |
| `id` | `BIGINT`, chave primária gerada | Identifica o consumo que poderá originar saída e estorno. |
| `orderProductId` | Referência obrigatória a `OrderProducts.id` | Linha do pedido que originou o consumo. |
| `stockItemId` | Referência obrigatória a `StockItems.id` | Estoque a consumir. |
| `quantity` | `NUMERIC(15,3)`, maior que zero | Quantidade total **da linha inteira**, não por unidade vendida. |

Dois lanches com 30g de queijo mais 20g extras cada geram consumo de `(30 + 20) × 2 = 100g`.

Uma linha por `(orderProductId, stockItemId)`. Se diferentes ingredientes apontam para o mesmo estoque, somar suas quantidades. Consumo zero não gera registro.

**Consumo não é movimento:** o pendente já precisa registrar sua composição, mas ainda não pode baixar estoque. Consumo é o cálculo congelado; movimento é a alteração efetiva do saldo ao aceitar.

Editar explicitamente os itens de um pedido pendente recalcula esses registros. Alterar somente status não recalcula receitas nem preços. Após a aceitação, cancelamento usa os movimentos ligados a esses consumos.

## 12. StockMovements — histórico efetivo do saldo

**Tabela nova.** Registra a quantidade que entrou ou saiu de fato.

| Campo | Tipo / regra | Finalidade e motivo |
| --- | --- | --- |
| `id` | `BIGINT`, chave primária gerada | Identifica o movimento. |
| `stockItemId` | Referência obrigatória a `StockItems.id` | Saldo afetado. |
| `orderProductConsumptionId` | Referência a `OrderProductConsumptions.id`, permite nulo | Liga venda/estorno à origem exata. Nula em entrada, perda ou ajuste manual. |
| `adminId` | Referência obrigatória a `Admins.id`, sem valor padrão | Identifica o operador autenticado que lançou a movimentação, aceitou o pedido ou confirmou o cancelamento. |
| `type` | `entry`, `adjustment`, `loss`, `sale` ou `reversal` | Natureza da alteração. |
| `quantity` | `NUMERIC(15,3)`, diferente de zero | Quantidade assinada: positiva aumenta o saldo, negativa diminui. |
| `reason` | Texto obrigatório | Justificativa, como compra, vencimento ou devolução no cancelamento. |
| `createdAt` | `TIMESTAMPTZ`, padrão data atual | Momento do registro. |

| Tipo | Sinal | Referência ao consumo | Exemplo |
| --- | --- | --- | --- |
| `entry` | Positivo | Nula | Compra de 2000g de queijo. |
| `loss` | Negativo | Nula | Descarte de 100g por vencimento. |
| `adjustment` | Positivo ou negativo | Nula | Diferença na contagem física. |
| `sale` | Negativo | Obrigatória | Saída de 100g ao aceitar pedido. |
| `reversal` | Positivo | Obrigatória | Devolução dos mesmos 100g no cancelamento. |

**Consistência:**

- Unicidade de `(orderProductConsumptionId, type)` impede duas saídas ou dois estornos do mesmo consumo. Movimentos manuais têm referência nula e podem se repetir.
- A unicidade não basta para validar o estorno: verificar a existência de venda correspondente, usar o mesmo estoque e devolver exatamente a quantidade que saiu.
- Inserção do movimento e atualização do saldo ocorrem na mesma transação; se uma falhar, nada é confirmado.
- Validar saldo com proteção contra duas aceitações simultâneas. Consultar o saldo antes de atualizar, sem controle de concorrência, não basta.
- Movimento confirmado não é editado/apagado para corrigir saldo: gerar outro movimento com justificativa. Por isso não há `updatedAt`.
- Índice em `(stockItemId, id)` facilita consultar o histórico de um item.

**Identificação do operador:** `adminId` vem exclusivamente da sessão autenticada. Não é aceito no corpo da requisição de criação de movimentação, nem escolhido pelo cliente. Entradas, perdas e ajustes registram quem os lançou. Vendas registram quem aceitou o pedido; estornos registram quem cancelou com devolução. O operador pode ser diferente do criador do pedido e do responsável pela movimentação original.

O vínculo com `Admins` é obrigatório e impede excluir um operador referenciado por movimentos. `GET /api/stock/movements` retorna o identificador e permite filtrar por `adminId`. Assim cada movimentação fica associada a origem, operador, motivo e momento.

## 13. Orders — decisão de devolução e entrega

**Tabela existente: um campo novo e um ajuste de precisão monetária.**

| Campo | Alteração | Tipo / regra | Finalidade e motivo |
| --- | --- | --- | --- |
| `returnToStock` | Adicionar | Booleano, aceita nulo, padrão `null` | Decisão do operador ao cancelar pedido já aceito. |
| `deliveryFee` | Padronizar precisão | `NUMERIC(12,2)`, permite nulo, não negativo | Taxa de entrega registrada com duas casas decimais. |
| `status` | Manter os valores | `pending`, `accepted`, `done`, `canceled` | A aceitação passa a acionar a baixa; estoque e status são confirmados juntos. |

Significado de `returnToStock`:

- `null`: decisão ainda não aplicável/tomada; inclui cancelamento de pendente, que não teve baixa.
- `true`: operador escolheu devolver no cancelamento de um pedido aceito.
- `false`: operador escolheu manter o consumo, por exemplo porque houve preparo.

Padrão `false` confundiria “decidiu não devolver” com “a pergunta não foi feita”. Por isso começa nulo.

Campos existentes `id`, `userId`, `adminId`, `contactId`, `conversationId`, `paymentType`, `deliveryType`, `address`, `createdAt` e `updatedAt` mantêm suas responsabilidades.

Não precisamos duplicar `orderId` em `StockMovements`: o caminho movimento → consumo → linha do pedido → pedido já identifica a origem.

## 14. Exemplo completo

### Dois lanches com queijo extra e sem tomate

Para simplificar, considere apenas esses dois ingredientes. Preço base: R$ 20,00. Queijo padrão: 30g; adicional: 20g por R$ 2,00. Tomate padrão: 20g; desconto na remoção: R$ 0,50.

| Registro | Conteúdo |
| --- | --- |
| Receita, queijo | `quantity = 30`, `additionalQuantity = 20`, `additionalPrice = 2`, `canAdd = true`. |
| Receita, tomate | `quantity = 20`, `canRemove = true`, `removalDiscount = 0.50`. |
| `OrderProducts` | `quantity = 2`, `pricePaid = 21.50`. Subtotal: R$ 43,00. |
| `OrderProductsIngredients` | Inclui queijo, não inclui tomate. |
| Modificação de queijo | `type = add`, `quantity = 1`, `quantityDelta = 20`, `priceDelta = 2`. |
| Modificação de tomate | `type = remove`, `quantity = 1`, `quantityDelta = -20`, `priceDelta = -0.50`. |
| Consumo de queijo | `quantity = 100`. |
| Consumo de tomate | Nenhum registro, pois o total é zero. |

**Pendente:** nenhuma saída e nenhuma reserva. O saldo não muda, e a disponibilidade pode mudar até a aceitação.

**Aceitação:** movimento `sale` de `-100g`, ligado ao consumo. Se faltar qualquer item do pedido, desfazer a aceitação inteira.

**Cancelamento com devolução:** `returnToStock = true` e movimento `reversal` de `+100g`. A venda original continua no histórico.

**Cancelamento sem devolução:** `returnToStock = false`, sem estorno. Não registrar também uma perda de 100g: isso descontaria os mesmos ingredientes duas vezes.

### Três refrigerantes

Produto `simple` ligado ao estoque de latas. Linha com `quantity = 3`, consumo de `3 unit`, sem receita, ingredientes escolhidos ou modificações. Ao aceitar, saída de `-3` unidades.

## 15. Edição, cancelamento e preservação do histórico

- Edição dos itens de um pendente recalcula preço, composição escolhida, modificações e consumos na mesma transação.
- Após aceito, impedir edição dos itens nesta versão. Uma revisão posterior à baixa exigiria compensações próprias.
- Permitir exclusão apenas de pedidos pendentes; preservar os demais registros.
- Concluir apenas pedidos aceitos, para não pular a baixa.
- Repetir aceitação/cancelamento não duplica movimentos. A escolha de devolução já confirmada não deve ser substituída silenciosamente.
- Não reabrir cancelados ou concluídos nesta versão.
- `returnToStock` vale para o pedido inteiro. Devolução parcial por ingrediente/linha não é contemplada pelo booleano.
- Produtos, ingredientes e estoques referenciados no histórico não devem ser apagados em cascata. Produto pode ser desativado por `active`.
- Registros filhos de um pendente podem acompanhar sua exclusão. Movimentos efetivos devem impedir a exclusão do consumo associado.

## 16. Aplicação ao projeto com banco novo

Não precisamos desenvolver migração de dados antigos. A implementação deverá definir diretamente a estrutura final nas rotinas de criação do banco e adaptar entidades, consultas e endpoints.

O projeto usa Sequelize CLI e chama os arquivos de criação de “migrations”. O nome da ferramenta não exige manter uma sequência de adaptações de um banco antigo: podemos editar as definições iniciais e ordenar sua criação pelas dependências. Não será necessário conservar o arquivo incremental anterior com os campos de compatibilidade.

Dependências relevantes: criar `StockItems` e `Ingredients` antes de `Products`/`ProductIngredients`; criar `Orders` e `Products` antes de `OrderProducts`; criar as tabelas filhas do pedido antes de `StockMovements`. Contatos, usuários e administradores continuam antecedendo os pedidos que os referenciam.

Adaptações necessárias no código:

1. Salvar produto com tipo, estoque próprio ou receita completa, com validação e transação.
2. Consultar somente `ProductIngredients` para a receita, sem projeção duplicada.
3. Receber personalizações explícitas e calcular preços/quantidades no servidor.
4. Gravar composição escolhida, modificações, consumo e preço juntos.
5. Vincular aceitação/cancelamento às movimentações.
6. Consultar os dados registrados na venda sem reconstruí-los pela receita atual.
7. Adaptar as telas para receitas, adicionais, entradas e decisão de devolução.

As rotas `/stock` sugeridas antes continuam sendo uma possível organização. Os contratos de cadastro precisam acompanhar esta revisão: não haverá `stockConfigured` nem suporte obrigatório ao formato antigo de personalização apenas para compatibilidade.

**Escopo entregue:** backend para banco novo e telas do frontend adaptadas. Verificação de tipos dos dois projetos, build do frontend e lint dos componentes alterados aprovados. Os fluxos não foram executados contra PostgreSQL; dependem da recriação do banco prevista pelo usuário.


## 17. Contratos e localização da implementação

Os endpoints seguem a autenticação administrativa existente. Todos usam o prefixo /api.

| Método e caminho | Operação |
| --- | --- |
| POST /products | Salva nome, preço, disponibilidade, tipo e receita/vínculo de estoque na mesma transação. |
| PUT /products/:id | Atualiza os campos informados e valida a configuração final. |
| GET /products e GET /products/:id | Retorna também type, stockItemId e recipe. |
| POST /stock/items | Cadastra item com name e unit; saldo inicial zero. |
| GET /stock/items | Lista paginada, com filtro opcional de nome. |
| POST /stock/movements | Recebe stockItemId, type, quantity e reason; operador vem da sessão. Retorna stockItem e movement. |
| GET /stock/movements | Lista paginada com filtros opcionais stockItemId e adminId. |
| GET /stock/orders/:id | Retorna o preço, alterações e consumos registrados no pedido. |
| POST /orders | Cria pendente; cada produto recebe id, quantity e modifications. |
| PUT /orders/:id | Aceita, conclui ou cancela; cancelamento de aceito exige returnToStock. |

Listagens de estoque usam limit (padrão 50, máximo 200) e offset (padrão zero).

Produto simples:

```json
{ "name": "Refrigerante lata", "price": 6, "type": "simple", "stockItemId": "3" }
```

Produto composto:

```json
{
  "name": "X-Queijo",
  "price": 20,
  "type": "composed",
  "recipe": [{
    "ingredientId": "1",
    "stockItemId": "1",
    "quantity": 30,
    "canAdd": true,
    "canRemove": true,
    "additionalQuantity": 20,
    "additionalPrice": 2,
    "removalDiscount": 1
  }]
}
```

Entrada de estoque:

```json
{ "stockItemId": "1", "type": "entry", "quantity": 2000, "reason": "Compra de queijo" }
```

Linha de pedido com adicional:

```json
{ "id": "10", "quantity": 2, "modifications": [{ "ingredientId": "1", "type": "add", "quantity": 1 }] }
```

A interface deve trocar o nome antigo do preço por pricePaid e usar recipe no cadastro de produtos, em vez de ingredientIds. Nas linhas de pedido, usar modifications; não enviar ingredients/removedIngredients do contrato anterior. O atendimento pelo WhatsApp foi adaptado ao mesmo formato e às permissões da receita.

Estrutura aplicada:

- domain/models/entities: entidades e tipos dos registros.
- domain/use-cases: contratos das operações.
- domain/stock: cálculo de consumo/preço e validação de transições.
- data/protocols: contratos dos repositórios.
- data/use-cases: operações e conversão para as entidades.
- infrastructure/db/postgres: SQL, transações, consultas e definições iniciais das tabelas.
- presentation/controllers e validation: entrada/saída HTTP e validação.
- main/composition e routes: montagem das dependências, autenticação e endpoints.

Nas transações de pedidos, OrderStockHelper compartilha a mesma transação de OrderRepository para gravar composição, consumo e movimentos. Nenhum controlador acessa esse helper diretamente.


## 18. Frontend e sequência de uso

- Backend: D:/Desenvolvimento/node/food-delivery-admin-backend, branch codex/stock-management.
- Frontend: D:/Desenvolvimento/node/food-delivery-admin, branch codex/stock-management, atualizada com a development que inclui o cadastro de mesas.
- As alterações de estoque foram transferidas para a pasta principal do frontend e combinadas com as telas de mesas. A cópia em .worktrees/stock-management foi preservada como referência, com HEAD destacado; use a pasta principal para continuar o desenvolvimento.
- As alterações estão nos arquivos de trabalho, sem commit ou push nesta etapa.

Depois de recriar o banco com as definições iniciais revisadas e configurar a conexão do frontend:

1. Abra **Estoque**, cadastre os insumos/mercadorias e registre as entradas iniciais com motivo. Saldo de item novo começa em zero.
2. Cadastre os nomes de ingredientes em **Ingredientes**.
3. Em **Produtos**, escolha simples (vínculo a estoque por unidade) ou composto (receita). Para cada ingrediente, configure estoque, quantidade padrão, permissões, porção extra, preço extra e desconto por remoção.
4. Em **Pedidos** ou no atendimento, inclua produtos e personalize cada linha. As escolhas valem por unidade; use linhas separadas para lanches diferentes. O valor da tela é uma previsão, validada e calculada novamente no servidor.
5. Aceite o pedido para baixar estoque. Falta de saldo impede toda a aceitação, sem baixa parcial.
6. Ao cancelar um aceito, escolha **Cancelar e devolver** ou **Cancelar sem devolver**; **Manter pedido** abandona o cancelamento. A decisão é integral e fica registrada.
7. Consulte o histórico pelo item, com nome/ID do operador e filtro opcional de operador. Entrada soma; perda desconta; ajuste recebe uma diferença positiva ou negativa, nunca o saldo final.

Detalhes e impressão mostram pricePaid e as personalizações registradas. Edição de itens fica disponível apenas em pedidos pendentes; ao salvar, utiliza preços e receita atuais. Pedidos aceitos podem ser concluídos ou cancelados, sem reabertura de encerrados.

O retorno de pedidos inclui ingredientName nas modificações; o histórico de estoque inclui adminName e orderId (nas vendas e devoluções) quando consultado. Esses nomes vêm dos cadastros atuais, enquanto valores e quantidades preservam o registro da venda. A lista de produtos distingue simples/composto e identifica ingredientes opcionais.

### Validação realizada

- Backend: compilação TypeScript sem emissão de arquivos.
- Frontend: compilação TypeScript e build Vite; análise de lint dos componentes alterados.
- Revisão de alterações e verificação de whitespace nos dois repositórios.
- Sem execução de migrations, seeds, testes automatizados novos ou operações no banco. A validação integrada com PostgreSQL permanece pendente até sua recriação.
- O build Vite informa um bundle acima de 500 kB; a geração dos arquivos é concluída com sucesso.
