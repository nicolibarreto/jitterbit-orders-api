const { run, get, all } = require("../database/sqlite");

function mapOrderRow(orderRow, itemRows) {
  return {
    orderId: orderRow.orderId,
    value: Number(orderRow.value),
    creationDate: orderRow.creationDate,
    items: itemRows.map((item) => ({
      productId: Number(item.productId),
      quantity: Number(item.quantity),
      price: Number(item.price),
    })),
  };
}

async function findByOrderId(orderId) {
  const orderRow = await get(
    "SELECT orderId, value, creationDate FROM Orders WHERE orderId = ?",
    [orderId]
  );

  if (!orderRow) {
    return null;
  }

  const itemRows = await all(
    "SELECT productId, quantity, price FROM Items WHERE orderId = ? ORDER BY id ASC",
    [orderId]
  );

  return mapOrderRow(orderRow, itemRows);
}

async function createOrder(orderData) {
  await run("BEGIN TRANSACTION");

  try {
    await run(
      "INSERT INTO Orders(orderId, value, creationDate) VALUES(?, ?, ?)",
      [orderData.orderId, orderData.value, orderData.creationDate.toISOString()]
    );

    for (const item of orderData.items) {
      await run(
        "INSERT INTO Items(orderId, productId, quantity, price) VALUES(?, ?, ?, ?)",
        [orderData.orderId, item.productId, item.quantity, item.price]
      );
    }

    await run("COMMIT");
    return findByOrderId(orderData.orderId);
  } catch (error) {
    await run("ROLLBACK");
    throw error;
  }
}

async function updateOrder(orderId, orderData) {
  await run("BEGIN TRANSACTION");

  try {
    const result = await run(
      "UPDATE Orders SET value = ?, creationDate = ? WHERE orderId = ?",
      [orderData.value, orderData.creationDate.toISOString(), orderId]
    );

    if (!result.changes) {
      await run("ROLLBACK");
      return null;
    }

    await run("DELETE FROM Items WHERE orderId = ?", [orderId]);

    for (const item of orderData.items) {
      await run(
        "INSERT INTO Items(orderId, productId, quantity, price) VALUES(?, ?, ?, ?)",
        [orderId, item.productId, item.quantity, item.price]
      );
    }

    await run("COMMIT");
    return findByOrderId(orderId);
  } catch (error) {
    await run("ROLLBACK");
    throw error;
  }
}

async function deleteOrder(orderId) {
  const existing = await findByOrderId(orderId);

  if (!existing) {
    return null;
  }

  await run("DELETE FROM Orders WHERE orderId = ?", [orderId]);
  return existing;
}

module.exports = {
  createOrder,
  findByOrderId,
  updateOrder,
  deleteOrder,
};
