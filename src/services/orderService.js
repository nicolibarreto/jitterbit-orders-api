// Cria um erro de validação padronizado para retorno HTTP 400.
function createValidationError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

// Converte valores de entrada em número e valida formato numérico.
function toNumber(value, fieldName) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    throw createValidationError(`${fieldName} must be a valid number`);
  }
  return num;
}

function ensurePositive(value, fieldName) {
  if (value <= 0) {
    throw createValidationError(`${fieldName} must be greater than zero`);
  }
}

function ensureNonNegative(value, fieldName) {
  if (value < 0) {
    throw createValidationError(`${fieldName} cannot be negative`);
  }
}

// Faz o mapping do JSON de entrada para o formato persistido no banco SQL.
function mapOrder(data) {
  if (!data || typeof data !== "object") {
    throw createValidationError("Body is required");
  }

  const { numeroPedido, valorTotal, dataCriacao, items } = data;

  if (!numeroPedido || typeof numeroPedido !== "string") {
    throw createValidationError("numeroPedido is required and must be a string");
  }

  const normalizedOrderId = numeroPedido.split("-")[0]?.trim();
  if (!normalizedOrderId) {
    throw createValidationError("numeroPedido is invalid after normalization");
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw createValidationError("items is required and must contain at least one item");
  }

  const creationDate = new Date(dataCriacao);
  if (Number.isNaN(creationDate.getTime())) {
    throw createValidationError("dataCriacao must be a valid date");
  }

  const value = toNumber(valorTotal, "valorTotal");
  ensureNonNegative(value, "valorTotal");

  return {
    // Ex.: "v10089015vdb-01" -> "v10089015vdb"
    orderId: normalizedOrderId,
    value,
    creationDate,
    items: items.map((item, index) => {
      if (!item || typeof item !== "object") {
        throw createValidationError(`items[${index}] must be an object`);
      }

      const productId = toNumber(item.idItem, `items[${index}].idItem`);
      const quantity = toNumber(item.quantidadeItem, `items[${index}].quantidadeItem`);
      const price = toNumber(item.valorItem, `items[${index}].valorItem`);

      ensurePositive(quantity, `items[${index}].quantidadeItem`);
      ensureNonNegative(price, `items[${index}].valorItem`);

      return {
        productId,
        quantity,
        price,
      };
    }),
  };
}

module.exports = { mapOrder };
