
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Button from '../../components/common/Button.jsx';
import {
  deactivateProduct,
  getProducts,
} from '../../services/productService.js';
import styles from './AdminProducts.module.css';

function AdminProducts() {
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState(location.state?.message || '');
  const [deactivatingId, setDeactivatingId] = useState(null);
  const [imageErrors, setImageErrors] = useState({});
  const [productToDeactivate, setProductToDeactivate] = useState(null);

  const loadProducts = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message || 'No pudimos cargar los productos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    getProducts()
      .then((data) => {
        if (!ignore) {
          setProducts(data);
          setError('');
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message || 'No pudimos cargar los productos.');
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const handleDeactivate = async () => {
    if (!productToDeactivate) return;

    const product = productToDeactivate;

    setDeactivatingId(product._id);
    setError('');
    setMessage('');

    try {
      await deactivateProduct(product._id);
      setProductToDeactivate(null);
      setMessage('Producto desactivado correctamente.');
      await loadProducts();
    } catch (err) {
      setError(err.message || 'No pudimos desactivar el producto.');
    } finally {
      setDeactivatingId(null);
    }
  };

  return (
    <section className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>CATÁLOGO</span>
          <h2 className={styles.title}>Administrar productos</h2>
          <p className={styles.description}>
            Consultá, editá y administrá los productos de la tienda.
          </p>
        </div>

        <Link to="/admin/productos/nuevo" className={styles.createLink}>
          + Crear producto
        </Link>
      </header>

      {message && (
        <p className={styles.success} role="status">{message}</p>
      )}

      {error && (
        <p className={styles.error} role="alert">{error}</p>
      )}

      {loading ? (
        <p className={styles.feedback} role="status">
          Cargando productos...
        </p>
      ) : products.length === 0 ? (
        <div className={styles.empty}>
          <h3>No hay productos disponibles</h3>
          <p>Podés comenzar agregando un producto al catálogo.</p>
        </div>
      ) : (
        <div className={styles.catalog}>
          <div className={styles.catalogHeader}>
            <h3>Productos registrados</h3>
            <span className={styles.count}>
              {products.length} productos
            </span>
          </div>

          <ul className={styles.list}>
            {products.map((product) => {
              const image = product.images?.[0];
              const imageFailed = imageErrors[product._id];

              return (
                <li className={styles.product} key={product._id}>
                  <div className={styles.productMedia}>
                    {image && !imageFailed ? (
                      <img
                        className={styles.productImage}
                        src={image}
                        alt={product.name}
                        loading="lazy"
                        onError={() =>
                          setImageErrors((current) => ({
                            ...current,
                            [product._id]: true,
                          }))
                        }
                      />
                    ) : (
                      <div className={styles.imagePlaceholder}>
                        <span>Sin foto</span>
                      </div>
                    )}

                    <span
                      className={`${styles.imageStatus} ${
                        !image
                          ? styles.noImage
                          : imageFailed
                            ? styles.brokenImage
                            : styles.hasImage
                      }`}
                    >
                      {!image
                        ? 'Sin imagen'
                        : imageFailed
                          ? 'Imagen no disponible'
                          : 'Con imagen'}
                    </span>
                  </div>

                  <div className={styles.productInfo}>
                    <h3 className={styles.productName}>{product.name}</h3>

                    <div className={styles.details}>
                      <span>
                        Categoría: <strong>{product.category}</strong>
                      </span>
                      <span>
                        Precio:{' '}
                        <strong>
                          ${Number(product.price).toLocaleString('es-AR')}
                        </strong>
                      </span>
                      <span>
                        Stock: <strong>{product.stock}</strong>
                      </span>
                    </div>
                  </div>

                  <div className={styles.actions}>
                    <Link
                      to={`/admin/productos/${product._id}/editar`}
                      className={styles.editLink}
                    >
                      Editar
                    </Link>

                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => setProductToDeactivate(product)}
                    >
                      Desactivar
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {productToDeactivate && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deactivatingId) {
              setProductToDeactivate(null);
            }
          }}
        >
          <section
            className={styles.confirmModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="deactivate-title"
            aria-describedby="deactivate-description"
          >
            <div className={styles.modalHeader}>
              <span className={styles.modalBrand}>HERMANOS JOTA</span>
              <span className={styles.modalBadge}>Confirmación</span>
            </div>

            <h2 id="deactivate-title">
              ¿Dar de baja este producto?
            </h2>

            <p id="deactivate-description" className={styles.modalDescription}>
              El producto dejará de estar disponible en la tienda.
              Sus datos se conservarán en el panel de administración.
            </p>

            <div className={styles.modalProduct}>
              <strong>{productToDeactivate.name}</strong>
              <span>
                {productToDeactivate.category} · $
                {Number(productToDeactivate.price).toLocaleString('es-AR')}
              </span>
            </div>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setProductToDeactivate(null)}
                disabled={deactivatingId !== null}
              >
                Cancelar
              </button>

              <button
                type="button"
                className={styles.confirmButton}
                onClick={handleDeactivate}
                disabled={deactivatingId !== null}
              >
                {deactivatingId === productToDeactivate._id
                  ? 'Procesando...'
                  : 'Confirmar baja'}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

export default AdminProducts;
