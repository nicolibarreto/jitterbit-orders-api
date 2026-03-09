const Order = require("../models/orderModel");
const { mapOrder } = require("../services/orderService");

// POST /order: valida/mapeia payload e persiste pedido no SQL.
async function createOrder(req, res, next) {
  try {
    const mappedOrder = mapOrder(req.body);
    const order = await Order.createOrder(mappedOrder);
    return res.status(201).json(order);
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT") {
      return res.status(409).json({ message: "orderId already exists" });
    }
    return next(error);
  }
}

// GET /order/:id: busca pedido pelo orderId.
async function getOrder(req, res, next) {
  try {
    const order = await Order.findByOrderId(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json(order);
  } catch (error) {
    return next(error);
  }
}

// PUT /order/:id: atualiza valor, data e items do pedido informado na URL.
async function updateOrder(req, res, next) {
  try {
    const mappedOrder = mapOrder(req.body);
    // Mantém identidade pelo parâmetro da URL.
    mappedOrder.orderId = req.params.id;

    const order = await Order.updateOrder(req.params.id, mappedOrder);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json(order);
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT") {
      return res.status(409).json({ message: "orderId already exists" });
    }
    return next(error);
  }
}

// DELETE /order/:id: remove pedido pelo orderId.
async function deleteOrder(req, res, next) {
  try {
    const order = await Order.deleteOrder(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json({ message: "Order deleted" });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createOrder,
  getOrder,
  updateOrder,
  deleteOrder,
};
