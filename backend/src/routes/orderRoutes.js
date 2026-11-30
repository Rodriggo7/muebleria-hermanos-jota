import { Router } from "express";
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelMyOrder,
  hideMyCancelledOrderFromHistory,
} from "../controllers/orderController.js";
import { validateCreateOrder } from "../validators/orderValidator.js";
import validateOrderStatus from "../validators/orderStatusValidator.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";
import { requireAdmin } from "../middlewares/adminMiddleware.js";

const router = Router();

router.use(authenticateToken);

router.post("/", validateCreateOrder, createOrder);
router.get("/my-orders", getMyOrders);

// El usuario puede cancelar únicamente sus propios pedidos pendientes.
router.patch("/:id/cancel", cancelMyOrder);

// Oculta del historial del usuario únicamente pedidos cancelados.
router.delete("/:id/history", hideMyCancelledOrderFromHistory);

router.get("/:id", getOrderById);

router.get("/", requireAdmin, getAllOrders);
router.patch("/:id/status", requireAdmin, validateOrderStatus, updateOrderStatus);

export default router;