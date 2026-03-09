const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");

// Cria pedido com payload no formato de entrada do desafio.
router.post("/", orderController.createOrder);
// Busca um pedido específico pelo orderId (param :id).
router.get("/:id", orderController.getOrder);
// Atualiza um pedido existente pelo orderId.
router.put("/:id", orderController.updateOrder);
// Exclui um pedido existente pelo orderId.
router.delete("/:id", orderController.deleteOrder);

module.exports = router;
