# API de Gerenciamento de Pedidos

API simples em Node.js para criar, consultar, atualizar e deletar pedidos.

## Tecnologias
- Node.js
- Express
- SQLite (`sqlite3`)
- Swagger UI (`swagger-ui-express`)

## Endpoints
- `POST /order`
- `GET /order/:id`
- `PUT /order/:id`
- `DELETE /order/:id`

Base URL local: `http://localhost:3000`

## Como executar
1. Instalar dependências:
```bash
npm install
```

2. Iniciar a API:
```bash
npm start
```

A API cria automaticamente o banco SQLite em `data/orders.db` e as tabelas `Orders` e `Items`.

## Payload de entrada (create/update)
```json
{
  "numeroPedido": "v10089015vdb-01",
  "valorTotal": 10000,
  "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
  "items": [
    {
      "idItem": "2434",
      "quantidadeItem": 1,
      "valorItem": 1000
    }
  ]
}
```

## Mapping aplicado na persistência
Entrada -> banco/resposta:
- `numeroPedido` -> `orderId` (normalizado antes de `-`)
- `valorTotal` -> `value`
- `dataCriacao` -> `creationDate`
- `items[].idItem` -> `items[].productId`
- `items[].quantidadeItem` -> `items[].quantity`
- `items[].valorItem` -> `items[].price`

Exemplo:
- `numeroPedido: "v10089015vdb-01"` vira `orderId: "v10089015vdb"`

## Exemplos de curl

### 1) Criar pedido
```bash
curl --location 'http://localhost:3000/order' \
--header 'Content-Type: application/json' \
--data '{
  "numeroPedido": "v10089015vdb-01",
  "valorTotal": 10000,
  "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
  "items": [
    {
      "idItem": "2434",
      "quantidadeItem": 1,
      "valorItem": 1000
    }
  ]
}'
```

### 2) Obter pedido por ID
```bash
curl --location 'http://localhost:3000/order/v10089015vdb'
```

### 3) Atualizar pedido
```bash
curl --location --request PUT 'http://localhost:3000/order/v10089015vdb' \
--header 'Content-Type: application/json' \
--data '{
  "numeroPedido": "v10089015vdb-99",
  "valorTotal": 20000,
  "dataCriacao": "2024-01-01T00:00:00.000Z",
  "items": [
    {
      "idItem": "2434",
      "quantidadeItem": 2,
      "valorItem": 1500
    }
  ]
}'
```

Observação: no `PUT`, o `orderId` considerado é o da URL (`/order/:id`).

### 4) Deletar pedido
```bash
curl --location --request DELETE 'http://localhost:3000/order/v10089015vdb'
```

## Códigos de resposta esperados
- `201` pedido criado
- `200` sucesso em leitura/atualização/remoção
- `400` erro de validação de payload
- `404` pedido não encontrado
- `409` pedido duplicado (`orderId` já existente)
- `500` erro interno

## Testar no Swagger
1. Inicie a API com `npm start`.
2. Abra no navegador: `http://localhost:3000/api-docs/`.
3. Use o botão **Try it out** em cada endpoint e clique em **Execute**.
