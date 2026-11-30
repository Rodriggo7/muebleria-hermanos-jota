import mongoose from "mongoose";
import orderRepository from "../repositories/orderRepository.js";
import productRepository from "../repositories/productRepository.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const createOrder = async (userId, items) => {
  if (!mongoose.isValidObjectId(userId)) {
    throw createError("Usuario inválido", 400);
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw createError("El pedido debe contener productos", 400);
  }

  const groupedItems = new Map();

  for (const item of items) {
    if (!item || !mongoose.isValidObjectId(item.productId)) {
      throw createError("Producto inválido", 400);
    }

    const quantity = Number(item.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw createError("La cantidad solicitada no es válida", 400);
    }

    const productId = item.productId;
    const currentQuantity = groupedItems.get(productId) || 0;

    groupedItems.set(productId, currentQuantity + quantity);
  }

  const session = await mongoose.startSession();

  try {
    let createdOrder;

    await session.withTransaction(async () => {
      const normalizedItems = [];

      for (const [productId, quantity] of groupedItems) {
        const product = await productRepository.decrementStock(
          productId,
          quantity,
          session
        );

        if (!product) {
          throw createError(
            "Un producto no existe, está inactivo o no tiene stock suficiente",
            400
          );
        }

        const subtotal = quantity * product.price;

        normalizedItems.push({
          product: product._id,
          productName: product.name,
          unitPrice: product.price,
          quantity,
          subtotal,
        });
      }

      const total = normalizedItems.reduce(
        (sum, item) => sum + item.subtotal,
        0
      );

      createdOrder = await orderRepository.create(
        {
          user: userId,
          items: normalizedItems,
          total,
        },
        session
      );
    });

    return createdOrder;
  } finally {
    await session.endSession();
  }
};

export const getMyOrders = async (userId) => {
  if (!mongoose.isValidObjectId(userId)) {
    throw createError("Usuario inválido", 400);
  }

  return orderRepository.findByUser(userId);
};

export const getAllOrders = async () =>
  orderRepository.findAll();

export const getOrderById = async (orderId) => {
  if (!mongoose.isValidObjectId(orderId)) {
    throw createError("ID de pedido inválido", 400);
  }

  const order = await orderRepository.findById(orderId);

  if (!order) {
    throw createError("Pedido no encontrado", 404);
  }

  return order;
};

export const updateOrderStatus = async (orderId, status) => {
  if (!mongoose.isValidObjectId(orderId)) {
    throw createError("ID de pedido inválido", 400);
  }

  const validStatuses = [
    "pending",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];

  if (!validStatuses.includes(status)) {
    throw createError("Estado de pedido inválido", 400);
  }

  const order = await orderRepository.updateStatus(orderId, status);

  if (!order) {
    throw createError("Pedido no encontrado", 404);
  }

  return order;
};

export const cancelPendingOrder = async (orderId, userId) => {
  if (!mongoose.isValidObjectId(orderId)) {
    throw createError("ID de pedido inválido", 400);
  }

  if (!mongoose.isValidObjectId(userId)) {
    throw createError("Usuario inválido", 400);
  }

  const order = await orderRepository.cancelPending(orderId, userId);

  if (order) {
    return order;
  }

  const existingOrder = await orderRepository.findById(orderId);

  if (!existingOrder) {
    throw createError("Pedido no encontrado", 404);
  }

  if (existingOrder.user.toString() !== userId) {
    throw createError(
      "No tenés permiso para cancelar este pedido",
      403
    );
  }

  throw createError(
    "Solo podés cancelar pedidos que todavía están pendientes",
    400
  );
};

export const hideCancelledOrderFromHistory = async (orderId, userId) => {
  if (!mongoose.isValidObjectId(orderId)) {
    throw createError("ID de pedido inválido", 400);
  }

  if (!mongoose.isValidObjectId(userId)) {
    throw createError("Usuario inválido", 400);
  }

  const existingOrder = await orderRepository.findById(orderId);

  if (!existingOrder) {
    throw createError("Pedido no encontrado", 404);
  }

  if (existingOrder.user.toString() !== userId) {
    throw createError(
      "No tenés permiso para modificar este pedido",
      403
    );
  }

  if (existingOrder.status !== "cancelled") {
    throw createError(
      "Solo podés quitar del historial pedidos cancelados",
      400
    );
  }

  const hiddenOrder = await orderRepository.hideCancelledFromHistory(
    orderId,
    userId
  );

  if (!hiddenOrder) {
    throw createError(
      "No se pudo quitar el pedido del historial",
      400
    );
  }

  return hiddenOrder;
};

export default {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelPendingOrder,
  hideCancelledOrderFromHistory,
};