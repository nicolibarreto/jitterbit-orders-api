const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const openApiDocument = require("./docs/openapi.json");
const orderRoutes = require("./routes/orderRoutes");

// Instancia principal da aplicação HTTP.
const app = express();

// Habilita CORS para permitir consumo da API por outros domínios.
app.use(cors());
// Faz parse automático de body JSON em todas as rotas.
app.use(express.json());

// Documentação Swagger para testes manuais dos endpoints.
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));

// Prefixo padrão para operações de pedido.
app.use("/order", orderRoutes);

// Fallback para rotas não mapeadas.
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Middleware global de tratamento de erros da aplicação.
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || "Internal server error",
  });
});

module.exports = app;
