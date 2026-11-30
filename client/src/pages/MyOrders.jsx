import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getMyOrders,
  cancelMyOrder,
  hideMyOrderFromHistory,
} from '../services/orderService.js';
import Modal from '../components/common/Modal.jsx';
import Button from '../components/common/Button.jsx';
import styles from './MyOrders.module.css';

const CURRENCY_FORMATTER = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
});

const DATE_FORMATTER = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const STATUS_LABELS = {
  pending: 'Pendiente',
  processing: 'En preparación',
  shipped: 'Enviado',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
};

const STATUS_CLASSES = {
  pending: styles.statusPending,
  processing: styles.statusProcessing,
  shipped: styles.statusProcessing,
  delivered: styles.statusDelivered,
  cancelled: styles.statusCancelled,
};

function formatCurrency(value) {
  return CURRENCY_FORMATTER.format(Number(value) || 0);
}

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Fecha no disponible';
  }

  return DATE_FORMATTER.format(date);
}

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [hidingOrderId, setHidingOrderId] = useState(null);
  const [orderToCancel, setOrderToCancel] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function loadOrders() {
      try {
        setLoading(true);
        setError('');

        const result = await getMyOrders();

        if (!ignore) {
          setOrders(Array.isArray(result) ? result : []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'No pudimos cargar tus pedidos.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      ignore = true;
    };
  }, []);

  async function handleCancelOrder() {
    if (!orderToCancel) return;

    const orderId = orderToCancel._id;

    try {
      setCancellingOrderId(orderId);
      setActionError('');

      await cancelMyOrder(orderId);

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId
            ? { ...order, status: 'cancelled' }
            : order
        )
      );

      setOrderToCancel(null);
    } catch (err) {
      setActionError(
        err.message || 'No pudimos cancelar el pedido. Intentá nuevamente.'
      );
    } finally {
      setCancellingOrderId(null);
    }
  }

  async function handleHideOrder(orderId) {
    try {
      setHidingOrderId(orderId);
      setActionError('');

      await hideMyOrderFromHistory(orderId);

      setOrders((currentOrders) =>
        currentOrders.filter((order) => order._id !== orderId)
      );
    } catch (err) {
      setActionError(
        err.message || 'No pudimos quitar el pedido del historial.'
      );
    } finally {
      setHidingOrderId(null);
    }
  }

  return (
    <section className={styles.page}>
      <div className={styles.pageHeader}>
        <h1>Mis pedidos</h1>
        <Link to="/" className={styles.backLink}>
          Volver al inicio
        </Link>
      </div>

      {loading ? (
        <p className={styles.loading} role="status">
          Cargando tus pedidos...
        </p>
      ) : error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : orders.length === 0 ? (
        <p className={styles.empty}>
          Todavía no realizaste ningún pedido.
        </p>
      ) : (
        <>
          {actionError && (
            <p className={styles.actionError} role="alert">
              {actionError}
            </p>
          )}

          <ul className={styles.list}>
            {orders.map((order) => {
              const status = order.status || 'pending';
              const statusClass = STATUS_CLASSES[status] || '';

              return (
                <li className={styles.order} key={order._id}>
                  <div className={styles.orderHeader}>
                    <div>
                      <h2 className={styles.orderId}>
                        Pedido #{order._id}
                      </h2>

                      <p className={styles.date}>
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <span className={`${styles.status} ${statusClass}`}>
                      {STATUS_LABELS[status] || status}
                    </span>
                  </div>

                  <ul className={styles.items}>
                    {(order.items || []).map((item, index) => (
                      <li
                        className={styles.itemRow}
                        key={`${order._id}-${item.product || index}`}
                      >
                        <span className={styles.itemName}>
                          {item.productName || 'Producto'}
                        </span>

                        <span className={styles.itemQty}>
                          {item.quantity} × {formatCurrency(item.unitPrice)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {status === 'pending' && (
                    <button
                      type="button"
                      className={styles.cancelButton}
                      onClick={() => {
                        setActionError('');
                        setOrderToCancel(order);
                      }}
                      disabled={cancellingOrderId === order._id}
                    >
                      Cancelar pedido
                    </button>
                  )}

                  {status === 'cancelled' && (
                    <button
                      type="button"
                      className={styles.cancelButton}
                      onClick={() => handleHideOrder(order._id)}
                      disabled={hidingOrderId === order._id}
                    >
                      {hidingOrderId === order._id
                        ? 'Eliminando...'
                        : 'Eliminar del historial'}
                    </button>
                  )}

                  <div className={styles.total}>
                    <span>Total</span>
                    <span>{formatCurrency(order.total)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <Modal
        open={Boolean(orderToCancel)}
        onClose={() => {
          if (!cancellingOrderId) {
            setOrderToCancel(null);
          }
        }}
        title="Cancelar pedido"
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setOrderToCancel(null)}
              disabled={Boolean(cancellingOrderId)}
            >
              Volver
            </Button>

            <Button
              variant="danger"
              size="sm"
              onClick={handleCancelOrder}
              disabled={Boolean(cancellingOrderId)}
            >
              {cancellingOrderId ? 'Cancelando...' : 'Sí, cancelar pedido'}
            </Button>
          </>
        }
      >
        <div>
          {(orderToCancel?.items || []).map((item, index) => (
            <p key={`${orderToCancel._id}-${item.product || index}`}>
              {item.productName || 'Producto'}
            </p>
          ))}
        </div>

        <p>
          Pedido #{orderToCancel?._id} quedará cancelado.
        </p>
      </Modal>
    </section>
  );
}

export default MyOrders;