import Order from "../models/Order.js";

export const create = async (orderData, session) => {
  const [order] = await Order.create([orderData], { session });
  return order.toObject();
};

export const findById = async (id) =>
  Order.findById(id).populate("items.product").lean();

// Excluye del historial del cliente los pedidos que haya ocultado.
export const findByUser = async (userId) =>
  Order.find({
    user: userId,
    hiddenFromHistory: { $ne: true },
  })
    .sort({ createdAt: -1 })
    .lean();

// El administrador sigue viendo todos los pedidos.
export const findAll = async () =>
  Order.find().sort({ createdAt: -1 }).lean();

export const updateStatus = async (id, status) =>
  Order.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  ).lean();

// Cancela únicamente pedidos que todavía están pendientes.
export const cancelPending = async (id, userId) =>
  Order.findOneAndUpdate(
    { _id: id, user: userId, status: "pending" },
    { status: "cancelled" },
    { new: true, runValidators: true }
  ).lean();

// Oculta del historial únicamente pedidos cancelados de ese usuario.
export const hideCancelledFromHistory = async (id, userId) =>
  Order.findOneAndUpdate(
    {
      _id: id,
      user: userId,
      status: "cancelled",
    },
    { hiddenFromHistory: true },
    { new: true, runValidators: true }
  ).lean();

export default {
  create,
  findById,
  findByUser,
  findAll,
  updateStatus,
  cancelPending,
  hideCancelledFromHistory,
};